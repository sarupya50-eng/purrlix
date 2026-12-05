package com.purrlix.client;

import net.fabricmc.api.ClientModInitializer;
import net.fabricmc.fabric.api.client.event.lifecycle.v1.ClientTickEvents;
import net.fabricmc.fabric.api.client.keybinding.v1.KeyBindingHelper;
import net.fabricmc.fabric.api.client.rendering.v1.HudRenderCallback;
import net.minecraft.client.MinecraftClient;
import net.minecraft.client.option.KeyBinding;
import net.minecraft.client.util.InputUtil;
import net.minecraft.text.Text;
import net.minecraft.util.math.BlockPos;
import org.lwjgl.glfw.GLFW;

import java.util.ArrayDeque;
import java.util.Deque;

public final class PurrlixClient implements ClientModInitializer {
    private static KeyBinding openMenuKey;
    private static KeyBinding zoomKey;
    private static final Deque<Long> CLICKS = new ArrayDeque<>();
    private static boolean lastLeft;
    private static boolean lastRight;
    private static boolean zooming;
    private static int previousFov;

    @Override
    public void onInitializeClient() {
        PurrlixConfig.load();
        openMenuKey = KeyBindingHelper.registerKeyBinding(new KeyBinding(
                "key.purrlix.open_menu", InputUtil.Type.KEYSYM, GLFW.GLFW_KEY_RIGHT_SHIFT, "category.purrlix"));
        zoomKey = KeyBindingHelper.registerKeyBinding(new KeyBinding(
                "key.purrlix.zoom", InputUtil.Type.KEYSYM, GLFW.GLFW_KEY_C, "category.purrlix"));

        ClientTickEvents.END_CLIENT_TICK.register(client -> {
            while (openMenuKey.wasPressed()) {
                client.setScreen(client.currentScreen instanceof PurrlixScreen ? null : new PurrlixScreen());
            }
            updateClicks(client);
            updateZoom(client);
            updateAutoSprint(client);
        });

        HudRenderCallback.EVENT.register((drawContext, tickCounter) -> renderHud(MinecraftClient.getInstance(), drawContext));
    }

    private static void updateClicks(MinecraftClient client) {
        if (client.getWindow() == null) return;
        long handle = client.getWindow().getHandle();
        boolean left = GLFW.glfwGetMouseButton(handle, GLFW.GLFW_MOUSE_BUTTON_LEFT) == GLFW.GLFW_PRESS;
        boolean right = GLFW.glfwGetMouseButton(handle, GLFW.GLFW_MOUSE_BUTTON_RIGHT) == GLFW.GLFW_PRESS;
        long now = System.currentTimeMillis();
        if ((left && !lastLeft) || (right && !lastRight)) CLICKS.addLast(now);
        lastLeft = left;
        lastRight = right;
        while (!CLICKS.isEmpty() && now - CLICKS.peekFirst() > 1000) CLICKS.removeFirst();
    }

    private static void updateZoom(MinecraftClient client) {
        if (client.player == null || client.options == null) {
            restoreFov(client);
            return;
        }
        if (PurrlixConfig.zoom && zoomKey.isPressed() && !zooming) {
            previousFov = client.options.getFov().getValue();
            client.options.getFov().setValue(Math.min(previousFov, 30));
            zooming = true;
        } else if ((!PurrlixConfig.zoom || !zoomKey.isPressed()) && zooming) {
            restoreFov(client);
        }
    }

    private static void restoreFov(MinecraftClient client) {
        if (zooming && client.options != null) client.options.getFov().setValue(previousFov);
        zooming = false;
    }

    private static void updateAutoSprint(MinecraftClient client) {
        if (client.player == null || client.currentScreen != null || !PurrlixConfig.autoSprint) return;
        if (client.options.forwardKey.isPressed() && !client.player.isSneaking() && client.player.getHungerManager().getFoodLevel() > 6) {
            client.player.setSprinting(true);
        }
    }

    private static void renderHud(MinecraftClient client, net.minecraft.client.gui.DrawContext context) {
        if (client.player == null || client.currentScreen != null) return;
        int x = PurrlixConfig.hudCorner.endsWith("RIGHT") ? client.getWindow().getScaledWidth() - 112 : 8;
        int y = PurrlixConfig.hudCorner.startsWith("BOTTOM") ? client.getWindow().getScaledHeight() - 92 : 8;
        int line = 0;
        if (PurrlixConfig.fpsCounter) line = drawLine(client, context, x, y, line, "FPS  " + client.getCurrentFps(), 0xFF9FE8BB);
        if (PurrlixConfig.coordinates) {
            BlockPos pos = client.player.getBlockPos();
            line = drawLine(client, context, x, y, line, "XYZ  " + pos.getX() + "  " + pos.getY() + "  " + pos.getZ(), 0xFFE5E8F0);
        }
        if (PurrlixConfig.cpsCounter) line = drawLine(client, context, x, y, line, "CPS  " + CLICKS.size(), 0xFFE5E8F0);
        if (PurrlixConfig.ping) {
            var entry = client.player.networkHandler.getPlayerListEntry(client.player.getUuid());
            line = drawLine(client, context, x, y, line, "PING  " + (entry == null ? "--" : entry.getLatency()) + " ms", 0xFFE5E8F0);
        }
        if (PurrlixConfig.compass) line = drawLine(client, context, x, y, line, "FACING  " + client.player.getHorizontalFacing().getName().toUpperCase(), 0xFFE5E8F0);
        if (PurrlixConfig.potionStatus && !client.player.getStatusEffects().isEmpty()) {
            line = drawLine(client, context, x, y, line, "EFFECTS  " + client.player.getStatusEffects().size(), 0xFFD8B8FF);
        }
        if (PurrlixConfig.keystrokes) {
            int ky = y + line * 12 + 5;
            drawKey(context, client, x + 20, ky, "W", client.options.forwardKey.isPressed());
            drawKey(context, client, x, ky + 19, "A", client.options.leftKey.isPressed());
            drawKey(context, client, x + 20, ky + 19, "S", client.options.backKey.isPressed());
            drawKey(context, client, x + 40, ky + 19, "D", client.options.rightKey.isPressed());
            line += 4;
        }
        if (PurrlixConfig.armorStatus) {
            int ay = y + line * 12 + 5;
            for (int i = 0; i < 4; i++) {
                var stack = client.player.getInventory().getArmorStack(3 - i);
                if (!stack.isEmpty()) context.drawItem(stack, x + i * 18, ay);
            }
        }
    }

    private static int drawLine(MinecraftClient client, net.minecraft.client.gui.DrawContext context, int x, int y, int line, String label, int color) {
        context.drawTextWithShadow(client.textRenderer, Text.literal(label), x, y + line * 12, color);
        return line + 1;
    }

    private static void drawKey(net.minecraft.client.gui.DrawContext context, MinecraftClient client, int x, int y, String label, boolean pressed) {
        int color = pressed ? 0xDD27B875 : 0xCC202630;
        context.fill(x, y, x + 18, y + 17, color);
        context.drawCenteredTextWithShadow(client.textRenderer, Text.literal(label), x + 9, y + 4, 0xFFFFFFFF);
    }
}
