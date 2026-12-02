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
import { createDumbbellPulloverMuscleMask } from "../app/_components/exercise-3d/dumbbell-pullover-muscles";
import { getDumbbellPulloverQuaternion } from "../app/_components/exercise-3d/dumbbell-pullover-pose";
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

describe("Dumbbell Pullover (Pullover com Halter)", () => {
  it("resolves canonical UUID and normalized names to dumbbell-pullover", () => {
    expect(getExerciseAnimation("36ed79fa-48ce-40f9-8f78-7e84aa9db1e7")).toBe(
      "dumbbell-pullover",
    );
    expect(getExerciseAnimation(undefined, "Pullover com Halter")).toBe(
      "dumbbell-pullover",
    );
    expect(getExerciseAnimation(undefined, "Dumbbell pullover")).toBe(
      "dumbbell-pullover",
    );
  });

  it("maintains supine bench support, grounded feet, real bone lengths, symmetric two-hand grip, and head/bench clearance", () => {
    const top = getExercisePose("dumbbell-pullover", 0);
    const bottom = getExercisePose("dumbbell-pullover", 1);

    expect(top.bar.y).toBeGreaterThan(bottom.bar.y + 0.25);
    expect(bottom.bar.z).toBeLessThan(top.bar.z - 0.45);

    const headIndices: number[] = [];
    const restPos = mesh.geometry.attributes.position;
    for (let i = 0; i < restPos.count; i += 7) {
      if (restPos.getY(i) > 1.45) headIndices.push(i);
    }
    const vertex = new Vector3();

    for (let step = 0; step <= 60; step++) {
      const depth = step / 60;
      const pose = apply("dumbbell-pullover", depth);
      mesh.parent!.updateMatrixWorld(true);
      mesh.skeleton.update();
      const q = getDumbbellPulloverQuaternion(depth);
      const shaftDir = new Vector3(0, 1, 0).applyQuaternion(q);
      const segA = pose.bar.clone().addScaledVector(shaftDir, -0.15);
      const segB = pose.bar.clone().addScaledVector(shaftDir, 0.15);
      const segAB = segB.clone().sub(segA);
      const segLenSq = segAB.lengthSq();

      // Dumbbell hex plates (radius 0.085m) stay clear of bench (y = 0.46) and head vertices.
      expect(segA.y - 0.085 * Math.abs(shaftDir.z)).toBeGreaterThan(0.55);
      for (const idx of headIndices) {
        mesh.getVertexPosition(idx, vertex);
        const t = Math.max(
          0,
          Math.min(1, vertex.clone().sub(segA).dot(segAB) / segLenSq),
        );
        const closest = segA.clone().addScaledVector(segAB, t);
        expect(vertex.distanceTo(closest)).toBeGreaterThan(0.085 + 0.015);
      }

      for (const [index, limb] of pose.limbs.entries()) {
        expect(limb.hip.distanceTo(limb.knee)).toBeCloseTo(0.44, 5);
        expect(limb.knee.distanceTo(limb.ankle)).toBeCloseTo(0.42, 5);
        expect(limb.shoulder.distanceTo(limb.elbow)).toBeCloseTo(ARM_LENGTH, 5);
        expect(limb.elbow.distanceTo(limb.wrist)).toBeCloseTo(
          FOREARM_LENGTH,
          5,
        );
        expect(limb.ankle.distanceTo(top.limbs[index].ankle)).toBeLessThan(1e-9);
        expect(limb.shoulder.distanceTo(top.limbs[index].shoulder)).toBeLessThan(
          1e-9,
        );
        expect(forearmDirectionError(mesh, index ? "R" : "L", limb)).toBeLessThan(
          1e-5,
        );
        expect(limb.wrist.distanceTo(pose.bar)).toBeLessThan(0.14);
      }

      expect(pose.limbs[0].wrist.x).toBeCloseTo(-pose.limbs[1].wrist.x, 5);
      expect(pose.limbs[0].wrist.y).toBeCloseTo(pose.limbs[1].wrist.y, 5);
      expect(pose.limbs[0].wrist.z).toBeCloseTo(pose.limbs[1].wrist.z, 5);
    }
  });

  it("maps pectoralis major and latissimus dorsi as primary, synergists as secondary, and keeps legs and head neutral", () => {
    const mask = createDumbbellPulloverMuscleMask(mesh.geometry);
    const position = mesh.geometry.getAttribute("position");
    const count = position.count;
    let primaryCount = 0;
    let secondaryCount = 0;
    let lowerBodyOrHeadColored = 0;
    for (let i = 0; i < count; i++) {
      const value = mask.getX(i);
      const vertex = new Vector3().fromBufferAttribute(position, i);
      if (value >= 0.99) primaryCount++;
      else if (value >= 0.4) secondaryCount++;
      if (value > 0.1 && (vertex.y < 0.72 || vertex.y > 1.49))
        lowerBodyOrHeadColored++;
    }
    expect(primaryCount).toBeGreaterThan(200);
    expect(secondaryCount).toBeGreaterThan(200);
    expect(lowerBodyOrHeadColored).toBe(0);
    expect(EXERCISE_ANIMATIONS["dumbbell-pullover"].muscles.primary).toEqual([
      "Peitoral maior (porções esternocostal e clavicular)",
      "Latíssimo do dorso",
    ]);
  });
});
