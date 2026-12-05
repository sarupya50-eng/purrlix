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
    // Stored as a preference until a compatible post-processing implementation is available.
    static boolean motionBlur = false;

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
        fpsCounter = Boolean.parseBoolean(properties.getProperty("fpsCounter", "true"));
        motionBlur = Boolean.parseBoolean(properties.getProperty("motionBlur", "false"));
    }

    static void save() {
        Properties properties = new Properties();
        properties.setProperty("fpsCounter", Boolean.toString(fpsCounter));
        properties.setProperty("motionBlur", Boolean.toString(motionBlur));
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
