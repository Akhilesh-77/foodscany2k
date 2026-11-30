export type LabWindowId =
  | 'quiz'
  | 'cards'
  | 'mystery'
  | 'decoder'
  | 'streaks'
  | 'gallery';

export interface WindowInstanceState {
  id: LabWindowId;
  isOpen: boolean;
  isMinimized: boolean;
  zIndex: number;
  offsetX: number;
  offsetY: number;
}

export interface QuizQuestion {
  id: string;
  pack: 'ingredients' | 'labels' | 'showdown';
  prompt: string;
  relatedProductId?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface KnowledgeCard {
  id: string;
  category: string;
  title: string;
  fact: string;
  tip: string;
  accent: 'lavender' | 'pink' | 'ice' | 'silver';
  sampleProductId: string;
  statHighlight: string;
}

export type DecoderFieldId =
  | 'serving'
  | 'calories'
  | 'fat'
  | 'sugar'
  | 'protein'
  | 'fibre'
  | 'salt'
  | 'allergen';

export interface DecoderMission {
  id: string;
  productId: string;
  title: string;
  tasks: Array<{
    field: DecoderFieldId;
    prompt: string;
    feedback: string;
  }>;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  stickerTheme: 'lavender' | 'pink' | 'ice' | 'chrome';
  iconKind: 'scan' | 'quiz' | 'cards' | 'mystery' | 'decoder' | 'gallery' | 'streak' | 'master';
}

export interface SnackCollection {
  id: string;
  name: string;
  description: string;
  theme: 'pink' | 'ice' | 'lavender' | 'silver';
  productIds: string[];
}

export interface VisualChime {
  id: string;
  label: string;
  detail?: string;
  tone: 'purple' | 'pink' | 'ice' | 'gold';
}
