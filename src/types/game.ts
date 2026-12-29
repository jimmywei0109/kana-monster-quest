export type LearningLang = 'ja' | 'ko';

export type IslandId = 'kana' | 'n5' | 'n4' | 'n3' | 'n2' | 'n1';

export type SpeechSpeed = 'normal' | 'slow';

export type ChallengeMode = 'write' | 'read' | 'dialogue' | 'speaking';

export interface GlossToken {
  text: string;
  reading?: string;
  meaning?: string;
  pos?: string;
}

export interface WriteChallenge {
  id: string;
  mode: 'write';
  islandId: IslandId;
  char: string;
  reading: string;
  meaning: string;
  hint: string;
  example?: {
    word: string;
    reading: string;
    meaning: string;
  };
}

export interface ReadChallenge {
  id: string;
  mode: 'read' | 'dialogue';
  islandId: IslandId;
  speakerMonsterId?: string;
  promptTokens: GlossToken[];
  questionZh: string;
  options: { text: string; sub?: string }[];
  correctIndex: number;
  explanation: string;
}

/**
 * Future-ready Speaking Challenge schema.
 * V1 focuses purely on visual Reading & Writing; this schema reserves
 * clean hooks for Android SpeechRecognizer / Whisper / Gemini Live upgrades.
 */
export interface SpeakingChallenge {
  id: string;
  mode: 'speaking';
  islandId: IslandId;
  targetJapanese: string;
  targetReading: string;
  meaning: string;
  minScore: number;
}

export type Challenge = WriteChallenge | ReadChallenge | SpeakingChallenge;

export interface StageDef {
  id: string;
  islandId: IslandId;
  order: number;
  title: string;
  subtitle: string;
  enemyMonsterId: string;
  enemyName: string;
  rewardSnacks: number;
  rewardXp: number;
  introDialogue?: {
    speakerMonsterId: string;
    tokens: GlossToken[];
    zhHint: string;
  };
  challenges: Challenge[];
}

export interface IslandDef {
  id: IslandId;
  code: string;
  name: string;
  jpName: string;
  subtitle: string;
  themeColor: string;
  accentColor: string;
  bgGradient: string;
  partnerMonsterId: string;
  placementPassScore: number;
  stages: StageDef[];
}

export type HelperSkillType = 'stroke_hint' | 'heal' | 'shield' | 'peek_gloss';

export interface MonsterDef {
  id: string;
  name: string;
  jpName: string;
  islandId: IslandId;
  sprite: string;
  themeColor: string;
  personality: string;
  evolutions: [
    { stageName: string; minLevel: number; badge: string },
    { stageName: string; minLevel: number; badge: string },
    { stageName: string; minLevel: number; badge: string }
  ];
  helperSkill: {
    name: string;
    desc: string;
    type: HelperSkillType;
    maxUses: number;
  };
}

export interface MonsterState {
  unlocked: boolean;
  level: number;
  xp: number;
  affection: number;
}

export interface SrsRecord {
  id: string; // challenge.id
  islandId: IslandId;
  stageId: string;
  mode: ChallengeMode;
  label: string;
  meaning: string;
  wrongCount: number;
  streak: number;
  nextReviewAt: number;
  lastReviewedAt: number;
}

export interface StageClearRecord {
  stars: number;
  bestAccuracy: number;
  clearedAt: number;
}

export interface StarredVocabItem {
  word: string;
  reading: string;
  meaning: string;
  level: IslandId;
  note?: string;
  starredAt: number;
}

export interface LangProgressSlice {
  unlockedIslands: IslandId[];
  clearedStages: Record<string, StageClearRecord>;
  activeMonsterId: string;
  monsters: Record<string, MonsterState>;
  snacks: number;
  showFurigana: boolean;
  masteredKana: Record<string, boolean>;
  starredVocab: Record<string, StarredVocabItem>;
  srs: Record<string, SrsRecord>;
  totalWrites: number;
  totalReads: number;
}

export interface SaveData {
  version: number;
  playerName: string;
  unlockedIslands: IslandId[];
  clearedStages: Record<string, StageClearRecord>;
  activeMonsterId: string;
  monsters: Record<string, MonsterState>;
  snacks: number;
  showFurigana: boolean;
  autoSpeak: boolean;
  speechSpeed: SpeechSpeed;
  masteredKana: Record<string, boolean>;
  starredVocab: Record<string, StarredVocabItem>;
  srs: Record<string, SrsRecord>;
  totalWrites: number;
  totalReads: number;
  streakDays: number;
  lastPlayedDate: string;
  updatedAt: number;
  /** Korean adventure progress (stored alongside Japanese in the same account) */
  ko?: LangProgressSlice;
}
