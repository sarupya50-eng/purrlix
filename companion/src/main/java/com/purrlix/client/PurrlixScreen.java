package com.purrlix.client;

import net.minecraft.client.gui.DrawContext;
import net.minecraft.client.gui.screen.Screen;
import net.minecraft.client.gui.screen.multiplayer.MultiplayerScreen;
import net.minecraft.client.gui.screen.world.SelectWorldScreen;
import net.minecraft.client.gui.widget.ButtonWidget;
import net.minecraft.text.Text;

import java.util.ArrayList;
import java.util.List;

public final class PurrlixScreen extends Screen {
    private static final int PANEL = 0xF0151820;
    private static final int CARD = 0xFF222733;
    private static final int MUTED = 0xFFADB6C5;
    private static final int ACCENT = 0xFF72A9FF;
    private final List<Feature> features = List.of(
            new Feature("FPS Counter", "Live frame rate", () -> PurrlixConfig.fpsCounter, value -> PurrlixConfig.fpsCounter = value),
            new Feature("CPS Counter", "Mouse clicks per second", () -> PurrlixConfig.cpsCounter, value -> PurrlixConfig.cpsCounter = value),
            new Feature("Coordinates", "Player XYZ position", () -> PurrlixConfig.coordinates, value -> PurrlixConfig.coordinates = value),
            new Feature("Ping", "Server latency", () -> PurrlixConfig.ping, value -> PurrlixConfig.ping = value),
            new Feature("Keystrokes", "Movement key overlay", () -> PurrlixConfig.keystrokes, value -> PurrlixConfig.keystrokes = value),
            new Feature("Armor Status", "Equipped armor icons", () -> PurrlixConfig.armorStatus, value -> PurrlixConfig.armorStatus = value),
            new Feature("Potion Status", "Active effect count", () -> PurrlixConfig.potionStatus, value -> PurrlixConfig.potionStatus = value),
            new Feature("Compass", "Facing direction", () -> PurrlixConfig.compass, value -> PurrlixConfig.compass = value),
            new Feature("Zoom", "Hold C to zoom", () -> PurrlixConfig.zoom, value -> PurrlixConfig.zoom = value),
            new Feature("Auto Sprint", "Sprint while moving forward", () -> PurrlixConfig.autoSprint, value -> PurrlixConfig.autoSprint = value)
    );

    public PurrlixScreen() { super(Text.literal("Purrlix Client")); }

    @Override
    protected void init() {
        clearChildren();
        int panelWidth = Math.min(560, width - 24);
        int left = (width - panelWidth) / 2;
        int top = Math.max(12, height / 2 - 150);
        int gap = 8;
        int columnGap = 9;
        int buttonWidth = (panelWidth - gap * 2 - columnGap) / 2;
        int startY = top + 69;
        for (int i = 0; i < features.size(); i++) {
            Feature feature = features.get(i);
            int column = i % 2;
            int row = i / 2;
            int x = left + gap + column * (buttonWidth + columnGap);
            int y = startY + row * 30;
            addDrawableChild(ButtonWidget.builder(feature.label(), button -> {
                feature.setEnabled(!feature.enabled());
                PurrlixConfig.save();
                button.setMessage(feature.label());
            }).dimensions(x, y, buttonWidth, 24).build());
        }
        int actionY = startY + 5 * 30 + 2;
        int actionWidth = (panelWidth - gap * 3) / 2;
        addDrawableChild(ButtonWidget.builder(Text.literal("SINGLEPLAYER"), button -> {
            if (client != null) client.setScreen(new SelectWorldScreen(this));
        }).dimensions(left + gap, actionY, actionWidth, 25).build());
        addDrawableChild(ButtonWidget.builder(Text.literal("MULTIPLAYER"), button -> {
            if (client != null) client.setScreen(new MultiplayerScreen(this));
        }).dimensions(left + gap * 2 + actionWidth, actionY, actionWidth, 25).build());
        addDrawableChild(ButtonWidget.builder(Text.literal("HUD POSITION: " + PurrlixConfig.hudCorner.replace('_', ' ')), button -> {
            PurrlixConfig.hudCorner = nextCorner(PurrlixConfig.hudCorner);
            PurrlixConfig.save();
            button.setMessage(Text.literal("HUD POSITION: " + PurrlixConfig.hudCorner.replace('_', ' ')));
        }).dimensions(left + gap, actionY + 31, panelWidth - gap * 2, 22).build());
        addDrawableChild(ButtonWidget.builder(Text.literal("DONE"), button -> close())
                .dimensions(width / 2 - 55, actionY + 59, 110, 22).build());
    }

    private static String nextCorner(String corner) {
        return switch (corner) {
            case "TOP_LEFT" -> "TOP_RIGHT";
            case "TOP_RIGHT" -> "BOTTOM_RIGHT";
            case "BOTTOM_RIGHT" -> "BOTTOM_LEFT";
            default -> "TOP_LEFT";
        };
    }

    @Override
    public void render(DrawContext context, int mouseX, int mouseY, float delta) {
        renderBackground(context, mouseX, mouseY, delta);
        int panelWidth = Math.min(560, width - 24);
        int left = (width - panelWidth) / 2;
        int top = Math.max(12, height / 2 - 150);
        int actionY = top + 69 + 5 * 30 + 2;
        context.fill(left, top, left + panelWidth, actionY + 91, PANEL);
        context.fill(left, top, left + panelWidth, top + 3, ACCENT);
        context.drawTextWithShadow(textRenderer, Text.literal("P U R R L I X"), left + 14, top + 12, 0xFFFFFFFF);
        context.drawTextWithShadow(textRenderer, Text.literal("IN-GAME CLIENT MENU"), left + 14, top + 31, MUTED);
        context.drawTextWithShadow(textRenderer, Text.literal("RIGHT SHIFT"), left + panelWidth - 78, top + 17, ACCENT);
        context.fill(left + 10, top + 51, left + panelWidth - 10, top + 52, 0x554F5968);
        context.fill(left + 10, top + 58, left + panelWidth - 10, top + 64, CARD);
        context.drawTextWithShadow(textRenderer, Text.literal("FEATURES"), left + 15, top + 57, MUTED);
        context.drawTextWithShadow(textRenderer, Text.literal("Settings save automatically · Zoom key: C"), left + 14, actionY + 84, MUTED);
        super.render(context, mouseX, mouseY, delta);
    }

    @Override public boolean shouldPause() { return false; }

    private record Feature(String name, String description, java.util.function.BooleanSupplier enabled, java.util.function.Consumer<Boolean> setter) {
        boolean enabled() { return enabled.getAsBoolean(); }
        void setEnabled(boolean value) { setter.accept(value); }
        Text label() { return Text.literal(name + "  ·  " + (enabled() ? "ON" : "OFF") + "     " + description); }
    }
}
