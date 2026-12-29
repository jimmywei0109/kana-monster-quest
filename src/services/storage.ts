import { KO_MONSTERS } from '../data/koMonsters';
import { MONSTERS } from '../data/monsters';
import type {
  Challenge,
  IslandId,
  LangProgressSlice,
  LearningLang,
  SaveData,
  SrsRecord,
} from '../types/game';

const STORAGE_KEY = 'kana_monster_quest_save_v1';

// Spaced repetition intervals in milliseconds: 10m, 4h, 1d, 3d, 7d, 14d
const SRS_INTERVALS_MS = [
  10 * 60 * 1000,
  4 * 60 * 60 * 1000,
  24 * 60 * 60 * 1000,
  3 * 24 * 60 * 60 * 1000,
  7 * 24 * 60 * 60 * 1000,
  14 * 24 * 60 * 60 * 1000,
];

function todayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function createInitialKoSlice(): LangProgressSlice {
  const monsters: LangProgressSlice['monsters'] = {};
  for (const m of KO_MONSTERS) {
    monsters[m.id] = {
      unlocked: m.id === 'tteokmon',
      level: 1,
      xp: 0,
      affection: m.id === 'tteokmon' ? 20 : 0,
    };
  }
  return {
    unlockedIslands: ['kana'],
    clearedStages: {},
    activeMonsterId: 'tteokmon',
    monsters,
    snacks: 5,
    showFurigana: true,
    masteredKana: {},
    starredVocab: {},
    srs: {},
    totalWrites: 0,
    totalReads: 0,
  };
}

export function hydrateKoSlice(raw?: Partial<LangProgressSlice>): LangProgressSlice {
  const base = createInitialKoSlice();
  if (!raw) return base;
  return {
    ...base,
    ...raw,
    monsters: { ...base.monsters, ...(raw.monsters ?? {}) },
    clearedStages: raw.clearedStages ?? {},
    masteredKana: raw.masteredKana ?? {},
    starredVocab: raw.starredVocab ?? {},
    srs: raw.srs ?? {},
    unlockedIslands:
      Array.isArray(raw.unlockedIslands) && raw.unlockedIslands.length > 0
        ? raw.unlockedIslands
        : ['kana'],
    activeMonsterId: raw.activeMonsterId || 'tteokmon',
  };
}

export function createInitialSave(): SaveData {
  const monsters: SaveData['monsters'] = {};
  for (const m of MONSTERS) {
    monsters[m.id] = {
      unlocked: m.id === 'mochikana',
      level: 1,
      xp: 0,
      affection: m.id === 'mochikana' ? 20 : 0,
    };
  }
  return {
    version: 2,
    playerName: '冒險者',
    unlockedIslands: ['kana'],
    clearedStages: {},
    activeMonsterId: 'mochikana',
    monsters,
    snacks: 5,
    showFurigana: true,
    autoSpeak: true,
    speechSpeed: 'normal',
    masteredKana: {},
    starredVocab: {},
    srs: {},
    totalWrites: 0,
    totalReads: 0,
    streakDays: 1,
    lastPlayedDate: todayStr(),
    updatedAt: 0,
    ko: createInitialKoSlice(),
  };
}

export function hydrateSave(parsed: Partial<SaveData>): SaveData {
  const base = createInitialSave();
  return {
    ...base,
    ...parsed,
    version: 2,
    monsters: { ...base.monsters, ...(parsed.monsters ?? {}) },
    clearedStages: parsed.clearedStages ?? {},
    masteredKana: parsed.masteredKana ?? {},
    starredVocab: parsed.starredVocab ?? {},
    srs: parsed.srs ?? {},
    unlockedIslands:
      Array.isArray(parsed.unlockedIslands) && parsed.unlockedIslands.length > 0
        ? parsed.unlockedIslands
        : ['kana'],
    ko: hydrateKoSlice(parsed.ko),
  };
}

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialSave();
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const merged = hydrateSave(parsed);
    const today = todayStr();
    if (merged.lastPlayedDate !== today) {
      merged.streakDays = (merged.streakDays || 0) + 1;
      merged.lastPlayedDate = today;
    }
    return merged;
  } catch {
    return createInitialSave();
  }
}

