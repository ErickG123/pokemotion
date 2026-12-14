import type { ActionName } from '@pokemotion/contracts';
import type { DynamicGestureKind, HandPoseClass } from './index';

export type GestureCategory =
  | 'getting_started'
  | 'movement'
  | 'combat'
  | 'specials'
  | 'dodge'
  | 'targeting'
  | 'interaction'
  | 'menus';

export type GestureDifficulty = 'easy' | 'medium' | 'advanced';

export interface GestureRegistryEntry {
  readonly id: string;
  readonly pose?: HandPoseClass;
  readonly dynamic?: DynamicGestureKind;
  readonly namePt: string;
  readonly nameEn: string;
  readonly descriptionPt: string;
  readonly descriptionEn: string;
  readonly category: GestureCategory;
  readonly isDynamic: boolean;
  readonly recommendedHand: 'movement' | 'action' | 'either';
  readonly action: ActionName | 'move' | 'charge_special' | 'release_special';
  readonly keyboardAlternative: string;
  readonly difficulty: GestureDifficulty;
  readonly minConfidence: number;
  readonly confirmTimeMs: number;
  readonly cooldownMs: number;
  readonly stepsPt: readonly string[];
  readonly stepsEn: readonly string[];
  readonly commonMistakePt: string;
  readonly commonMistakeEn: string;
  readonly available: boolean;
  readonly limitationNotePt?: string;
  readonly limitationNoteEn?: string;
}

