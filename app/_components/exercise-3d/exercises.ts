import { UPPER_EXERCISE_DEFINITIONS } from "./upper-exercise-definitions";
import { BARBELL_ROW_DEFINITIONS, BARBELL_ROW_ALIASES } from "./row-definitions";
import { HANG_POWER_CLEAN_INSTRUCTIONS } from "./hang-power-clean-instructions";
import { SUMO_DUMBBELL_INSTRUCTIONS } from "./sumo-dumbbell-instructions";
import { DEADLIFT_INSTRUCTIONS } from "./deadlift-instructions";
import { SUMO_DEADLIFT_INSTRUCTIONS } from "./sumo-deadlift-instructions";
import { SEATED_CALF_INSTRUCTIONS } from "./seated-calf-instructions";
import { STANDING_CALF_INSTRUCTIONS } from "./standing-calf-instructions";
import { GOBLET_SQUAT_INSTRUCTIONS } from "./goblet-squat-instructions";
import { HIP_ABDUCTION_INSTRUCTIONS } from "./hip-abduction-instructions";
import { HIP_THRUST_INSTRUCTIONS } from "./hip-thrust-instructions";
import { STIFF_INSTRUCTIONS } from "./stiff-instructions";
import { HORIZONTAL_LEG_PRESS_INSTRUCTIONS } from "./horizontal-leg-press-instructions";
import { LEG_PRESS_45_INSTRUCTIONS } from "./leg-press-45-instructions";
import { HACK_SQUAT_INSTRUCTIONS } from "./hack-squat-instructions";
import { FLAT_DUMBBELL_FLY_INSTRUCTIONS } from "./flat-dumbbell-fly-instructions";
import { MACHINE_CHEST_PRESS_INSTRUCTIONS } from "./machine-chest-press-instructions";
import { PEC_DECK_INSTRUCTIONS } from "./pec-deck-instructions";
import { SMITH_BENCH_INSTRUCTIONS } from "./smith-bench-instructions";
import { SMITH_SQUAT_INSTRUCTIONS } from "./smith-squat-instructions";
import { LEG_EXTENSION_INSTRUCTIONS } from "./leg-extension-instructions";
import { SEATED_LEG_CURL_INSTRUCTIONS } from "./seated-leg-curl-instructions";
import { PRONE_LEG_CURL_INSTRUCTIONS } from "./prone-leg-curl-instructions";
import { KNEELING_PUSH_UP_INSTRUCTIONS } from "./kneeling-push-up-instructions";
import { ELEVATED_PUSH_UP_INSTRUCTIONS } from "./elevated-push-up-instructions";
import { FEET_ELEVATED_PUSH_UP_INSTRUCTIONS } from "./feet-elevated-push-up-instructions";
import { DUMBBELL_PULLOVER_INSTRUCTIONS } from "./dumbbell-pullover-instructions";

import { LAT_PULLDOWN_INSTRUCTIONS } from "./lat-pulldown-instructions";

import { CABLE_ROW_INSTRUCTIONS } from "./cable-row-instructions";

import { MACHINE_ROW_INSTRUCTIONS } from "./machine-row-instructions";

import { ONE_ARM_ROW_INSTRUCTIONS } from "./one-arm-row-instructions";
export type ExerciseAnimation =
 | "military-press"
 | "dumbbell-shoulder-press"
 | "lateral-raise"
 | "barbell-curl"
 | "legacy-barbell-curl"
 | "hammer-curl"
 | "preacher-curl"
 | "rope-pushdown"
 | "straight-bar-pushdown"
 | "skull-crusher"
 | "decline-dumbbell-press"
 | "incline-smith-press"
 | "decline-smith-press"
 | "high-supinated-bent-row"
 | "yates-row"
 | "supinated-yates-row"
 | "pendlay-row"
 | "supinated-bent-row"
 | "high-bent-row"
 | "one-arm-row"
 | "generic-bent-row"
 | "bent-row"
  | "machine-row"
  | "cable-row"
  | "front-lat-pulldown"
  | "lat-pulldown"
  | "hang-power-clean"
  | "squat"
  | "bench-press"
  | "incline-dumbbell-press"
  | "flat-dumbbell-press"
  | "incline-bench-press"
  | "decline-bench-press"
  | "pec-deck"
  | "machine-fly"
  | "flat-dumbbell-fly"
  | "smith-bench-press"
  | "machine-chest-press"
  | "smith-squat"
  | "leg-extension"
  | "seated-leg-curl"
  | "prone-leg-curl"
  | "hack-squat"
  | "leg-press-45"
  | "horizontal-leg-press"
  | "stiff"
  | "deadlift"
  | "sumo-deadlift"
  | "seated-calf"
  | "standing-calf"
  | "hip-thrust"
  | "hip-abduction"
  | "goblet-squat"
  | "sumo-dumbbell-squat"
  | "kneeling-push-up"
  | "elevated-push-up"
  | "feet-elevated-push-up"
  | "dumbbell-pullover";