export function persistSave(save: SaveData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  } catch {
    // ignore storage quota failures
  }
}

/**
 * Projects a unified SaveData view for the currently active learning language
 * so all game views can read root progress fields uniformly.
 */
export function projectLangSave(save: SaveData, lang: LearningLang): SaveData {
  if (lang === 'ja') return save;
  const ko = hydrateKoSlice(save.ko);
  return {
    ...save,
    unlockedIslands: ko.unlockedIslands,
    clearedStages: ko.clearedStages,
    activeMonsterId: ko.activeMonsterId,
    monsters: ko.monsters,
    snacks: ko.snacks,
    showFurigana: ko.showFurigana,
    masteredKana: ko.masteredKana,
    starredVocab: ko.starredVocab,
    srs: ko.srs,
    totalWrites: ko.totalWrites,
    totalReads: ko.totalReads,
  };
}

/**
 * Applies a state update produced against a projected language view back onto the root bilingual SaveData.
 */
export function applyLangSaveUpdate(
  save: SaveData,
  lang: LearningLang,
  updater: (langSave: SaveData) => SaveData
): SaveData {
  const projected = projectLangSave(save, lang);
  const nextProjected = updater(projected);
  if (lang === 'ja') {
    return {
      ...nextProjected,
      ko: save.ko ?? createInitialKoSlice(),
    };
  }
  const nextKo: LangProgressSlice = {
    unlockedIslands: nextProjected.unlockedIslands,
    clearedStages: nextProjected.clearedStages,
    activeMonsterId: nextProjected.activeMonsterId,
    monsters: nextProjected.monsters,
    snacks: nextProjected.snacks,
    showFurigana: nextProjected.showFurigana,
    masteredKana: nextProjected.masteredKana,
    starredVocab: nextProjected.starredVocab,
    srs: nextProjected.srs,
    totalWrites: nextProjected.totalWrites,
    totalReads: nextProjected.totalReads,
  };
  return {
    ...save,
    playerName: nextProjected.playerName,
    autoSpeak: nextProjected.autoSpeak,
    speechSpeed: nextProjected.speechSpeed,
    streakDays: nextProjected.streakDays,
    lastPlayedDate: nextProjected.lastPlayedDate,
    updatedAt: nextProjected.updatedAt,
    ko: nextKo,
  };
}

export function hasMeaningfulProgress(save: SaveData): boolean {
  const ko = save.ko;
  const jaHas =
    Object.keys(save.clearedStages).length > 0 ||
    save.totalWrites > 0 ||
    save.totalReads > 0 ||
    Object.keys(save.masteredKana).length > 0 ||
    save.unlockedIslands.length > 1;
  const koHas = Boolean(
    ko &&
      (Object.keys(ko.clearedStages).length > 0 ||
        ko.totalWrites > 0 ||
        ko.totalReads > 0 ||
        Object.keys(ko.masteredKana).length > 0 ||
        ko.unlockedIslands.length > 1)
  );
  return jaHas || koHas;
}

export function summarizeSave(save: SaveData) {
  const ko = save.ko;
  return {
    clearedCount:
      Object.keys(save.clearedStages).length +
      (ko ? Object.keys(ko.clearedStages).length : 0),
    totalWrites: save.totalWrites + (ko?.totalWrites ?? 0),
    totalReads: save.totalReads + (ko?.totalReads ?? 0),
    unlockedIslands:
      save.unlockedIslands.length + (ko ? ko.unlockedIslands.length : 1),
    updatedAt: save.updatedAt || 0,
  };
}

export function exportSaveCode(save: SaveData): string {
  const json = JSON.stringify(save);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return `KMQ1:${btoa(bin)}`;
}

export function importSaveCode(code: string): SaveData | null {
  try {
    const trimmed = code.trim();
    const payload = trimmed.startsWith('KMQ1:') ? trimmed.slice(5) : trimmed;
    const bin = atob(payload);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as Partial<SaveData>;
    if (!parsed || typeof parsed !== 'object' || !parsed.monsters) return null;
    return hydrateSave(parsed);
  } catch {
    return null;
  }
}

