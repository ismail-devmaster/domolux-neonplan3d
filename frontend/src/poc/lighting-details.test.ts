import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { setupPbrLighting } from "./lighting-harness.ts";
import { buildMicroArchitecturalDetails } from "./micro-details.ts";
import { Scene, WebGLRenderer, ACESFilmicToneMapping, PCFSoftShadowMap, DirectionalLight, Group } from "three";

describe("PBR Lighting, Tone Mapping & Shadows (Capability D)", () => {
  it("configures ACESFilmic tone mapping, PCFSoftShadowMap, and balanced lighting", () => {
    const scene = new Scene();
    // Mock minimal renderer properties for testing environment
    const renderer = {
      toneMapping: 0,
      toneMappingExposure: 1.0,
      shadowMap: {
        enabled: false,
        type: 0,
      },
    } as unknown as WebGLRenderer;

    const lights = setupPbrLighting(scene, renderer, {
      exposure: 1.15,
      daylightIntensity: 3.5,
      accentIntensity: 2.2,
      coveEnabled: true,
    });
    assert.ok(lights.daylight);

    assert.equal(renderer.toneMapping, ACESFilmicToneMapping, "Must set ACESFilmicToneMapping");
    assert.equal(renderer.toneMappingExposure, 1.15);
    assert.equal(renderer.shadowMap.enabled, true, "ShadowMap must be enabled");
    assert.equal(renderer.shadowMap.type, PCFSoftShadowMap, "Must use PCFSoftShadowMap");

    // Verify lights added to scene
    const dirLight = scene.children.find((c) => c instanceof DirectionalLight) as DirectionalLight;
    assert.ok(dirLight, "Scene must contain Directional daylight");
    assert.ok(dirLight.castShadow, "Daylight must cast shadow");
    assert.equal(dirLight.shadow.mapSize.width, 2048);
  });
});

describe("Micro-Architectural Details (Capability E)", () => {
  it("builds flush negative reveal baseboard, recessed ceiling cove, and transition strips", () => {
    const details = buildMicroArchitecturalDetails({
      roomWidth: 7.0,
      roomDepth: 5.5,
      roomHeight: 3.0,
      revealHeight: 0.015,
      revealDepth: 0.012,
      coveDrop: 0.12,
    });

    assert.ok(details instanceof Group);
    assert.equal(details.name, "micro_architectural_details");

    // Check for negative reveal baseboard
    const baseboard = details.getObjectByName("negative_reveal_baseboard");
    assert.ok(baseboard, "Must contain negative reveal baseboard");

    // Check for recessed ceiling cove
    const cove = details.getObjectByName("recessed_ceiling_cove");
    assert.ok(cove, "Must contain recessed ceiling cove");

    // Check for cove LED lighting channel
    const ledChannel = details.getObjectByName("cove_led_strip");
    assert.ok(ledChannel, "Must contain cove LED strip channel");

    // Check for brass floor transition strip
    const brassStrip = details.getObjectByName("brass_transition_strip");
    assert.ok(brassStrip, "Must contain brass floor transition divider strip");
  });
});
