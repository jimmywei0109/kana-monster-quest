/**
 * Official Korean Hangul Stroke-Order Engine (0..109 viewBox compatible with HandwritingPad)
 * Supports all 40 standalone Jamo AND dynamically composes all 11,172 Hangul syllable blocks
 * (U+AC00..U+D7A3) in authentic Korean stroke order (Initial -> Medial -> Final/Batchim).
 */

type Seg = [number, number][]; // polyline/curve control points in 0..100 local space

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

// Helper: transform a local 0..100 SVG path (containing M, L, C commands) into target box
function transformPath(d: string, box: Box): string {
  const tokens = d.match(/[MLC]|-?\d+(?:\.\d+)?/g);
  if (!tokens) return d;
  const out: string[] = [];
  let i = 0;
  while (i < tokens.length) {
    const cmd = tokens[i];
    if (cmd === 'M' || cmd === 'L') {
      const x = parseFloat(tokens[i + 1]);
      const y = parseFloat(tokens[i + 2]);
      out.push(
        `${cmd} ${(box.x + (x / 100) * box.w).toFixed(1)} ${(
          box.y +
          (y / 100) * box.h
        ).toFixed(1)}`
      );
      i += 3;
    } else if (cmd === 'C') {
      const coords: string[] = [];
      for (let k = 0; k < 3; k++) {
        const x = parseFloat(tokens[i + 1 + k * 2]);
        const y = parseFloat(tokens[i + 2 + k * 2]);
        coords.push(
          `${(box.x + (x / 100) * box.w).toFixed(1)} ${(
            box.y +
            (y / 100) * box.h
          ).toFixed(1)}`
        );
      }
      out.push(`C ${coords.join(' ')}`);
      i += 7;
    } else {
      i += 1;
    }
  }
  return out.join(' ');
}

function makeTwin(paths: string[]): string[] {
  const left = paths.map((p) => transformPath(p, { x: 4, y: 6, w: 45, h: 88 }));
  const right = paths.map((p) => transformPath(p, { x: 51, y: 6, w: 45, h: 88 }));
  return [...left, ...right];
}

// Base 0..100 stroke definitions for 14 basic consonants
const BASE_CONSONANTS: Record<string, string[]> = {
  ㄱ: ['M 18 20 L 84 20 L 78 86'],
  ㄴ: ['M 20 16 L 20 84 L 84 84'],
  ㄷ: ['M 20 18 L 82 18', 'M 20 18 L 20 84 L 84 84'],
  ㄹ: [
    'M 20 16 L 82 16 L 82 48',
    'M 20 48 L 82 48',
    'M 20 48 L 20 84 L 84 84',
  ],
  ㅁ: [
    'M 20 18 L 20 84',
    'M 20 18 L 82 18 L 82 84',
    'M 20 84 L 82 84',
  ],
  ㅂ: [
    'M 22 14 L 22 86',
    'M 78 14 L 78 86',
    'M 22 50 L 78 50',
    'M 22 84 L 78 84',
  ],
  ㅅ: [
    'M 52 16 C 48 48 34 72 16 86',
    'M 48 46 C 60 62 72 76 86 86',
  ],
  ㅇ: [
    'M 50 16 C 24 16 16 36 16 52 C 16 74 30 86 50 86 C 72 86 84 72 84 52 C 84 30 72 16 50 16',
  ],
  ㅈ: [
    'M 18 22 L 84 22 C 64 46 40 70 16 86',
    'M 50 48 C 62 62 74 74 86 86',
  ],
  ㅊ: [
    'M 40 12 L 62 12',
    'M 18 28 L 84 28 C 64 52 40 72 16 86',
    'M 50 52 C 62 64 74 76 86 86',
  ],
  ㅋ: ['M 18 18 L 84 18 L 78 86', 'M 22 52 L 80 52'],
  ㅌ: ['M 20 18 L 82 18', 'M 20 50 L 78 50', 'M 20 18 L 20 84 L 84 84'],
  ㅍ: [
    'M 18 20 L 82 20',
    'M 36 20 L 36 82',
    'M 66 20 L 66 82',
    'M 16 82 L 84 82',
  ],
  ㅎ: [
    'M 40 10 L 60 10',
    'M 16 26 L 84 26',
    'M 50 40 C 30 40 22 54 22 65 C 22 80 34 88 50 88 C 68 88 78 78 78 65 C 78 50 68 40 50 40',
  ],
};