export const GESTURE_REGISTRY: readonly GestureRegistryEntry[] = [
  {
    id: 'move_8way',
    namePt: 'Joystick Virtual (8 Direções + Parar)',
    nameEn: 'Virtual Joystick (8 Directions + Stop)',
    descriptionPt:
      'Desloque a palma da mão de movimento a partir do centro calibrado para andar nas 8 direções; retorne ao centro para parar.',
    descriptionEn:
      'Move your movement palm away from the calibrated neutral center to walk in 8 directions; return to center to stop.',
    category: 'movement',
    isDynamic: false,
    recommendedHand: 'movement',
    action: 'move',
    keyboardAlternative: 'WASD / Setas',
    difficulty: 'easy',
    minConfidence: 0.55,
    confirmTimeMs: 0,
    cooldownMs: 0,
    stepsPt: [
      'Posicione a mão de movimentação aberta no centro neutro.',
      'Desloque suavemente para cima, baixo, esquerda, direita ou diagonais.',
      'Retorne ao círculo neutro para parar o Pokémon com segurança.',
    ],
    stepsEn: [
      'Hold your movement hand open in the neutral center.',
      'Shift gently up, down, left, right, or diagonally.',
      'Return inside the neutral dead zone to stop safely.',
    ],
    commonMistakePt: 'Mover a mão rápido demais para fora do campo da câmera.',
    commonMistakeEn: 'Moving the hand too far outside the camera frame.',
    available: true,
  },
  {
    id: 'closed_fist',
    pose: 'fist',
    namePt: 'Punho Fechado',
    nameEn: 'Closed Fist',
    descriptionPt: 'Fecha todos os dedos para executar o ataque básico do Pokémon.',
    descriptionEn: 'Curl all fingers into a fist to execute your Pokémon basic attack.',
    category: 'combat',
    isDynamic: false,
    recommendedHand: 'action',
    action: 'attack',
    keyboardAlternative: 'Space',
    difficulty: 'easy',
    minConfidence: 0.6,
    confirmTimeMs: 80,
    cooldownMs: 420,
    stepsPt: [
      'Posicione a mão de ação na área de rastreamento.',
      'Feche todos os dedos em punho firme.',
      'Mantenha por ~80ms até a confirmação.',
      'Relaxe a mão antes de disparar um novo ataque.',
    ],
    stepsEn: [
      'Place your action hand inside the tracking area.',
      'Close all fingers into a firm fist.',
      'Hold for ~80ms until confirmed.',
      'Relax your hand before triggering the next attack.',
    ],
    commonMistakePt: 'Manter o punho fechado esperando ataques repetidos sem relaxar.',
    commonMistakeEn: 'Holding the fist expecting repeated hits without releasing.',
    available: true,
  },
  {
    id: 'open_palm',
    pose: 'open_palm',
    namePt: 'Palma Aberta',
    nameEn: 'Open Palm',
    descriptionPt:
      'Estende os cinco dedos na mão de ação para disparar a habilidade especial equipada.',
    descriptionEn:
      'Extend all five fingers on your action hand to cast your equipped special move.',
    category: 'specials',
    isDynamic: false,
    recommendedHand: 'action',
    action: 'special',
    keyboardAlternative: 'Q',
    difficulty: 'easy',
    minConfidence: 0.6,
    confirmTimeMs: 80,
    cooldownMs: 850,
    stepsPt: [
      'Mostre a palma da mão de ação voltada para a câmera.',
      'Estenda os 5 dedos claramente.',
      'Aguarde a confirmação e o disparo elemental.',
    ],
    stepsEn: [
      'Face your action palm toward the camera.',
      'Extend all 5 fingers clearly.',
      'Wait for confirmation and elemental cast.',
    ],
    commonMistakePt: 'Confundir a mão de movimentação com a mão de ação no modo duas mãos.',
    commonMistakeEn: 'Confusing the movement hand with the action hand in two-hand mode.',
    available: true,
  },
  {
    id: 'victory_peace',
    pose: 'peace',
    namePt: 'Dois Dedos (Esquiva)',
    nameEn: 'Victory / Peace (Dodge)',
    descriptionPt:
      'Levanta os dedos indicador e médio para realizar uma esquiva com breve invulnerabilidade.',
    descriptionEn: 'Raise index and middle fingers to dash-dodge with brief invulnerability.',
    category: 'dodge',
    isDynamic: false,
    recommendedHand: 'action',
    action: 'dash',
    keyboardAlternative: 'Shift',
    difficulty: 'medium',
    minConfidence: 0.6,
    confirmTimeMs: 80,
    cooldownMs: 900,
    stepsPt: [
      'Estenda apenas o indicador e o dedo médio em V.',
      'Mantenha anelar e mindinho dobrados.',
      'Use ao ver o anel vermelho de antecipação do inimigo.',
    ],
    stepsEn: [
      'Extend only index and middle fingers in a V shape.',
      'Keep ring and pinky fingers curled.',
      'Trigger when an enemy displays a red telegraph ring.',
    ],
    commonMistakePt: 'Deixar o polegar ou anelar estendido, parecendo palma aberta.',
    commonMistakeEn: 'Leaving the ring finger extended, resembling an open palm.',
    available: true,
  },
  {
    id: 'pinch',
    pose: 'pinch',
    namePt: 'Pinça (Polegar + Indicador)',
    nameEn: 'Pinch (Thumb + Index)',
    descriptionPt:
      'Une as pontas do polegar e do indicador para interagir com NPCs ou coletar itens.',
    descriptionEn: 'Touch thumb and index tips together to interact with NPCs or collect items.',
    category: 'interaction',
    isDynamic: false,
    recommendedHand: 'action',
    action: 'interact',
    keyboardAlternative: 'E',
    difficulty: 'easy',
    minConfidence: 0.6,
    confirmTimeMs: 80,
    cooldownMs: 350,
    stepsPt: [
      'Aproxime um item ou NPC.',
      'Toque a ponta do polegar na ponta do indicador.',
      'Afaste os dedos após coletar.',
    ],
    stepsEn: [
      'Approach an item or NPC.',
      'Touch your thumb tip to your index fingertip.',
      'Release fingers after collecting.',
    ],
    commonMistakePt: 'Manter os dedos unidos por trás da mão fora da visão da webcam.',
    commonMistakeEn: 'Pinching behind the palm out of camera sight.',
    available: true,
  },
  {
    id: 'pointing_up',
    pose: 'pointing_up',
    namePt: 'Apontamento (Selecionar Alvo)',
    nameEn: 'Pointing Up (Target Next)',
    descriptionPt: 'Estende apenas o dedo indicador para alternar o alvo Pokémon selecionado.',
    descriptionEn: 'Extend only your index finger to cycle the targeted wild Pokémon.',
    category: 'targeting',
    isDynamic: false,
    recommendedHand: 'action',
    action: 'targetNext',
    keyboardAlternative: 'Tab',
    difficulty: 'medium',
    minConfidence: 0.6,
    confirmTimeMs: 80,
    cooldownMs: 320,
    stepsPt: [
      'Levante apenas o dedo indicador.',
      'Mantenha os demais dedos dobrados.',
      'O anel dourado alternará para o próximo inimigo próximo.',
    ],
    stepsEn: [
      'Raise only your index finger.',
      'Keep all other fingers curled.',
      'The golden ring cycles to the next nearby enemy.',
    ],
    commonMistakePt: 'Levantar também o dedo médio, acionando a esquiva.',
    commonMistakeEn: 'Raising the middle finger too, triggering dodge.',
    available: true,
  },
  {
    id: 'thumbs_up',
    pose: 'thumbs_up',
    namePt: 'Polegar para Cima',
    nameEn: 'Thumb Up',
    descriptionPt: 'Confirma diálogos e seleções nos menus.',
    descriptionEn: 'Confirms dialogs and menu selections.',
    category: 'menus',
    isDynamic: false,
    recommendedHand: 'either',
    action: 'interact',
    keyboardAlternative: 'Enter',
    difficulty: 'easy',
    minConfidence: 0.6,
    confirmTimeMs: 100,
    cooldownMs: 400,
    stepsPt: ['Feche os dedos e aponte o polegar para cima.'],
    stepsEn: ['Curl your fingers and point your thumb upward.'],
    commonMistakePt: 'Inclinar o polegar lateralmente.',
    commonMistakeEn: 'Tilting the thumb sideways.',
    available: true,
  },
  {
    id: 'thumbs_down',
    pose: 'thumbs_down',
    namePt: 'Polegar para Baixo',
    nameEn: 'Thumb Down',
    descriptionPt: 'Cancela ou abre/fecha o menu de pausa.',
    descriptionEn: 'Cancels or toggles the pause menu.',
    category: 'menus',
    isDynamic: false,
    recommendedHand: 'either',
    action: 'menu',
    keyboardAlternative: 'Escape',
    difficulty: 'medium',
    minConfidence: 0.6,
    confirmTimeMs: 100,
    cooldownMs: 450,
    stepsPt: ['Feche os dedos e aponte o polegar para baixo.'],
    stepsEn: ['Curl your fingers and point your thumb downward.'],
    commonMistakePt: 'Abaixar toda a mão para fora do enquadramento.',
    commonMistakeEn: 'Lowering the whole hand out of frame.',
    available: true,
  },
  {
    id: 'circle_motion',
    dynamic: 'circle_cw',
    namePt: 'Movimento Circular (Preparar Especial)',
    nameEn: 'Circular Motion (Charge Special)',
    descriptionPt: 'Descreve um círculo contínuo para preparar uma habilidade especial carregada.',
    descriptionEn: 'Trace a smooth circle to charge a special ability.',
    category: 'specials',
    isDynamic: true,
    recommendedHand: 'action',
    action: 'charge_special',
    keyboardAlternative: 'Q (segurar)',
    difficulty: 'advanced',
    minConfidence: 0.55,
    confirmTimeMs: 280,
    cooldownMs: 1000,
    stepsPt: ['Desenhe um círculo suave com a palma dentro da área visível.'],
    stepsEn: ['Draw a smooth circle with your palm inside the visible frame.'],
    commonMistakePt: 'Fazer círculos muito pequenos dentro da zona morta.',
    commonMistakeEn: 'Making tiny circles inside the dead zone.',
    available: true,
  },
  {
    id: 'forward_push',
    dynamic: 'swipe_right',
    namePt: 'Lançamento Frontal / Swipe Lateral',
    nameEn: 'Forward Push / Lateral Swipe',
    descriptionPt:
      'Movimento rápido para liberar a habilidade carregada. Em webcams monoculares, recomenda-se usar swipe lateral como alternativa confiável.',
    descriptionEn:
      'Quick push to release a charged move. On monocular webcams, lateral swipe is recommended as a reliable alternative.',
    category: 'specials',
    isDynamic: true,
    recommendedHand: 'action',
    action: 'release_special',
    keyboardAlternative: 'Q / Space',
    difficulty: 'advanced',
    minConfidence: 0.55,
    confirmTimeMs: 150,
    cooldownMs: 800,
    stepsPt: ['Execute um swipe lateral rápido na janela de 320ms após preparar.'],
    stepsEn: ['Perform a crisp lateral swipe within 320ms after charging.'],
    commonMistakePt: 'Empurrar apenas no eixo Z (profundidade), pouco confiável em webcam única.',
    commonMistakeEn:
      'Pushing purely along the Z depth axis, which is unreliable on a single webcam.',
    available: true,
    limitationNotePt:
      'Webcam monocular tem baixa precisão no eixo Z; swipe lateral é usado como gatilho confiável.',
    limitationNoteEn:
      'Monocular webcams have low Z-axis precision; lateral swipe is used as the reliable trigger.',
  },
];