export interface ExerciseDefinition {
  name: string;
  equipment: string;
  id: string;
  muscles: { primary: readonly string[]; secondary: readonly string[] };
  instructions?:
    | typeof PEC_DECK_INSTRUCTIONS
    | typeof SMITH_BENCH_INSTRUCTIONS
    | typeof MACHINE_CHEST_PRESS_INSTRUCTIONS
    | typeof SMITH_SQUAT_INSTRUCTIONS;
}

export const EXERCISE_ANIMATIONS = {
  ...BARBELL_ROW_DEFINITIONS,
  ...UPPER_EXERCISE_DEFINITIONS,
  "one-arm-row": {name:"Remada Unilateral com Halteres",id:"00000000-0000-4000-8000-000000000138",equipment:"Um halter, banco plano e apoio de mão/joelho opostos",instructions:ONE_ARM_ROW_INSTRUCTIONS,muscles:{primary:["Dorsal, redondo maior, trapézio médio e romboides do lado do halter"],secondary:["Serrátil anterior (controle escapular)","Braço e ombro da puxada, pegada e tronco","Peitoral, deltoide anterior e tríceps do lado de apoio","Glúteos, posteriores, quadríceps e abdutores (sustentação)"]}},
  "machine-row": {name:"Remada Sentada na Máquina",id:"43025392-0466-46e7-82ab-27888d53f929",equipment:"Máquina bilateral de alavancas com apoio peitoral e pegadas neutras",instructions:MACHINE_ROW_INSTRUCTIONS,muscles:{primary:["Latíssimo do dorso e redondo maior","Trapézio médio e romboides"],secondary:["Serrátil anterior (controle escapular)","Bíceps, braquial e braquiorradial","Deltoide posterior e infraespinal","Trapézio superior/inferior","Pegada e estabilizadores do tronco"]}},
  "cable-row": { name:"Remada Baixa no Cabo com Triângulo", id:"120f29ac-733c-478b-8aa9-a3f4c22f5e70", equipment:"Polia baixa com triângulo, banco e plataforma para os pés", instructions:CABLE_ROW_INSTRUCTIONS, muscles:{primary:["Latíssimo do dorso e redondo maior","Trapézio médio e romboides"],secondary:["Serrátil anterior (controle escapular)","Bíceps, braquial e braquiorradial","Deltoide posterior e infraespinal","Trapézio superior/inferior","Pegada, abdominais e eretores"]} },
  "front-lat-pulldown": { name: "Puxada Frontal", id: "00000000-0000-4000-8000-000000000120", equipment: "Polia alta com barra, pegada pronada e apoio das coxas", instructions: LAT_PULLDOWN_INSTRUCTIONS, muscles: { primary: ["Latíssimo do dorso", "Redondo maior"], secondary:["Serrátil anterior (controle escapular)","Bíceps, braquial e braquiorradial", "Trapézio e romboides", "Deltoide posterior e infraespinal", "Músculos da pegada", "Abdominais e eretores da coluna"] } },
  "lat-pulldown": { name: "Puxada Frontal no Cabo (Pronada)", id: "00000000-0000-4000-8000-000000000119", equipment: "Polia alta, barra com pegada pronada e apoio sobre as coxas", instructions: LAT_PULLDOWN_INSTRUCTIONS, muscles: { primary: ["Latíssimo do dorso", "Redondo maior"], secondary:["Serrátil anterior (controle escapular)","Bíceps, braquial e braquiorradial", "Trapézio e romboides", "Deltoide posterior e infraespinal", "Músculos da pegada", "Abdominais e eretores da coluna"] } },
  "hang-power-clean": {name:"Hang Power Clean",equipment:"Barra livre, início suspenso acima dos joelhos e recepção em agachamento parcial",id:"1b7764ca-1826-488e-8734-fc88117ed9dd",instructions:HANG_POWER_CLEAN_INSTRUCTIONS,muscles:{primary:["Quadríceps","Glúteo máximo","Isquiotibiais"],secondary:["Panturrilhas","Trapézio, dorsal e eretores","Deltoide anterior","Bíceps e músculos da pegada","Abdominais e adutor magno"]}},
  "seated-calf": { name:"Panturrilha Sentado", equipment:"Máquina sentada com almofadas sobre as coxas e plataforma", id:"00000000-0000-4000-8000-000000000118", instructions:SEATED_CALF_INSTRUCTIONS, muscles:{primary:["Sóleo (ênfase)","Gastrocnêmios medial e lateral (menor ênfase)"],secondary:["Fibulares (não individualizados na malha)"]}},
  "standing-calf": { name: "Panturrilha em Pé", equipment: "Máquina com almofadas nos ombros e plataforma para os antepés", id: "00000000-0000-4000-8000-000000000117", instructions: STANDING_CALF_INSTRUCTIONS, muscles: { primary: ["Gastrocnêmios medial e lateral", "Sóleo"], secondary: ["Tibial anterior", "Fibulares (não individualizados na malha)"] } },
  "sumo-deadlift": { name: "Levantamento Terra Sumô", equipment: "Barra livre, base ampla e pegada dentro dos joelhos", id: "00000000-0000-4000-8000-000000000141", instructions: SUMO_DEADLIFT_INSTRUCTIONS, muscles: { primary: ["Quadríceps", "Glúteo máximo", "Adutores magno e longo"], secondary: ["Isquiotibiais", "Reto abdominal e oblíquo externo", "Eretores da coluna", "Flexores dos dedos e estabilizadores do punho"] } },
  deadlift: { name: "Levantamento Terra", equipment: "Barra livre, pegada pronada e anilhas apoiadas no chão", id: "00000000-0000-4000-8000-000000000140", instructions: DEADLIFT_INSTRUCTIONS, muscles: { primary: ["Quadríceps", "Glúteo máximo", "Isquiotibiais"], secondary: ["Adutor magno", "Reto abdominal e oblíquo externo", "Eretores da coluna", "Latíssimo do dorso e trapézio", "Flexores dos dedos e estabilizadores do punho"] } },
  "sumo-dumbbell-squat": { name: "Agachamento Sumô com Halter", equipment: "Um halter vertical suspenso pela cabeça superior entre as pernas", id: "67ed4623-adca-4008-8ecb-ccf19808a5f4", instructions: SUMO_DUMBBELL_INSTRUCTIONS, muscles: { primary: ["Quadríceps", "Glúteo máximo", "Adutores — magno e longo"], secondary: ["Isquiotibiais", "Glúteo médio", "Reto abdominal e oblíquo externo", "Eretores da coluna", "Flexores dos dedos e estabilizadores do punho"] } },
  "goblet-squat": {
    name: "Agachamento Goblet",
    equipment: "Halter vertical sustentado junto ao peito em pegada cálice",
    id: "9e9f7973-098d-432d-8745-ee8c126fe576",
    instructions: GOBLET_SQUAT_INSTRUCTIONS,
    muscles: {
      primary: ["Quadríceps", "Glúteo máximo"],
      secondary: [
        "Adutor magno",
        "Isquiotibiais",
        "Reto abdominal e oblíquo externo",
        "Eretores da coluna",
        "Deltoide anterior",
        "Bíceps braquial",
        "Flexores do antebraço",
      ],
    },
  },
  "hip-abduction": { name: "Cadeira Abdutora", equipment: "Máquina abdutora sentada, encosto, almofadas externas e apoios móveis dos pés", id: "00000000-0000-4000-8000-000000000115", instructions: HIP_ABDUCTION_INSTRUCTIONS, muscles: { primary: ["Abdutores do quadril — glúteos médio/mínimo e tensor da fáscia lata"], secondary: ["Glúteo máximo"] } },
  "hip-thrust": { name: "Elevação Pélvica", equipment: "Barra acolchoada, banco firme e pés no chão", id: "00000000-0000-4000-8000-000000000114", instructions: HIP_THRUST_INSTRUCTIONS, muscles: { primary: ["Glúteo máximo"], secondary: ["Isquiotibiais", "Quadríceps", "Adutor magno", "Glúteo médio", "Reto abdominal, oblíquo externo e eretores da coluna"] } },
  stiff: {
    name: "Stiff", equipment: "Barra livre, pegada pronada e pés no chão",
    id: "00000000-0000-4000-8000-000000000113", instructions: STIFF_INSTRUCTIONS,
    muscles: { primary: ["Isquiotibiais — cabeça longa do bíceps femoral, semitendíneo e semimembranáceo", "Glúteo máximo"], secondary: ["Eretores da coluna", "Oblíquo externo", "Adutor magno", "Flexores dos dedos e estabilizadores do punho"] },
  },
  "horizontal-leg-press": {
    name: "Leg Press Horizontal", equipment: "Máquina sentada com encosto fixo, plataforma horizontal móvel e torre seletora",
    id: "00000000-0000-4000-8000-000000000109", instructions: HORIZONTAL_LEG_PRESS_INSTRUCTIONS,
    muscles: { primary: ["Quadríceps", "Glúteo máximo"], secondary: ["Adutor magno", "Isquiotibiais", "Gastrocnêmio", "Tibial anterior"] },
  },
  "leg-press-45": {
    name: "Leg Press 45°", equipment: "Leg press com trilhos a 45°, encosto reclinado e plataforma móvel",
    id: "00000000-0000-4000-8000-000000000108", instructions: LEG_PRESS_45_INSTRUCTIONS,
    muscles: { primary: ["Quadríceps", "Glúteo máximo"], secondary: ["Adutor magno", "Isquiotibiais", "Gastrocnêmio", "Glúteo médio"] },
  },
  "hack-squat": {
    name: "Agachamento Hack na Máquina",
    equipment: "Hack com trenó inclinado a 45°, encosto e plataforma",
    id: "7bd5b49f-252c-43a2-83a8-816d6401f6cb",
    instructions: HACK_SQUAT_INSTRUCTIONS,
    muscles: {
      primary: ["Quadríceps", "Glúteo máximo"],
      secondary: ["Adutor magno", "Reto abdominal e oblíquo externo", "Eretores da coluna"],
    },
  },
  "prone-leg-curl": {
    name: "Mesa Flexora",
    equipment: "Mesa flexora deitada com banco articulado e rolo posterior às pernas",
    id: "00000000-0000-4000-8000-000000000112",
    instructions: PRONE_LEG_CURL_INSTRUCTIONS,
    muscles: {
      primary: ["Isquiotibiais — bíceps femoral, semitendíneo e semimembranáceo"],
      secondary: ["Gastrocnêmio", "Sartório", "Grácil"],
    },
  },
  "seated-leg-curl": {
    name: "Cadeira Flexora",
    equipment: "Máquina flexora sentada com apoio de coxas e rolo posterior às pernas",
    id: "00000000-0000-4000-8000-000000000111",
    instructions: SEATED_LEG_CURL_INSTRUCTIONS,
    muscles: {
      primary: ["Isquiotibiais — bíceps femoral, semitendíneo e semimembranáceo"],
      secondary: ["Gastrocnêmio", "Sartório", "Grácil"],
    },
  },
  "leg-extension": {
    name: "Cadeira Extensora",
    equipment: "Máquina extensora com encosto, alças laterais e rolo anterior às pernas",
    id: "00000000-0000-4000-8000-000000000110",
    instructions: LEG_EXTENSION_INSTRUCTIONS,
    muscles: {
      primary: ["Quadríceps — reto femoral e vastos lateral, medial e intermédio"],
      secondary: ["Bíceps femoral — coativação estabilizadora"],
    },
  },
  "flat-dumbbell-fly": {
    name: "Crucifixo reto com halteres", equipment: "Banco reto e dois halteres",
    id: "d555deb1-6eef-436d-8377-9427ac267697",
    instructions: FLAT_DUMBBELL_FLY_INSTRUCTIONS,
    muscles: { primary: ["Peitoral maior"], secondary: ["Deltoide anterior", "Bíceps braquial"] },
  },
  "machine-chest-press": {
    name: "Supino Reto na Máquina",
    equipment: "Máquina de supino articulada com encosto e pegadores",
    id: "f3e5e1cf-d232-4a80-87b3-9f35650a1b5e",
    instructions: MACHINE_CHEST_PRESS_INSTRUCTIONS,
    muscles: {
      primary: ["Peitoral maior (porções esternocostal e clavicular)"],
      secondary: ["Tríceps braquial", "Deltoide anterior"],
    },
  },
  "machine-fly": {
    name: "Crucifixo na Máquina",
    equipment: "Máquina de crucifixo com pegadores e encosto, sem apoio de antebraços",
    id: "6ca42bbc-3724-45ec-98ed-36fb53af260a",
    instructions: {
      description: "Adução horizontal na máquina com pegadores, sem apoio de antebraços.",
      setup: "Sente com costas no encosto e pés apoiados. Segure os pegadores à altura do peito, com cotovelos levemente flexionados.",
      execution: "Aproxime os pegadores em arco à frente do peito mantendo a flexão dos cotovelos. Reabra de forma controlada até uma amplitude confortável.",
      tips: "Mantenha o tronco apoiado. Esta variação usa pegadores; o Peck Deck usa apoios de antebraço. Participação muscular ilustrativa.",
    },
    muscles: { primary: ["Peitoral maior"], secondary: ["Deltoide anterior", "Bíceps braquial"] },
  },
  "pec-deck": {
    name: "Peck Deck",
    equipment: "Máquina peck deck com encosto e apoios de antebraço",
    id: "b9859cd9-6ed6-4e63-8fd0-500e8cf8d553",
    instructions: PEC_DECK_INSTRUCTIONS,
    muscles: {
      primary: ["Peitoral maior — porções clavicular e esternocostal"],
      secondary: ["Deltoide anterior"],
    },
  },
  squat: {
    name: "Agachamento livre",
    equipment: "Barra livre",
    id: "00000000-0000-4000-8000-000000000105",
    muscles: { primary: ["Quadríceps", "Glúteos"], secondary: ["Adutores"] },
  },
  "smith-squat": {
    name: "Agachamento no Smith",
    equipment: "Máquina Smith com barra guiada vertical e travas de segurança",
    id: "d3b3f492-65fa-4038-851f-6f46b69e9fb4",
    instructions: SMITH_SQUAT_INSTRUCTIONS,
    muscles: {
      primary: ["Quadríceps", "Glúteos (ênfase no máximo)"],
      secondary: ["Adutores"],
    },
  },
  "bench-press": {
    name: "Supino Reto com Barra",
    equipment: "Banco reto e barra",
    id: "00000000-0000-4000-8000-000000000101",
    muscles: {
      primary: ["Peitoral maior"],
      secondary: ["Tríceps", "Deltoide anterior"],
    },
  },
  "incline-dumbbell-press": {
    name: "Supino inclinado com halteres",
    equipment: "Banco inclinado a 30° e dois halteres",
    id: "00000000-0000-4000-8000-000000000103",
    muscles: {
      primary: ["Peitoral superior (porção clavicular)"],
      secondary: ["Peitoral médio/inferior", "Tríceps", "Deltoide anterior"],
    },
  },
  "flat-dumbbell-press": {
    name: "Supino reto com halteres",
    equipment: "Banco reto e dois halteres",
    id: "6ef90b25-cd99-4860-8933-ae29e4d1f3d8",
    muscles: {
      primary: ["Peitoral maior (porção esternocostal)"],
      secondary: [
        "Peitoral superior (porção clavicular)",
        "Tríceps",
        "Deltoide anterior",
      ],
    },
  },
  "incline-bench-press": {
    name: "Supino inclinado com barra",
    equipment: "Banco inclinado a 30° e barra",
    id: "00000000-0000-4000-8000-000000000104",
    muscles: {
      primary: ["Peitoral superior (porção clavicular)"],
      secondary: ["Peitoral médio/inferior", "Tríceps", "Deltoide anterior"],
    },
  },
  "decline-bench-press": {
    name: "Supino declinado com barra",
    equipment: "Banco declinado a -18° e barra",
    id: "eb910207-283c-414d-8d37-7c6b6d7de0d8",
    muscles: {
      primary: ["Peitoral maior (porção esternocostal e inferior)"],
      secondary: [
        "Peitoral superior (porção clavicular)",
        "Tríceps",
        "Deltoide anterior",
      ],
    },
  },
  "smith-bench-press": {
    name: "Supino Reto no Smith",
    equipment: "Máquina Smith com barra guiada e banco reto",
    id: "f5a99b5a-74d1-4622-880e-bcf24758dc31",
    instructions: SMITH_BENCH_INSTRUCTIONS,
    muscles: {
      primary: ["Peitoral maior (porções esternocostal e clavicular)"],
      secondary: ["Tríceps braquial", "Deltoide anterior"],
    },
  },
  "kneeling-push-up": {
    name: "Flexão de Braços com Joelhos Apoiados",
    equipment: "Peso corporal e colchonete no solo",
    id: "9a83be35-3b36-4f1a-8bd3-cfc7cb78f772",
    instructions: KNEELING_PUSH_UP_INSTRUCTIONS,
    muscles: {
      primary: ["Peitoral maior (porções clavicular e esternocostal)"],
      secondary: [
        "Tríceps braquial",
        "Deltoide anterior",
        "Serrátil anterior",
        "Reto abdominal e oblíquo externo",
        "Eretores da coluna",
        "Músculos estabilizadores do punho",
      ],
    },
  },
  "elevated-push-up": {
    name: "Flexão de Braços com Mãos Elevadas",
    equipment: "Peso corporal, banco ou plataforma elevada firme e solo",
    id: "64c13c24-240c-44d8-88db-d52af9063792",
    instructions: ELEVATED_PUSH_UP_INSTRUCTIONS,
    muscles: {
      primary: ["Peitoral maior (porções clavicular e esternocostal)"],
      secondary: [
        "Tríceps braquial",
        "Deltoide anterior",
        "Serrátil anterior",
        "Reto abdominal e oblíquo externo",
        "Eretores da coluna",
        "Músculos estabilizadores do punho",
      ],
    },
  },
  "feet-elevated-push-up": {
    name: "Flexão de Braços com Pés Elevados",
    equipment: "Peso corporal, banco ou plataforma elevada para os pés e solo",
    id: "f4b8fc60-0e9a-4fb6-8e1b-f40d56f442c0",
    instructions: FEET_ELEVATED_PUSH_UP_INSTRUCTIONS,
    muscles: {
      primary: ["Peitoral maior (porções clavicular e esternocostal)"],
      secondary: [
        "Tríceps braquial",
        "Deltoide anterior",
        "Serrátil anterior",
        "Reto abdominal e oblíquo externo",
        "Eretores da coluna",
        "Músculos estabilizadores do punho",
      ],
    },
  },
  "dumbbell-pullover": {
    name: "Pullover com Halter",
    equipment: "Banco reto e um halter vertical sustentado pelas duas mãos",
    id: "36ed79fa-48ce-40f9-8f78-7e84aa9db1e7",
    instructions: DUMBBELL_PULLOVER_INSTRUCTIONS,
    muscles: {
      primary: [
        "Peitoral maior (porções esternocostal e clavicular)",
        "Latíssimo do dorso",
      ],
      secondary: [
        "Redondo maior",
        "Serrátil anterior",
        "Tríceps braquial (cabeça longa, lateral e medial)",
        "Deltoide posterior e anterior",
        "Reto abdominal e oblíquo externo",
        "Músculos estabilizadores do punho",
      ],
    },
  },
} satisfies Record<ExerciseAnimation, ExerciseDefinition>;

