package com.deadair;

import com.jme3.app.SimpleApplication;
import com.jme3.input.KeyInput;
import com.jme3.input.controls.ActionListener;
import com.jme3.input.controls.KeyTrigger;
import com.jme3.collision.CollisionResults;
import com.jme3.math.Ray;
import com.jme3.light.AmbientLight;
import com.jme3.light.DirectionalLight;
import com.jme3.light.SpotLight;
import com.jme3.material.Material;
import com.jme3.math.ColorRGBA;
import com.jme3.math.Vector3f;
import com.jme3.post.FilterPostProcessor;
import com.jme3.post.filters.FogFilter;
import com.jme3.scene.Geometry;
import com.jme3.scene.shape.Box;
import com.jme3.system.AppSettings;

/**
 * DEAD AIR: THE FIRST NIGHT
 * A small, asset-free first-person horror prototype.
 * Controls: WASD move, mouse look, Shift sprint, F toggle flashlight, Esc exit.
 */
public class DeadAir extends SimpleApplication implements ActionListener {
    private SpotLight flashlight;
    private boolean flashlightOn = true;
    private float battery = 100f;
    private float walkSpeed = 4.0f;
    private float sprintSpeed = 7.0f;
    private com.jme3.font.BitmapText hud;
    private Geometry phone;
    private Geometry watcher;
    private boolean watcherAwake = false;
    private String objective = "OBJECTIVE: Find the ringing telephone";

    public static void main(String[] args) {
        DeadAir app = new DeadAir();
        AppSettings settings = new AppSettings(true);
        settings.setTitle("DEAD AIR - The First Night");
        settings.setResolution(1280, 720);
        settings.setVSync(true);
        settings.setSamples(0); // keep GPU load low for an 8 GB RAM PC
        app.setSettings(settings);
        app.setShowSettings(false);
        app.start();
    }

    @Override
    public void simpleInitApp() {
        viewPort.setBackgroundColor(new ColorRGBA(0.012f, 0.018f, 0.025f, 1f));
        flyCam.setMoveSpeed(walkSpeed);
        flyCam.setDragToRotate(false);
        flyCam.setEnabled(true);
        cam.setLocation(new Vector3f(0, 1.7f, 10));
        cam.setFrustumFar(180f);

        addLighting();
        buildGasStationScene();
        buildInteriorAndStoryObjects();
        addFog();
        addFlashlight();
        setupInput();

        guiFont = assetManager.loadFont("Interface/Fonts/Default.fnt");
        guiNode.detachAllChildren();
        hud = new com.jme3.font.BitmapText(guiFont);
        hud.setSize(guiFont.getCharSet().getRenderedSize() * 1.15f);
        hud.setColor(new ColorRGBA(0.8f, 0.85f, 0.9f, 0.9f));
        hud.setText("DEAD AIR  |  BLACKRIDGE, 02:17 AM\nWASD Move | Shift Sprint | F Flashlight | E Interact\n" + objective);
        hud.setLocalTranslation(18, cam.getHeight() - 18, 0);
        guiNode.attachChild(hud);
    }

    private void addLighting() {
        AmbientLight ambient = new AmbientLight();
        ambient.setColor(new ColorRGBA(0.12f, 0.14f, 0.18f, 1f));
        rootNode.addLight(ambient);

        DirectionalLight moon = new DirectionalLight();
        moon.setDirection(new Vector3f(-0.3f, -1f, -0.25f).normalizeLocal());
        moon.setColor(new ColorRGBA(0.22f, 0.27f, 0.38f, 1f));
        rootNode.addLight(moon);
    }