export function findGestureById(id: string): GestureRegistryEntry | undefined {
  return GESTURE_REGISTRY.find((g) => g.id === id);
}

export function filterGestures(
  query: string,
  category: GestureCategory | 'all',
  hand: 'all' | 'movement' | 'action' | 'either',
): GestureRegistryEntry[] {
  const q = query.trim().toLowerCase();
  return GESTURE_REGISTRY.filter((g) => {
    const matchesCat = category === 'all' || g.category === category;
    const matchesHand = hand === 'all' || g.recommendedHand === hand;
    const matchesQuery =
      q.length === 0 ||
      g.namePt.toLowerCase().includes(q) ||
      g.nameEn.toLowerCase().includes(q) ||
      g.descriptionPt.toLowerCase().includes(q) ||
      g.keyboardAlternative.toLowerCase().includes(q) ||
      g.action.toLowerCase().includes(q);
    return matchesCat && matchesHand && matchesQuery;
  });
}

export function detectBindingConflicts(
  entries: readonly GestureRegistryEntry[],
): { action: string; gestureIds: string[] }[] {
  const byKey = new Map<string, string[]>();
  for (const e of entries) {
    if (!e.available) continue;
    const key = `${e.recommendedHand}:${e.action}`;
    const list = byKey.get(key) ?? [];
    list.push(e.id);
    byKey.set(key, list);
  }
  const conflicts: { action: string; gestureIds: string[] }[] = [];
  for (const [action, gestureIds] of byKey.entries()) {
    if (gestureIds.length > 1) {
      conflicts.push({ action, gestureIds });
    }
  }
  return conflicts;
}
