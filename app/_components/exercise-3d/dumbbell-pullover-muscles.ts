import { BufferAttribute, type BufferGeometry } from "three";
import arms from "./fly-muscle-map.json";
import cuff from "./lat-pulldown-detail-map.json";
import shoulder from "./upper-shoulder-detail-map.json";
import triceps from "./one-arm-row-support-map.json";
import back from "./deadlift-upper-back-map.json";
import scapula from "./scapular-detail-map.json";
import support from "./sumo-dumbbell-muscle-map.json";
import manifest from "../../../public/models/exercise-3d/model-manifest.json";

const DUMBBELL_PULLOVER_PRIMARY = [
  "Clavicular_head_of_pectoralis_major_muscle",
  "Sternocostal_head_of_pectoralis_major_muscle",
  "Latissimus_dorsi_muscle",
] as const;

const DUMBBELL_PULLOVER_SECONDARY = [
  "Teres_major_muscle",
  "Serratus_anterior_muscle",
  "Long_head_of_triceps_brachii",
  "Lateral_head_of_triceps_brachii",
  "Medial_head_of_triceps_brachii",
  "Scapular_spinal_part_of_deltoid_muscle",
  "Clavicular_part_of_deltoid_muscle",
  "Rectus_abdominis_muscle",
  "External_abdominal_oblique_muscle",
  "Humeral_head_of_flexor_carpi_ulnaris",
  "Humero-ulnar_head_of_flexor_digitorum_superficialis",
  "Extensor_carpi_radialis_brevis",
] as const;

/** Explicit anatomical mask for supine flat-bench dumbbell pullover. */
export function createDumbbellPulloverMuscleMask(geometry: BufferGeometry) {
  const values = new Float32Array(geometry.getAttribute("position").count);
  const primarySet = new Set<string>(DUMBBELL_PULLOVER_PRIMARY);
  const secondarySet = new Set<string>(DUMBBELL_PULLOVER_SECONDARY);
  for (const atlas of [arms, cuff, shoulder, triceps, back, scapula, support]) {
    if (atlas.baseAssetSha256 !== manifest.sha256) {
      throw Error("Dumbbell pullover atlas checksum mismatch");
    }
    for (const selection of atlas.selections) {
      const name = selection.name.replace(/[lr]$/, "");
      const role = primarySet.has(name) ? 1 : secondarySet.has(name) ? 0.45 : 0;
      if (!role) continue;
      for (const index of selection.indices) {
        if (index >= values.length) {
          throw Error("Dumbbell pullover selection outside atlas");
        }
        values[index] = Math.max(values[index], role);
      }
    }
  }
  return new BufferAttribute(values, 1);
}