    private void buildGasStationScene() {
        Material ground = material(new ColorRGBA(0.055f, 0.065f, 0.07f, 1f));
        Material concrete = material(new ColorRGBA(0.12f, 0.13f, 0.14f, 1f));
        Material darkMetal = material(new ColorRGBA(0.035f, 0.045f, 0.05f, 1f));
        Material glass = material(new ColorRGBA(0.10f, 0.16f, 0.18f, 1f));
        Material pumpRed = material(new ColorRGBA(0.35f, 0.045f, 0.035f, 1f));

        addBox("Wet asphalt", new Vector3f(0, -0.25f, 0), new Vector3f(45, 0.25f, 45), ground);

        // Small gas-station shop: front faces the player.
        addBox("Shop back wall", new Vector3f(0, 3.2f, -18), new Vector3f(10, 3.2f, 0.35f), concrete);
        addBox("Shop left wall", new Vector3f(-10, 3.2f, -9), new Vector3f(0.35f, 3.2f, 9), concrete);
        addBox("Shop right wall", new Vector3f(10, 3.2f, -9), new Vector3f(0.35f, 3.2f, 9), concrete);
        addBox("Shop roof", new Vector3f(0, 6.5f, -9), new Vector3f(10.4f, 0.35f, 9.4f), darkMetal);
        addBox("Front sign", new Vector3f(0, 6.0f, 0.1f), new Vector3f(5.5f, 0.35f, 0.25f), pumpRed);

        // Front window panels and central doorway.
        addBox("Left window", new Vector3f(-5.5f, 3.0f, -0.1f), new Vector3f(3.4f, 1.8f, 0.12f), glass);
        addBox("Right window", new Vector3f(5.5f, 3.0f, -0.1f), new Vector3f(3.4f, 1.8f, 0.12f), glass);
        addBox("Door frame", new Vector3f(0, 2.6f, -0.05f), new Vector3f(1.25f, 2.6f, 0.2f), darkMetal);

        // Fuel pumps and scattered roadside props.
        addBox("Fuel pump 1", new Vector3f(-4, 1.2f, 5), new Vector3f(0.65f, 1.2f, 0.65f), pumpRed);
        addBox("Fuel pump 2", new Vector3f(4, 1.2f, 5), new Vector3f(0.65f, 1.2f, 0.65f), pumpRed);
        addBox("Abandoned car", new Vector3f(13, 1.1f, 8), new Vector3f(2.2f, 1.1f, 4.1f), darkMetal);
        addBox("Roadside barrier", new Vector3f(-16, 0.7f, -4), new Vector3f(0.25f, 0.7f, 8), concrete);

        // Silhouettes of trees/buildings create a horizon without expensive assets.
        for (int i = 0; i < 12; i++) {
            float x = -34 + i * 6.2f;
            float z = -30 - (i % 3) * 5;
            addBox("Distant silhouette " + i, new Vector3f(x, 5, z),
                    new Vector3f(1.4f, 5 + (i % 4), 1.4f), darkMetal);
        }
    }


    private void buildInteriorAndStoryObjects() {
        Material interior = material(new ColorRGBA(0.075f, 0.082f, 0.085f, 1f));
        Material wood = material(new ColorRGBA(0.16f, 0.105f, 0.065f, 1f));
        Material phoneMat = material(new ColorRGBA(0.025f, 0.03f, 0.035f, 1f));
        Material watcherMat = material(new ColorRGBA(0.008f, 0.01f, 0.014f, 1f));
        addBox("Shop counter", new Vector3f(0, 1.15f, -10), new Vector3f(4.5f, 1.15f, 0.65f), wood);
        addBox("Back shelf", new Vector3f(-7.5f, 2.0f, -16.2f), new Vector3f(0.45f, 2.0f, 0.5f), interior);
        addBox("Side shelf", new Vector3f(7.5f, 2.0f, -16.2f), new Vector3f(0.45f, 2.0f, 0.5f), interior);
        phone = new Geometry("Ringing telephone", new Box(0.22f, 0.12f, 0.18f));
        phone.setMaterial(phoneMat);
        phone.setLocalTranslation(0, 2.45f, -10f);
        phone.setUserData("interactable", "telephone");
        rootNode.attachChild(phone);
        watcher = new Geometry("The Watcher", new Box(0.42f, 1.0f, 0.25f));
        watcher.setMaterial(watcherMat);
        watcher.setLocalTranslation(0, 1.0f, -29f);
        rootNode.attachChild(watcher);
        watcher.setCullHint(Geometry.CullHint.Always);
    }

