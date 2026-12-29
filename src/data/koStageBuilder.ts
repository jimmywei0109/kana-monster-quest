import type { GlossToken, IslandId, StageDef, WriteChallenge } from '../types/game';

export interface KoWriteSpec {
  ch: string;
  rd: string;
  zh: string;
  hint: string;
  ex: string;
  exRd: string;
  exZh: string;
}

export interface KoStageSeed {
  order: number;
  title: string;
  subtitle: string;
  enemyId: string;
  enemyName: string;
  writes: [KoWriteSpec, KoWriteSpec, KoWriteSpec];
  tokens: GlossToken[];
  q: string;
  opts: [string, string, string, string];
  exp: string;
  intro?: { tokens: GlossToken[]; zhHint: string };
}

export function buildKoStages(
  islandId: IslandId,
  prefix: string,
  baseXp: number,
  baseSnacks: number,
  seeds: KoStageSeed[]
): StageDef[] {
  return seeds.map((s) => {
    const writes: WriteChallenge[] = s.writes.map((w, wi) => ({
      id: `ko-w-${prefix}-${s.order}-${wi}-${w.ch}`,
      mode: 'write',
      islandId,
      char: w.ch,
      reading: w.rd,
      meaning: w.zh,
      hint: w.hint,
      example: { word: w.ex, reading: w.exRd, meaning: w.exZh },
    }));

    return {
      id: `ko-${prefix}-${s.order}`,
      islandId,
      order: s.order,
      title: s.title,
      subtitle: s.subtitle,
      enemyMonsterId: s.enemyId,
      enemyName: s.enemyName,
      rewardSnacks: s.order === 20 ? baseSnacks + 6 : baseSnacks,
      rewardXp: baseXp + s.order * 5 + (s.order === 20 ? 80 : 0),
      introDialogue: s.intro
        ? {
            speakerMonsterId: s.enemyId,
            tokens: s.intro.tokens,
            zhHint: s.intro.zhHint,
          }
        : undefined,
      challenges: [
        ...writes,
        {
          id: `ko-r-${prefix}-${s.order}`,
          mode: s.order % 2 === 1 ? 'dialogue' : 'read',
          islandId,
          speakerMonsterId: s.enemyId,
          promptTokens: s.tokens,
          questionZh: s.q,
          options: s.opts.map((text) => ({ text })),
          correctIndex: 0,
          explanation: s.exp,
        },
      ],
    };
  });
}
