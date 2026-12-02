import {
  FEET_ELEVATED_PUSH_UP_ANKLE_Z,
  FEET_ELEVATED_PUSH_UP_BENCH_TOP,
} from "./feet-elevated-push-up-pose";

const PAD_HEIGHT = 0.056;
const BENCH_Z = FEET_ELEVATED_PUSH_UP_ANKLE_Z + 0.02;
const BENCH_DEPTH = 0.44;
const BENCH_WIDTH = 0.96;

/** Stable elevated bench / platform supporting the feet during decline push-ups. */
export function FeetElevatedPushUpBench() {
  const padCenterY = FEET_ELEVATED_PUSH_UP_BENCH_TOP - PAD_HEIGHT / 2;
  const legHeight = FEET_ELEVATED_PUSH_UP_BENCH_TOP - PAD_HEIGHT;

  return (
    <group aria-hidden="true">
      {/* Cushioned support deck */}
      <mesh position={[0, padCenterY, BENCH_Z]} receiveShadow castShadow>
        <boxGeometry args={[BENCH_WIDTH, PAD_HEIGHT, BENCH_DEPTH]} />
        <meshStandardMaterial color="#1a212b" roughness={0.78} metalness={0.1} />
      </mesh>
      {/* Subtle front edge reference accent */}
      <mesh
        position={[
          0,
          FEET_ELEVATED_PUSH_UP_BENCH_TOP + 0.0006,
          BENCH_Z + BENCH_DEPTH / 2 - 0.012,
        ]}
      >
        <boxGeometry args={[BENCH_WIDTH - 0.04, 0.0012, 0.012]} />
        <meshStandardMaterial color="#e86a24" roughness={0.55} />
      </mesh>
      {/* Two steel support legs & floor feet */}
      {[-0.36, 0.36].map((x) => (
        <group key={x}>
          <mesh position={[x, legHeight / 2, BENCH_Z]} castShadow receiveShadow>
            <boxGeometry args={[0.055, legHeight, 0.06]} />
            <meshStandardMaterial
              color="#252e3a"
              roughness={0.45}
              metalness={0.65}
            />
          </mesh>
          <mesh position={[x, 0.014, BENCH_Z]} castShadow receiveShadow>
            <boxGeometry args={[0.07, 0.028, BENCH_DEPTH + 0.08]} />
            <meshStandardMaterial
              color="#1f2733"
              roughness={0.5}
              metalness={0.6}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
