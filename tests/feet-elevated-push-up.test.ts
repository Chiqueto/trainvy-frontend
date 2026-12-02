// @vitest-environment node
import { readFile } from "node:fs/promises";
import { beforeAll, describe, expect, it } from "vitest";
import { Bone, SkinnedMesh, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "meshoptimizer";
import {
  ARM_LENGTH,
  FOREARM_LENGTH,
  createPoseDriver,
  getExercisePose,
} from "../app/_components/exercise-3d/kinematics";
import {
  EXERCISE_ANIMATIONS,
  getExerciseAnimation,
} from "../app/_components/exercise-3d/exercises";
import { createFeetElevatedPushUpMuscleMask } from "../app/_components/exercise-3d/feet-elevated-push-up-muscles";
import {
  FEET_ELEVATED_PUSH_UP_ANKLE_Y,
  FEET_ELEVATED_PUSH_UP_BENCH_TOP,
} from "../app/_components/exercise-3d/feet-elevated-push-up-pose";
import { installScapularRig } from "../app/_components/exercise-3d/scapular-rig";
import { forearmDirectionError } from "./helpers/forearm-direction-error";

let mesh: SkinnedMesh;
let apply: ReturnType<typeof createPoseDriver>;

beforeAll(async () => {
  const bytes = await readFile(
    new URL(
      "../public/models/exercise-3d/trainvy-athlete.glb",
      import.meta.url,
    ),
  );
  const { scene } = await new GLTFLoader()
    .setMeshoptDecoder(MeshoptDecoder)
    .parseAsync(
      bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
      "",
    );
  const bones = new Map<string, Bone>();
  scene.traverse((object) => {
    if (object instanceof Bone) bones.set(object.name, object);
    if (object instanceof SkinnedMesh) mesh = object;
  });
  installScapularRig(mesh, bones);
  apply = createPoseDriver(bones);
});

describe("Feet-Elevated Push-up (Flexão de Braços com Pés Elevados)", () => {
  it("resolves canonical UUID and normalized names to feet-elevated-push-up", () => {
    expect(getExerciseAnimation("f4b8fc60-0e9a-4fb6-8e1b-f40d56f442c0")).toBe(
      "feet-elevated-push-up",
    );
    expect(
      getExerciseAnimation(undefined, "Flexão de Braços com Pés Elevados"),
    ).toBe("feet-elevated-push-up");
    expect(getExerciseAnimation(undefined, "Flexão declinada")).toBe(
      "feet-elevated-push-up",
    );
    expect(getExerciseAnimation(undefined, "Decline push-up")).toBe(
      "feet-elevated-push-up",
    );
  });

  it("maintains elevated ankles on bench, flat palms on floor, real bone lengths, straight plank alignment, and floor clearance", () => {
    const top = getExercisePose("feet-elevated-push-up", 0);
    const bottom = getExercisePose("feet-elevated-push-up", 1);

    expect(top.origin.y).toBeGreaterThan(bottom.origin.y + 0.12);
    expect(top.limbs[0].ankle.y).toBeCloseTo(FEET_ELEVATED_PUSH_UP_ANKLE_Y, 5);
    expect(top.limbs[0].ankle.y).toBeGreaterThan(
      FEET_ELEVATED_PUSH_UP_BENCH_TOP,
    );
    expect(bottom.limbs[0].shoulder.y).toBeLessThan(
      bottom.limbs[0].ankle.y - 0.3,
    );

    const vertex = new Vector3();
    for (let step = 0; step <= 60; step++) {
      const pose = apply("feet-elevated-push-up", step / 60);
      mesh.parent!.updateMatrixWorld(true);
      mesh.skeleton.update();

      for (const [index, limb] of pose.limbs.entries()) {
        expect(limb.hip.distanceTo(limb.knee)).toBeCloseTo(0.44, 5);
        expect(limb.knee.distanceTo(limb.ankle)).toBeCloseTo(0.42, 5);
        expect(limb.shoulder.distanceTo(limb.elbow)).toBeCloseTo(ARM_LENGTH, 5);
        expect(limb.elbow.distanceTo(limb.wrist)).toBeCloseTo(
          FOREARM_LENGTH,
          5,
        );
        // Ankles stay anchored on the elevated bench and wrists stay planted on the floor.
        expect(limb.ankle.distanceTo(top.limbs[index].ankle)).toBeLessThan(1e-9);
        expect(limb.wrist.distanceTo(top.limbs[index].wrist)).toBeLessThan(
          1e-9,
        );
        expect(limb.wrist.y).toBeCloseTo(0.038, 5);
        expect(forearmDirectionError(mesh, index ? "R" : "L", limb)).toBeLessThan(
          1e-5,
        );
        // Elbows flare backward cleanly above the floor.
        expect(limb.elbow.z).toBeLessThan(limb.wrist.z);
        expect(limb.elbow.y).toBeGreaterThan(0.05);
      }

      // Ankle -> knee -> hip -> shoulder stay aligned in a straight declined plank.
      const lowerLegDir = pose.limbs[0].knee
        .clone()
        .sub(pose.limbs[0].ankle)
        .normalize();
      const thighDir = pose.limbs[0].hip
        .clone()
        .sub(pose.limbs[0].knee)
        .normalize();
      const torsoDir = pose.limbs[0].shoulder
        .clone()
        .sub(pose.limbs[0].hip)
        .normalize();
      expect(lowerLegDir.dot(thighDir)).toBeGreaterThan(0.99);
      expect(thighDir.dot(torsoDir)).toBeGreaterThan(0.96);

      // Verify torso/head stay clear of the floor, distal forearms stay above y = 0, and feet rest on the bench.
      if (step === 0 || step === 30 || step === 60) {
        const skinIndex = mesh.geometry.attributes.skinIndex;
        const skinWeight = mesh.geometry.attributes.skinWeight;
        const position = mesh.geometry.attributes.position;
        let minTorsoHeadY = Infinity;
        let minFootY = Infinity;
        let minAllY = Infinity;
        for (let i = 0; i < position.count; i += 17) {
          mesh.getVertexPosition(i, vertex);
          if (vertex.y < minAllY) minAllY = vertex.y;
          const bonesForVertex = [0, 1, 2, 3]
            .filter((slot) => skinWeight.getComponent(i, slot) > 0.05)
            .map((slot) => mesh.skeleton.bones[skinIndex.getComponent(i, slot)].name);
          if (bonesForVertex.some((name) => name.startsWith("foot_"))) {
            if (vertex.y < minFootY) minFootY = vertex.y;
          } else if (
            !bonesForVertex.some(
              (name) =>
                name.startsWith("hand_") ||
                name.startsWith("wrist_") ||
                name.startsWith("forearm_") ||
                name.startsWith("elbow_"),
            ) &&
            position.getY(i) > 0.85 &&
            Math.abs(position.getX(i)) < 0.22
          ) {
            if (vertex.y < minTorsoHeadY) minTorsoHeadY = vertex.y;
          }
        }
        expect(minAllY).toBeGreaterThan(0);
        expect(minTorsoHeadY).toBeGreaterThan(0.05);
        expect(minFootY).toBeGreaterThan(FEET_ELEVATED_PUSH_UP_BENCH_TOP - 0.025);
        expect(minFootY).toBeLessThan(FEET_ELEVATED_PUSH_UP_BENCH_TOP + 0.03);
      }
    }
  });

  it("maps pectoralis major as primary, triceps/anterior deltoid/serratus/core/forearms as secondary, and keeps legs neutral", () => {
    const mask = createFeetElevatedPushUpMuscleMask(mesh.geometry);
    const position = mesh.geometry.getAttribute("position");
    const count = position.count;
    let primaryCount = 0;
    let secondaryCount = 0;
    let lowerBodyColored = 0;
    for (let i = 0; i < count; i++) {
      const value = mask.getX(i);
      const v = new Vector3().fromBufferAttribute(position, i);
      if (value >= 0.99) primaryCount++;
      else if (value >= 0.4) secondaryCount++;
      if (value > 0.1 && v.y < 0.72) lowerBodyColored++;
    }
    expect(primaryCount).toBeGreaterThan(100);
    expect(secondaryCount).toBeGreaterThan(100);
    expect(lowerBodyColored).toBe(0);
    expect(EXERCISE_ANIMATIONS["feet-elevated-push-up"].muscles.primary).toEqual([
      "Peitoral maior (porções clavicular e esternocostal)",
    ]);
  });
});
