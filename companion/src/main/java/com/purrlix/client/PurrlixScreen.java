package com.purrlix.client;

import net.minecraft.client.gui.DrawContext;
import net.minecraft.client.gui.screen.Screen;
import net.minecraft.client.gui.screen.multiplayer.MultiplayerScreen;
import net.minecraft.client.gui.screen.world.SelectWorldScreen;
import net.minecraft.client.gui.widget.ButtonWidget;
import net.minecraft.text.Text;

public final class PurrlixScreen extends Screen {
    private static final int PANEL = 0xE8171A20;
    private static final int CARD = 0xFF292D35;
    private static final int MUTED = 0xFFADB2BC;

    public PurrlixScreen() {
        super(Text.literal("Purrlix Client"));
    }

    @Override
    protected void init() {
        clearChildren();
        int left = width / 2 - 154;
        int top = height / 2 - 118;
        int buttonWidth = 148;
        int gap = 8;

        addDrawableChild(ButtonWidget.builder(fpsLabel(), button -> {
            PurrlixConfig.fpsCounter = !PurrlixConfig.fpsCounter;
            PurrlixConfig.save();
            button.setMessage(fpsLabel());
        }).dimensions(left, top + 55, buttonWidth, 24).build());

        addDrawableChild(ButtonWidget.builder(motionBlurLabel(), button -> {
            PurrlixConfig.motionBlur = !PurrlixConfig.motionBlur;
            PurrlixConfig.save();
            button.setMessage(motionBlurLabel());
        }).dimensions(left + buttonWidth + gap, top + 55, buttonWidth, 24).build());

        addDrawableChild(ButtonWidget.builder(Text.literal("SINGLEPLAYER"), button -> {
            if (client != null) client.setScreen(new SelectWorldScreen(this));
        }).dimensions(left, top + 104, buttonWidth, 24).build());

        addDrawableChild(ButtonWidget.builder(Text.literal("MULTIPLAYER"), button -> {
            if (client != null) client.setScreen(new MultiplayerScreen(this));
        }).dimensions(left + buttonWidth + gap, top + 104, buttonWidth, 24).build());

        addDrawableChild(ButtonWidget.builder(Text.literal("DONE"), button -> close())
                .dimensions(width / 2 - 60, top + 153, 120, 22).build());
    }

    private static Text fpsLabel() {
        return Text.literal("FPS COUNTER  " + (PurrlixConfig.fpsCounter ? "ON" : "OFF"));
    }

    private static Text motionBlurLabel() {
        return Text.literal("MOTION BLUR  " + (PurrlixConfig.motionBlur ? "ON*" : "OFF*"));
    }

    @Override
    public void render(DrawContext context, int mouseX, int mouseY, float delta) {
        renderBackground(context, mouseX, mouseY, delta);
        int left = width / 2 - 162;
        int top = height / 2 - 126;
        context.fill(left, top, left + 324, top + 190, PANEL);
        context.fill(left, top, left + 324, top + 2, 0xFF6AA6FF);
        context.drawCenteredTextWithShadow(textRenderer, Text.literal("P U R R L I X"), width / 2, top + 13, 0xFFFFFFFF);
        context.drawCenteredTextWithShadow(textRenderer, Text.literal("CLIENT MENU  ·  RIGHT SHIFT"), width / 2, top + 31, MUTED);
        context.fill(left + 8, top + 44, left + 316, top + 45, 0x554F5968);
        context.fill(left + 10, top + 84, left + 314, top + 99, CARD);
        context.drawCenteredTextWithShadow(textRenderer, Text.literal("More client features are in development."), width / 2, top + 88, MUTED);
        context.drawCenteredTextWithShadow(textRenderer, Text.literal("* Motion blur is a saved preference; rendering is not implemented yet."), width / 2, top + 174, 0xFFFFCF8A);
        super.render(context, mouseX, mouseY, delta);
    }

    @Override
    public boolean shouldPause() {
        return false;
    }
}
