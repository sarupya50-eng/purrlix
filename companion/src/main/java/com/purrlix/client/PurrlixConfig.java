package com.purrlix.client;

import net.fabricmc.loader.api.FabricLoader;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Properties;

final class PurrlixConfig {
    private static final Path FILE = FabricLoader.getInstance().getConfigDir().resolve("purrlix.properties");
    static boolean fpsCounter = true;
    static boolean cpsCounter;
    static boolean keystrokes;
    static boolean coordinates;
    static boolean ping;
    static boolean armorStatus;
    static boolean potionStatus;
    static boolean compass;
    static boolean zoom;
    static boolean autoSprint;
    static String hudCorner = "TOP_LEFT";

    private PurrlixConfig() { }

    static void load() {
        Properties properties = new Properties();
        if (Files.isRegularFile(FILE)) {
            try (InputStream input = Files.newInputStream(FILE)) {
                properties.load(input);
            } catch (IOException exception) {
                System.err.println("[Purrlix] Could not read settings: " + exception.getMessage());
            }
        }
        fpsCounter = bool(properties, "fpsCounter", true);
        cpsCounter = bool(properties, "cpsCounter", false);
        keystrokes = bool(properties, "keystrokes", false);
        coordinates = bool(properties, "coordinates", false);
        ping = bool(properties, "ping", false);
        armorStatus = bool(properties, "armorStatus", false);
        potionStatus = bool(properties, "potionStatus", false);
        compass = bool(properties, "compass", false);
        zoom = bool(properties, "zoom", false);
        autoSprint = bool(properties, "autoSprint", false);
        hudCorner = properties.getProperty("hudCorner", "TOP_LEFT");
        if (!hudCorner.matches("TOP_LEFT|TOP_RIGHT|BOTTOM_LEFT|BOTTOM_RIGHT")) hudCorner = "TOP_LEFT";
    }

    private static boolean bool(Properties properties, String key, boolean fallback) {
        return Boolean.parseBoolean(properties.getProperty(key, Boolean.toString(fallback)));
    }

    static void save() {
        Properties properties = new Properties();
        properties.setProperty("fpsCounter", Boolean.toString(fpsCounter));
        properties.setProperty("cpsCounter", Boolean.toString(cpsCounter));
        properties.setProperty("keystrokes", Boolean.toString(keystrokes));
        properties.setProperty("coordinates", Boolean.toString(coordinates));
        properties.setProperty("ping", Boolean.toString(ping));
        properties.setProperty("armorStatus", Boolean.toString(armorStatus));
        properties.setProperty("potionStatus", Boolean.toString(potionStatus));
        properties.setProperty("compass", Boolean.toString(compass));
        properties.setProperty("zoom", Boolean.toString(zoom));
        properties.setProperty("autoSprint", Boolean.toString(autoSprint));
        properties.setProperty("hudCorner", hudCorner);
        try {
            Files.createDirectories(FILE.getParent());
            try (OutputStream output = Files.newOutputStream(FILE)) {
                properties.store(output, "Purrlix client preferences");
            }
        } catch (IOException exception) {
            System.err.println("[Purrlix] Could not save settings: " + exception.getMessage());
        }
    }
}