// Conhecidos IDs legados de exercícios antes do catálogo canônico global
const LEGACY_SQUAT_IDS = new Set([
  "f5ab1b54-2261-4817-80b2-304f4824135b",
  "caa95df0-cb8e-4bfd-ba76-e8b3008b27dc",
]);

const LEGACY_BENCH_IDS = new Set(["f5eff850-07da-4ae9-b7d1-df8ec8137a5e"]);

// Retorna animação correspondente por ID canônico ou nome normalizado do exercício.
// Variantes de banco e equipamento só recebem a própria animação explicitamente suportada.
export function getExerciseAnimation(
  id?: string | null,
  name?: string | null,
): ExerciseAnimation | null {
  const upperById = Object.entries(UPPER_EXERCISE_DEFINITIONS).find(([, definition]) => definition.id === id);
  if (upperById) return upperById[0] as ExerciseAnimation;
  if (id === EXERCISE_ANIMATIONS["sumo-dumbbell-squat"].id) return "sumo-dumbbell-squat";
  if (id === EXERCISE_ANIMATIONS["goblet-squat"].id) return "goblet-squat";
  if (id === EXERCISE_ANIMATIONS["hip-thrust"].id) return "hip-thrust";
  if (id === EXERCISE_ANIMATIONS["hip-abduction"].id) return "hip-abduction";
  if (id === EXERCISE_ANIMATIONS.stiff.id) return "stiff";
  if (id === EXERCISE_ANIMATIONS.deadlift.id) return "deadlift";
  if (id === EXERCISE_ANIMATIONS["sumo-deadlift"].id) return "sumo-deadlift";
  if (id === EXERCISE_ANIMATIONS["high-supinated-bent-row"].id) return "high-supinated-bent-row";
  if (id === EXERCISE_ANIMATIONS["yates-row"].id) return "yates-row";
  if (id === EXERCISE_ANIMATIONS["supinated-yates-row"].id) return "supinated-yates-row";
  if (id === EXERCISE_ANIMATIONS["pendlay-row"].id) return "pendlay-row";
  if (id === EXERCISE_ANIMATIONS["supinated-bent-row"].id) return "supinated-bent-row";
  if (id === EXERCISE_ANIMATIONS["high-bent-row"].id) return "high-bent-row";
  if (id === EXERCISE_ANIMATIONS["one-arm-row"].id) return "one-arm-row";
  if (id === EXERCISE_ANIMATIONS["generic-bent-row"].id) return "generic-bent-row";
  if (id === EXERCISE_ANIMATIONS["bent-row"].id) return "bent-row";
  if (id === EXERCISE_ANIMATIONS["machine-row"].id) return "machine-row";
  if (id === EXERCISE_ANIMATIONS["cable-row"].id) return "cable-row";
  if (id === EXERCISE_ANIMATIONS["front-lat-pulldown"].id) return "front-lat-pulldown";
  if (id === EXERCISE_ANIMATIONS["lat-pulldown"].id) return "lat-pulldown";
  if (id === EXERCISE_ANIMATIONS["hang-power-clean"].id) return "hang-power-clean";
  if (id === EXERCISE_ANIMATIONS["seated-calf"].id) return "seated-calf";
  if (id === EXERCISE_ANIMATIONS["standing-calf"].id) return "standing-calf";
  if (id === EXERCISE_ANIMATIONS["horizontal-leg-press"].id) return "horizontal-leg-press";
  if (id === EXERCISE_ANIMATIONS["leg-press-45"].id) return "leg-press-45";
  if (id === EXERCISE_ANIMATIONS["hack-squat"].id) return "hack-squat";
  if (id === EXERCISE_ANIMATIONS["prone-leg-curl"].id) return "prone-leg-curl";
  if (id === EXERCISE_ANIMATIONS["seated-leg-curl"].id) return "seated-leg-curl";
  if (id === EXERCISE_ANIMATIONS["leg-extension"].id) return "leg-extension";
  if (id === EXERCISE_ANIMATIONS["flat-dumbbell-fly"].id) return "flat-dumbbell-fly";
  if (id === EXERCISE_ANIMATIONS["smith-bench-press"].id)
    return "smith-bench-press";
  if (id === EXERCISE_ANIMATIONS["machine-chest-press"].id)
    return "machine-chest-press";
  if (id === EXERCISE_ANIMATIONS["pec-deck"].id) return "pec-deck";
  if (id === EXERCISE_ANIMATIONS["smith-squat"].id) return "smith-squat";
  if (id === EXERCISE_ANIMATIONS.squat.id) return "squat";
  if (id === EXERCISE_ANIMATIONS["incline-dumbbell-press"].id)
    return "incline-dumbbell-press";
  if (id === EXERCISE_ANIMATIONS["flat-dumbbell-press"].id)
    return "flat-dumbbell-press";
  if (id === EXERCISE_ANIMATIONS["incline-bench-press"].id)
    return "incline-bench-press";
  if (id === EXERCISE_ANIMATIONS["decline-bench-press"].id)
    return "decline-bench-press";
  if (
    id === EXERCISE_ANIMATIONS["bench-press"].id ||
    id === "00000000-0000-4000-8000-000000000102"
  )
    return "bench-press";

  if (id && LEGACY_SQUAT_IDS.has(id)) return "squat";
  if (id && LEGACY_BENCH_IDS.has(id)) return "bench-press";

  if (id === EXERCISE_ANIMATIONS["machine-fly"].id) return "machine-fly";
  if (id === EXERCISE_ANIMATIONS["kneeling-push-up"].id) return "kneeling-push-up";
  if (id === EXERCISE_ANIMATIONS["elevated-push-up"].id) return "elevated-push-up";
  if (id === EXERCISE_ANIMATIONS["feet-elevated-push-up"].id)
    return "feet-elevated-push-up";
  if (id === EXERCISE_ANIMATIONS["dumbbell-pullover"].id)
    return "dumbbell-pullover";
  if (name) {
    const normalized = name
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    if (["agachamento sumo com halter", "sumo squat com halter", "dumbbell sumo squat", "sumo dumbbell squat"].includes(normalized)) return "sumo-dumbbell-squat";
    if (["agachamento goblet", "goblet squat", "agachamento calice", "agachamento com halter no peito"].includes(normalized)) return "goblet-squat";
    if (["elevacao pelvica", "elevacao pelvica com barra", "barbell hip thrust", "hip thrust com barra"].includes(normalized)) return "hip-thrust";
    if (["cadeira abdutora", "abducao de quadril na maquina sentada", "seated hip abduction", "seated hip abduction machine"].includes(normalized)) return "hip-abduction";
    if (["stiff", "stiff com barra", "stiff-leg deadlift", "stiff leg deadlift", "levantamento terra com pernas quase estendidas"].includes(normalized)) return "stiff";
    if (["levantamento terra", "levantamento terra convencional", "levantamento terra com barra", "deadlift", "conventional deadlift"].includes(normalized)) return "deadlift";
    if (["levantamento terra sumo", "terra sumo", "sumo deadlift", "sumo barbell deadlift"].includes(normalized)) return "sumo-deadlift";
    const rowAlias = BARBELL_ROW_ALIASES[normalized];
    if(rowAlias) return rowAlias;
    if (["remada unilateral com halteres","remada unilateral com halter","serrote com halter","single arm dumbbell row"].includes(normalized))return "one-arm-row";
    if (normalized === "remada curvada") return "bent-row";
    if (["remada curvada com barra e pegada supinada","remada curvada supinada"].includes(normalized))return "supinated-bent-row";
    if (normalized === "remada curvada com barra ao peito")return "high-bent-row";
    if (["remada curvada com barra","bent over barbell row","barbell bent-over row"].includes(normalized)) return "bent-row";
    if (["remada sentada na maquina","remada bilateral na maquina com apoio peitoral","chest supported machine row"].includes(normalized)) return "machine-row";
    if (["remada baixa no cabo com triangulo","remada baixa no triangulo","seated cable row with triangle"].includes(normalized)) return "cable-row";
    const upper = Object.entries(UPPER_EXERCISE_DEFINITIONS).find(([, d]) => d.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase() === normalized);
    if (normalized === "rosca direta") return "barbell-curl";
    if (upper) return upper[0] as ExerciseAnimation;
    if (normalized === "puxada frontal") return "lat-pulldown";
    if (normalized === "puxada frontal no cabo (pronada)")
      return "lat-pulldown";
    if (
      ["puxada frontal na maquina", "puxada frontal na polia alta com pegada pronada"].includes(normalized)) return "lat-pulldown";
    if (["hang power clean","hang power clean com barra"].includes(normalized)) return "hang-power-clean";
    if (["panturrilha sentado","panturrilha sentada","elevacao de panturrilhas sentado","seated calf raise"].includes(normalized)) return "seated-calf";
    if (["panturrilha em pe", "elevacao de panturrilhas em pe", "standing calf raise", "standing machine calf raise"].includes(normalized)) return "standing-calf";
    if (["leg press horizontal", "prensa de pernas horizontal", "horizontal leg press", "seated horizontal leg press"].includes(normalized)) return "horizontal-leg-press";
    if (["leg press 45", "leg press 45°", "leg press 45 graus", "leg press inclinado", "45 degree leg press"].includes(normalized)) return "leg-press-45";
    if (["agachamento hack na maquina", "agachamento hack", "hack squat", "hack squat machine"].includes(normalized))
      return "hack-squat";
    if (["mesa flexora", "flexora deitada", "flexao de joelhos deitado", "prone leg curl", "lying leg curl"].includes(normalized)) return "prone-leg-curl";
    if (["cadeira flexora", "flexora sentada", "flexao de joelhos na maquina sentada", "seated leg curl"].includes(normalized)) return "seated-leg-curl";
    if (["cadeira extensora", "extensora", "leg extension", "seated leg extension", "extensao de joelhos na maquina"].includes(normalized)) return "leg-extension";

    if (
      [
        "supino reto na maquina",
        "supino reto maquina",
        "supino na maquina",
        "supino maquina",
        "supino sentado na maquina",
        "supino maquina sentado",
        "supino articulado",
        "machine chest press",
        "chest press machine",
      ].includes(normalized)
    ) {
      return "machine-chest-press";
    }

    if (["crucifixo na maquina", "crucifixo maquina"].includes(normalized)) return "machine-fly";
    if (normalized === "crucifixo reto com halteres") return "flat-dumbbell-fly";
    if (
      [
        "peck deck",
        "pec deck",
        "voador",
        "crucifixo na maquina (peck deck)",
        "crucifixo na maquina — aliases: peck deck, pec deck, voador",
      ].includes(normalized)
    )
      return "pec-deck";

    if (
      [
        "agachamento no smith",
        "agachamento smith",
        "smith squat",
        "agachamento na maquina smith",
        "agachamento maquina smith",
      ].includes(normalized)
    ) {
      return "smith-squat";
    }

    if (normalized === "supino inclinado com halteres")
      return "incline-dumbbell-press";

    if (
      normalized === "supino inclinado com barra" ||
      normalized === "supino inclinado barra" ||
      normalized === "supino inclinado"
    ) {
      return "incline-bench-press";
    }

    if (
      normalized === "supino declinado com barra" ||
      normalized === "supino declinado barra" ||
      normalized === "supino declinado"
    ) {
      return "decline-bench-press";
    }

    if (
      normalized === "supino reto com halteres" ||
      normalized === "supino com halteres" ||
      normalized === "supino com halter" ||
      normalized === "supino reto halter" ||
      normalized === "supino reto halteres"
    ) {
      return "flat-dumbbell-press";
    }

    if (
      normalized === "agachamento livre" ||
      normalized === "agachamento" ||
      normalized === "agachamento com barra"
    ) {
      return "squat";
    }

    if (
      normalized === "supino reto no smith" ||
      normalized === "supino no smith" ||
      normalized === "supino smith" ||
      normalized === "supino reto smith"
    ) {
      return "smith-bench-press";
    }

    if (
      [
        "flexao de bracos com joelhos apoiados",
        "flexao com joelhos apoiados",
        "flexao de joelhos",
        "kneeling push-up",
        "knee push-up",
      ].includes(normalized)
    ) {
      return "kneeling-push-up";
    }

    if (
      [
        "flexao de bracos com maos elevadas",
        "flexao com maos elevadas",
        "flexao inclinada",
        "elevated push-up",
        "hands-elevated push-up",
        "incline push-up",
      ].includes(normalized)
    ) {
      return "elevated-push-up";
    }

    if (
      [
        "flexao de bracos com pes elevados",
        "flexao com pes elevados",
        "flexao declinada",
        "feet-elevated push-up",
        "feet elevated push-up",
        "decline push-up",
      ].includes(normalized)
    ) {
      return "feet-elevated-push-up";
    }

    if (
      [
        "pullover com halter",
        "pullover com halteres",
        "pullover reto com halter",
        "dumbbell pullover",
        "supine dumbbell pullover",
      ].includes(normalized)
    ) {
      return "dumbbell-pullover";
    }

    if (
      normalized === "supino reto" ||
      normalized === "supino reto com barra" ||
      normalized === "supino reto barra" ||
      normalized === "supino com barra"
    ) {
      return "bench-press";
    }
  }

  return null;
}
