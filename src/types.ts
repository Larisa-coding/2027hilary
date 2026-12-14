export const HOUSE_IDS = ['minecraft', 'hockey', 'school', 'memory', 'secret'] as const;

export type HouseId = (typeof HOUSE_IDS)[number];

export type QuizId = 'school';

export const REWARD_IDS = ['diamond', 'puck', 'book', 'snowflake', 'gift'] as const;

export type RewardId = (typeof REWARD_IDS)[number];

export const HOTSPOT_IDS = [
  'sofa',
  'table',
  'tv',
  'tree',
  'bookshelf',
  'armchair',
  'window',
  'sill',
  'plants',
  'wardrobe',
  'shelves',
  'lamp',
] as const;

export type HotspotId = (typeof HOTSPOT_IDS)[number];

export type AnswerOption = {
  id: string;
  text: string;
};

export type Question = {
  id: string;
  prompt: string;
  options: AnswerOption[];
  correctId: string;
  wrongHint: string;
  correctNote: string;
};

export type QuizConfig = {
  id: QuizId;
  kicker: string;
  title: string;
  subtitle: string;
  centerLine?: string;
  resultTitle: string;
  resultText: string;
  returnLabel: string;
  rewardId: RewardId;
  questions: Question[];
};

export type RewardConfig = {
  id: RewardId;
  houseId: HouseId;
  shortName: string;
  name: string;
};

export type Clue = {
  hotspot: HotspotId;
  text: string;
};

export type ProgressState = {
  started: boolean;
  completed: Record<HouseId, boolean>;
};

export type SfxName = 'bells' | 'chest' | 'correct' | 'reward' | 'gift';
