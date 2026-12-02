import { MathUtils, Matrix4, Quaternion, Vector3 } from "three";
import {
  ARM_LENGTH,
  FOREARM_LENGTH,
  getExercisePose,
  solveJoint,
} from "./kinematics";

const v = (x: number, y: number, z: number) => new Vector3(x, y, z);

export const DUMBBELL_PULLOVER_TOP_ANGLE = MathUtils.degToRad(-5);
export const DUMBBELL_PULLOVER_BOTTOM_ANGLE = MathUtils.degToRad(62);
export const DUMBBELL_PULLOVER_HAND_CENTER = { x: 0.065, y: 0.05, z: 0 };
const SHOULDER_TO_PALM_RADIUS = 0.54;

function frame(direction: Vector3, normal: Vector3) {
  const y = direction.clone().normalize();
  const z = normal.clone().addScaledVector(y, -normal.dot(y)).normalize();
  return new Quaternion().setFromRotationMatrix(
    new Matrix4().makeBasis(y.clone().cross(z).normalize(), y, z),
  );
}

export function getDumbbellPulloverAngle(depth: number) {
  const p = MathUtils.clamp(depth, 0, 1);
  return MathUtils.lerp(
    DUMBBELL_PULLOVER_TOP_ANGLE,
    DUMBBELL_PULLOVER_BOTTOM_ANGLE,
    p,
  );
}

export function getDumbbellPulloverQuaternion(depth: number) {
  return new Quaternion().setFromAxisAngle(
    v(1, 0, 0),
    -getDumbbellPulloverAngle(depth),
  );
}

/** Supine flat-bench dumbbell pullover:
 * torso, head and hips supported lengthwise on the bench, feet planted on floor,
 * both palms cupping the upper plate of a single vertical dumbbell along an overhead arc.
 */
export function getDumbbellPulloverPose(depth: number) {
  const base = getExercisePose("bench-press", 0);
  const theta = getDumbbellPulloverAngle(depth);
  const dumbbellRotation = getDumbbellPulloverQuaternion(depth);
  const arcDir = v(0, Math.cos(theta), -Math.sin(theta));

  const shoulderMid = base.limbs[0].shoulder
    .clone()
    .lerp(base.limbs[1].shoulder, 0.5);
  const palmCenterMid = shoulderMid
    .clone()
    .addScaledVector(arcDir, SHOULDER_TO_PALM_RADIUS);
  const gobletCenter = palmCenterMid
    .clone()
    .sub(
      v(0, DUMBBELL_PULLOVER_HAND_CENTER.y, 0).applyQuaternion(
        dumbbellRotation,
      ),
    );

  // Measured centroid of the authored hand relative to its wrist.
  const handOffset = v(0, -0.00678324, 0.00986745);

  const limbs = base.limbs.map((limb) => {
    const { side, shoulder } = limb;
    const palmCenter = gobletCenter
      .clone()
      .add(
        v(
          side * DUMBBELL_PULLOVER_HAND_CENTER.x,
          DUMBBELL_PULLOVER_HAND_CENTER.y,
          DUMBBELL_PULLOVER_HAND_CENTER.z,
        ).applyQuaternion(dumbbellRotation),
      );
    const localHandOffset = handOffset.clone().setX(-side * 0.00220824);
    const elbowPole = v(
      side * 0.45,
      -Math.sin(theta),
      -Math.cos(theta),
    ).normalize();
    const palmNormal = v(-side, 0.45, 0).applyQuaternion(dumbbellRotation);
    const wrist = palmCenter.clone();
    const handRotation = new Quaternion();
    for (let i = 0; i < 12; i++) {
      const joint = solveJoint(
        shoulder,
        wrist,
        ARM_LENGTH,
        FOREARM_LENGTH,
        elbowPole,
      );
      handRotation
        .copy(frame(wrist.clone().sub(joint), palmNormal))
        .multiply(frame(v(side * 0.025, -0.265, 0.03), v(0, 0, 1)).invert());
      wrist
        .copy(palmCenter)
        .sub(localHandOffset.clone().applyQuaternion(handRotation));
    }
    const elbow = solveJoint(
      shoulder,
      wrist,
      ARM_LENGTH,
      FOREARM_LENGTH,
      elbowPole,
    );
    const grip = wrist
      .clone()
      .add(v(0, 0.004, 0.012).applyQuaternion(handRotation));

    return {
      ...limb,
      elbow,
      wrist,
      grip,
      handRotation,
    };
  });

  return {
    origin: base.origin,
    tilt: base.tilt,
    bar: gobletCenter,
    limbs,
  };
}
