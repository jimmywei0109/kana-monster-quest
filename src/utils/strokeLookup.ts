import { getHangulStrokePaths } from '../data/hangulStrokeData';
import { STROKE_DATA } from '../data/strokeData';

/**
 * Unified stroke-order lookup for BOTH Japanese (KanjiVG 501 chars)
 * and Korean (40 standalone Hangul Jamo + all 11,172 composed Hangul syllable blocks).
 */
export function getStrokePaths(char: string): string[] {
  if (STROKE_DATA[char]) return STROKE_DATA[char];
  const hangul = getHangulStrokePaths(char);
  if (hangul && hangul.length > 0) return hangul;
  return [];
}