// Base 0..100 stroke definitions for 21 vowels (10 basic + 11 compound)
const BASE_VOWELS: Record<string, string[]> = {
  ㅏ: ['M 42 10 L 42 90', 'M 42 50 L 80 50'],
  ㅑ: ['M 42 10 L 42 90', 'M 42 36 L 80 36', 'M 42 62 L 80 62'],
  ㅓ: ['M 20 50 L 60 50', 'M 60 10 L 60 90'],
  ㅕ: ['M 20 36 L 60 36', 'M 20 62 L 60 62', 'M 60 10 L 60 90'],
  ㅗ: ['M 50 18 L 50 68', 'M 10 68 L 90 68'],
  ㅛ: ['M 34 18 L 34 68', 'M 66 18 L 66 68', 'M 10 68 L 90 68'],
  ㅜ: ['M 10 32 L 90 32', 'M 50 32 L 50 86'],
  ㅠ: ['M 10 32 L 90 32', 'M 34 32 L 34 86', 'M 66 32 L 66 86'],
  ㅡ: ['M 10 50 L 90 50'],
  ㅣ: ['M 50 10 L 50 90'],

  ㅐ: ['M 32 10 L 32 90', 'M 32 50 L 66 50', 'M 68 10 L 68 90'],
  ㅒ: ['M 30 10 L 30 90', 'M 30 36 L 66 36', 'M 30 62 L 66 62', 'M 68 10 L 68 90'],
  ㅔ: ['M 14 50 L 48 50', 'M 48 10 L 48 90', 'M 74 10 L 74 90'],
  ㅖ: [
    'M 14 36 L 48 36',
    'M 14 62 L 48 62',
    'M 48 10 L 48 90',
    'M 74 10 L 74 90',
  ],

  // Compound horizontal + vertical vowels (designed to wrap around an initial consonant at top-left)
  ㅘ: ['M 34 52 L 34 78', 'M 8 78 L 64 78', 'M 74 10 L 74 90', 'M 74 48 L 94 48'],
  ㅙ: [
    'M 30 52 L 30 78',
    'M 6 78 L 58 78',
    'M 68 10 L 68 90',
    'M 68 48 L 86 48',
    'M 88 10 L 88 90',
  ],
  ㅚ: ['M 38 52 L 38 78', 'M 10 78 L 68 78', 'M 78 10 L 78 90'],
  ㅝ: ['M 8 62 L 64 62', 'M 36 62 L 36 88', 'M 54 48 L 76 48', 'M 76 10 L 76 90'],
  ㅞ: [
    'M 6 62 L 58 62',
    'M 32 62 L 32 88',
    'M 48 48 L 68 48',
    'M 68 10 L 68 90',
    'M 86 10 L 86 90',
  ],
  ㅟ: ['M 10 62 L 66 62', 'M 38 62 L 38 88', 'M 78 10 L 78 90'],
  ㅢ: ['M 10 74 L 68 74', 'M 78 10 L 78 90'],
};

const DOUBLE_CONSONANTS: Record<string, string[]> = {
  ㄲ: makeTwin(BASE_CONSONANTS['ㄱ']),
  ㄸ: makeTwin(BASE_CONSONANTS['ㄷ']),
  ㅃ: makeTwin(BASE_CONSONANTS['ㅂ']),
  ㅆ: makeTwin(BASE_CONSONANTS['ㅅ']),
  ㅉ: makeTwin(BASE_CONSONANTS['ㅈ']),
};

// Complex final consonant clusters (겹받침)
function makeCluster(a: string, b: string): string[] {
  const left = (BASE_CONSONANTS[a] ?? []).map((p) =>
    transformPath(p, { x: 4, y: 6, w: 44, h: 88 })
  );
  const right = (BASE_CONSONANTS[b] ?? []).map((p) =>
    transformPath(p, { x: 52, y: 6, w: 44, h: 88 })
  );
  return [...left, ...right];
}

const ALL_CONSONANTS: Record<string, string[]> = {
  ...BASE_CONSONANTS,
  ...DOUBLE_CONSONANTS,
  ㄳ: makeCluster('ㄱ', 'ㅅ'),
  ㄵ: makeCluster('ㄴ', 'ㅈ'),
  ㄶ: makeCluster('ㄴ', 'ㅎ'),
  ㄺ: makeCluster('ㄹ', 'ㄱ'),
  ㄻ: makeCluster('ㄹ', 'ㅁ'),
  ㄼ: makeCluster('ㄹ', 'ㅂ'),
  ㄽ: makeCluster('ㄹ', 'ㅅ'),
  ㄾ: makeCluster('ㄹ', 'ㅌ'),
  ㄿ: makeCluster('ㄹ', 'ㅍ'),
  ㅀ: makeCluster('ㄹ', 'ㅎ'),
  ㅄ: makeCluster('ㅂ', 'ㅅ'),
};