export function recordSrsAttempt(
  save: SaveData,
  stageId: string,
  challenge: Challenge,
  isCorrect: boolean
): SaveData {
  const now = Date.now();
  const prev = save.srs[challenge.id];
  const label =
    challenge.mode === 'write'
      ? challenge.char
      : challenge.mode === 'speaking'
      ? challenge.targetJapanese
      : challenge.promptTokens.map((t) => t.text).join('');
  const meaning =
    challenge.mode === 'write'
      ? challenge.meaning
      : challenge.mode === 'speaking'
      ? challenge.meaning
      : challenge.questionZh;

  let nextRecord: SrsRecord;
  if (isCorrect) {
    if (!prev) {
      nextRecord = {
        id: challenge.id,
        islandId: challenge.islandId,
        stageId,
        mode: challenge.mode,
        label,
        meaning,
        wrongCount: 0,
        streak: 1,
        nextReviewAt: now + SRS_INTERVALS_MS[2],
        lastReviewedAt: now,
      };
    } else {
      const nextStreak = prev.streak + 1;
      const interval =
        SRS_INTERVALS_MS[Math.min(nextStreak, SRS_INTERVALS_MS.length - 1)];
      nextRecord = {
        ...prev,
        streak: nextStreak,
        nextReviewAt: now + interval,
        lastReviewedAt: now,
      };
    }
  } else {
    nextRecord = {
      id: challenge.id,
      islandId: challenge.islandId,
      stageId,
      mode: challenge.mode,
      label,
      meaning,
      wrongCount: (prev?.wrongCount ?? 0) + 1,
      streak: 0,
      nextReviewAt: now,
      lastReviewedAt: now,
    };
  }

  return {
    ...save,
    totalWrites: save.totalWrites + (challenge.mode === 'write' && isCorrect ? 1 : 0),
    totalReads:
      save.totalReads +
      ((challenge.mode === 'read' || challenge.mode === 'dialogue') && isCorrect ? 1 : 0),
    srs: {
      ...save.srs,
      [challenge.id]: nextRecord,
    },
  };
}

export function getDueSrsRecords(save: SaveData): SrsRecord[] {
  const now = Date.now();
  return Object.values(save.srs)
    .filter((r) => r.nextReviewAt <= now || (r.wrongCount > 0 && r.streak === 0))
    .sort((a, b) => b.wrongCount - a.wrongCount || a.nextReviewAt - b.nextReviewAt);
}

export function unlockIslandAndPartner(
  save: SaveData,
  islandId: IslandId,
  partnerMonsterId: string
): SaveData {
  const unlockedIslands = save.unlockedIslands.includes(islandId)
    ? save.unlockedIslands
    : [...save.unlockedIslands, islandId];
  const prevMonster = save.monsters[partnerMonsterId] ?? {
    unlocked: false,
    level: 1,
    xp: 0,
    affection: 0,
  };
  return {
    ...save,
    unlockedIslands,
    monsters: {
      ...save.monsters,
      [partnerMonsterId]: {
        ...prevMonster,
        unlocked: true,
        affection: Math.max(prevMonster.affection, 10),
      },
    },
  };
}

export function xpNeededForNextLevel(level: number): number {
  return 60 + level * 40;
}

export function addMonsterXp(
  save: SaveData,
  monsterId: string,
  xpGain: number,
  affectionGain = 5
): SaveData {
  const cur = save.monsters[monsterId];
  if (!cur) return save;
  let xp = cur.xp + xpGain;
  let level = cur.level;
  while (xp >= xpNeededForNextLevel(level) && level < 15) {
    xp -= xpNeededForNextLevel(level);
    level += 1;
  }
  return {
    ...save,
    monsters: {
      ...save.monsters,
      [monsterId]: {
        ...cur,
        unlocked: true,
        level,
        xp,
        affection: Math.min(100, cur.affection + affectionGain),
      },
    },
  };
}
