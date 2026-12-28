import { ISLANDS } from './curriculum';
import { HIRAGANA_LIST, KATAKANA_LIST } from './kanaChart';
import type { IslandId } from '../types/game';

export interface VocabEntry {
  word: string;
  reading: string;
  meaning: string;
  level: IslandId;
  sourceLabel: string;
}

const SKIP_PARTICLES = new Set([
  'は',
  'が',
  'を',
  'に',
  'へ',
  'で',
  'と',
  'の',
  'も',
  'や',
  '。',
  '、',
  '！',
  '？',
]);

function cleanWord(raw: string): string {
  return raw.replace(/[、。！？「」\s]+$/g, '').trim();
}

function buildAllVocab(): VocabEntry[] {
  const map = new Map<string, VocabEntry>();

  const addEntry = (entry: VocabEntry) => {
    const w = cleanWord(entry.word);
    if (!w || SKIP_PARTICLES.has(w)) return;
    if (!/[\u3040-\u30ff\u4e00-\u9fff]/.test(w)) return;
    if (!entry.meaning.trim()) return;

    const existing = map.get(w);
    if (!existing) {
      map.set(w, { ...entry, word: w });
    } else if (!existing.reading && entry.reading) {
      map.set(w, { ...existing, reading: entry.reading });
    }
  };

  // 1. All 46 Hiragana * 3 examples + 46 Katakana * 3 examples
  for (const k of HIRAGANA_LIST) {
    for (const ex of k.examples) {
      addEntry({
        word: ex.word,
        reading: ex.reading,
        meaning: ex.meaning,
        level: 'kana',
        sourceLabel: `平假名「${k.char}」`,
      });
    }
  }
  for (const k of KATAKANA_LIST) {
    for (const ex of k.examples) {
      addEntry({
        word: ex.word,
        reading: ex.reading,
        meaning: ex.meaning,
        level: 'kana',
        sourceLabel: `片假名「${k.char}」`,
      });
    }
  }

  // 2. All 105 curriculum stages (write examples + dialogue/reading gloss tokens)
  for (const island of ISLANDS) {
    for (const stage of island.stages) {
      if (stage.introDialogue) {
        for (const tok of stage.introDialogue.tokens) {
          if (tok.meaning) {
            addEntry({
              word: tok.text,
              reading: tok.reading ?? '',
              meaning: tok.meaning,
              level: island.id,
              sourceLabel: `${island.code === '0' ? '五十音' : island.code} 對話`,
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
            sourceLabel: `${island.code === '0' ? '五十音' : island.code} 漢字「${ch.char}」`,
          });
        } else if (ch.mode === 'read' || ch.mode === 'dialogue') {
          for (const tok of ch.promptTokens) {
            if (tok.meaning) {
              addEntry({
                word: tok.text,
                reading: tok.reading ?? '',
                meaning: tok.meaning,
                level: island.id,
                sourceLabel: `${island.code === '0' ? '五十音' : island.code} 閱讀`,
              });
            }
          }
        }
      }
    }
  }

  return Array.from(map.values());
}

export const ALL_VOCAB: VocabEntry[] = buildAllVocab();

export const LEVEL_LABELS: Record<IslandId, string> = {
  kana: '五十音',
  n5: 'N5',
  n4: 'N4',
  n3: 'N3',
  n2: 'N2',
  n1: 'N1',
};