const INITIAL_LIST = [
  'ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ',
  'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ',
];

const MEDIAL_LIST = [
  'ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅘ', 'ㅙ',
  'ㅚ', 'ㅛ', 'ㅜ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅠ', 'ㅡ', 'ㅢ', 'ㅣ',
];

const FINAL_LIST = [
  '', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ',
  'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ',
];

const VERTICAL_VOWELS = new Set(['ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅣ']);
const HORIZONTAL_VOWELS = new Set(['ㅗ', 'ㅛ', 'ㅜ', 'ㅠ', 'ㅡ']);

const STANDALONE_BOX: Box = { x: 10, y: 10, w: 89, h: 89 };

export function getHangulStrokePaths(ch: string): string[] | null {
  if (!ch || ch.length !== 1) return null;

  // 1. Standalone consonant or vowel (Compatibility Jamo U+3131..U+3163)
  if (ALL_CONSONANTS[ch]) {
    return ALL_CONSONANTS[ch].map((p) => transformPath(p, STANDALONE_BOX));
  }
  if (BASE_VOWELS[ch]) {
    return BASE_VOWELS[ch].map((p) => transformPath(p, STANDALONE_BOX));
  }

  // 2. Composed Hangul Syllable Block (U+AC00..U+D7A3)
  const code = ch.charCodeAt(0);
  if (code < 0xac00 || code > 0xd7a3) return null;

  const sIndex = code - 0xac00;
  const lIdx = Math.floor(sIndex / (21 * 28));
  const vIdx = Math.floor((sIndex % (21 * 28)) / 28);
  const tIdx = sIndex % 28;

  const lChar = INITIAL_LIST[lIdx];
  const vChar = MEDIAL_LIST[vIdx];
  const tChar = FINAL_LIST[tIdx];

  const lPaths = ALL_CONSONANTS[lChar] ?? [];
  const vPaths = BASE_VOWELS[vChar] ?? [];
  const tPaths = tChar ? ALL_CONSONANTS[tChar] ?? [] : [];
  const hasFinal = tPaths.length > 0;

  let lBox: Box;
  let vBox: Box;
  let tBox: Box | null = null;

  if (VERTICAL_VOWELS.has(vChar)) {
    if (!hasFinal) {
      lBox = { x: 10, y: 18, w: 46, h: 68 };
      vBox = { x: 56, y: 10, w: 42, h: 88 };
    } else {
      lBox = { x: 12, y: 10, w: 44, h: 46 };
      vBox = { x: 56, y: 8, w: 40, h: 52 };
      tBox = { x: 22, y: 60, w: 64, h: 40 };
    }
  } else if (HORIZONTAL_VOWELS.has(vChar)) {
    if (!hasFinal) {
      lBox = { x: 22, y: 10, w: 64, h: 44 };
      vBox = { x: 10, y: 56, w: 88, h: 40 };
    } else {
      lBox = { x: 26, y: 6, w: 56, h: 34 };
      vBox = { x: 12, y: 40, w: 84, h: 24 };
      tBox = { x: 24, y: 64, w: 60, h: 38 };
    }
  } else {
    // Compound horizontal + vertical vowel (ㅘ, ㅙ, ㅚ, ㅝ, ㅞ, ㅟ, ㅢ)
    if (!hasFinal) {
      lBox = { x: 14, y: 12, w: 42, h: 38 };
      vBox = { x: 10, y: 10, w: 88, h: 86 };
    } else {
      lBox = { x: 16, y: 8, w: 38, h: 30 };
      vBox = { x: 12, y: 8, w: 84, h: 54 };
      tBox = { x: 24, y: 64, w: 60, h: 38 };
    }
  }

  const out: string[] = [
    ...lPaths.map((p) => transformPath(p, lBox)),
    ...vPaths.map((p) => transformPath(p, vBox)),
  ];
  if (tBox && hasFinal) {
    out.push(...tPaths.map((p) => transformPath(p, tBox!)));
  }
  return out;
}

// Keep unused type export clean
export type { Seg };
