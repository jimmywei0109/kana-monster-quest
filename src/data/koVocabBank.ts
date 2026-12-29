import { KO_ISLANDS } from './koCurriculum';
import { HANGUL_LIST } from './hangulChart';
import type { IslandId } from '../types/game';
import type { VocabEntry } from './vocabBank';

const SKIP_KO_PARTICLES = new Set([
  '은',
  '는',
  '이',
  '가',
  '을',
  '를',
  '에',
  '에서',
  '와',
  '과',
  '도',
  '의',
  '!',
  '?',
  '.',
  ',',
]);

function cleanKoWord(raw: string): string {
  return raw.replace(/[.!?,「」\s]+$/g, '').trim();
}

function buildAllKoVocab(): VocabEntry[] {
  const map = new Map<string, VocabEntry>();

  const addEntry = (entry: VocabEntry) => {
    const w = cleanKoWord(entry.word);
    if (!w || SKIP_KO_PARTICLES.has(w)) return;
    if (!/[\uac00-\ud7a3\u3131-\u3163]/.test(w)) return;
    if (!entry.meaning.trim()) return;

    const existing = map.get(w);
    if (!existing) {
      map.set(w, { ...entry, word: w });
    } else if (!existing.reading && entry.reading) {
      map.set(w, { ...existing, reading: entry.reading });
    }
  };

  // 1. All 40 Hangul letters × 3 examples
  for (const h of HANGUL_LIST) {
    for (const ex of h.examples) {
      addEntry({
        word: ex.word,
        reading: ex.reading,
        meaning: ex.meaning,
        level: 'kana',
        sourceLabel: `韓文字母「${h.char}」`,
      });
    }
  }

  // 2. All 105 Korean stages
  for (const island of KO_ISLANDS) {
    for (const stage of island.stages) {
      if (stage.introDialogue) {
        for (const tok of stage.introDialogue.tokens) {
          if (tok.meaning) {
            addEntry({
              word: tok.text,
              reading: tok.reading ?? '',
              meaning: tok.meaning,
              level: island.id,
              sourceLabel: `${island.code} 對話`,
            });
          }
        }
      }
      for (const ch of stage.challenges) {
        if (ch.mode === 'write' && ch.example) {
          addEntry({
            word: ch.example.word,
            reading: ch.example.reading,
            meaning: ch.example.meaning,
            level: island.id,
            sourceLabel: `${island.code} 必學字「${ch.char}」`,
          });
        } else if (ch.mode === 'read' || ch.mode === 'dialogue') {
          for (const tok of ch.promptTokens) {
            if (tok.meaning) {
              addEntry({
                word: tok.text,
                reading: tok.reading ?? '',
                meaning: tok.meaning,
                level: island.id,
                sourceLabel: `${island.code} 閱讀`,
              });
            }
          }
        }
      }
    }
  }

  return Array.from(map.values());
}

export const ALL_KO_VOCAB: VocabEntry[] = buildAllKoVocab();

export const KO_LEVEL_LABELS: Record<IslandId, string> = {
  kana: '한글',
  n5: 'TOPIK 1',
  n4: 'TOPIK 2',
  n3: 'TOPIK 3',
  n2: 'TOPIK 4',
  n1: 'TOPIK 5–6',
};