    private void interact() {
        Ray ray = new Ray(cam.getLocation(), cam.getDirection());
        ray.setLimit(4.0f);
        CollisionResults hits = new CollisionResults();
        rootNode.collideWith(ray, hits);
        if (hits.size() == 0) {
            objective = "OBJECTIVE: Nothing close enough to interact with";
        } else {
            Geometry hit = hits.getClosestCollision().getGeometry();
            String target = hit.getUserData("interactable");
            if ("telephone".equals(target)) {
                watcherAwake = true;
                watcher.setCullHint(Geometry.CullHint.Inherit);
                objective = "UNKNOWN VOICE: Ethan... don't turn around.";
                phone.setUserData("interactable", "answered");
            } else if ("answered".equals(target)) {
                objective = "The line is dead. Something is moving outside.";
            } else {
                objective = "OBJECTIVE: Find the ringing telephone";
            }
        }
        refreshHud();
    }

    private void refreshHud() {
        if (hud != null) {
            hud.setText("DEAD AIR  |  BLACKRIDGE, 02:17 AM\nWASD Move | Shift Sprint | F Flashlight | E Interact\n" + objective);
        }
    }

    private Material material(ColorRGBA color) {
        Material m = new Material(assetManager, "Common/MatDefs/Light/Lighting.j3md");
        m.setBoolean("UseMaterialColors", true);
        m.setColor("Diffuse", color);
        m.setColor("Ambient", color.mult(0.35f));
        m.setColor("Specular", ColorRGBA.Black);
        m.setFloat("Shininess", 2f);
        return m;
    }

    private void addBox(String name, Vector3f location, Vector3f halfExtents, Material mat) {
        Geometry geometry = new Geometry(name, new Box(halfExtents.x, halfExtents.y, halfExtents.z));
        geometry.setMaterial(mat);
        geometry.setLocalTranslation(location);
        rootNode.attachChild(geometry);
    }

    private void addFog() {
        FilterPostProcessor fpp = new FilterPostProcessor(assetManager);
        FogFilter fog = new FogFilter();
        fog.setFogColor(new ColorRGBA(0.035f, 0.045f, 0.06f, 1f));
        fog.setFogDistance(45f);
        fog.setFogDensity(1.6f);
        fpp.addFilter(fog);
        viewPort.addProcessor(fpp);
    }

    private void addFlashlight() {
        flashlight = new SpotLight();
        flashlight.setColor(new ColorRGBA(1f, 0.92f, 0.78f, 1f));
        flashlight.setSpotRange(28f);
        flashlight.setSpotInnerAngle(14f * (float)Math.PI / 180f);
        flashlight.setSpotOuterAngle(24f * (float)Math.PI / 180f);
        flashlight.setPosition(cam.getLocation());
        flashlight.setDirection(cam.getDirection());
        rootNode.addLight(flashlight);
    }

    private void setupInput() {
        inputManager.addMapping("ToggleFlashlight", new KeyTrigger(KeyInput.KEY_F));
        inputManager.addMapping("Sprint", new KeyTrigger(KeyInput.KEY_LSHIFT));
        inputManager.addMapping("Interact", new KeyTrigger(KeyInput.KEY_E));
        inputManager.addListener(this, "ToggleFlashlight", "Sprint", "Interact");
    }

    @Override
    public void simpleUpdate(float tpf) {
        if (watcherAwake && watcher != null) {
            Vector3f toPlayer = cam.getLocation().subtract(watcher.getLocalTranslation());
            toPlayer.y = 0f;
            if (toPlayer.lengthSquared() > 0.01f) {
                toPlayer.normalizeLocal().multLocal(tpf * 0.75f);
                watcher.move(toPlayer);
            }
            if (cam.getLocation().distance(watcher.getLocalTranslation()) < 5f) {
                objective = "THE WATCHER IS CLOSE. GET OUT.";
                refreshHud();
            }
        }
        if (flashlight != null) {
            flashlight.setPosition(cam.getLocation());
            flashlight.setDirection(cam.getDirection());
            if (flashlightOn && battery > 0f) {
                battery = Math.max(0f, battery - tpf * 0.35f);
            }
            if (battery <= 0f) flashlightOn = false;
            flashlight.setEnabled(flashlightOn);
        }
    }

    @Override
    public void onAction(String name, boolean isPressed, float tpf) {
        if ("ToggleFlashlight".equals(name) && isPressed && battery > 0f) {
            flashlightOn = !flashlightOn;
        } else if ("Interact".equals(name) && isPressed) {
            interact();
        } else if ("Sprint".equals(name)) {
            flyCam.setMoveSpeed(isPressed ? sprintSpeed : walkSpeed);
        }
    }
}
