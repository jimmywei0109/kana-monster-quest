import type { MonsterDef } from '../types/game';

export const MONSTERS: MonsterDef[] = [
  {
    id: 'mochikana',
    name: '麻糬假名獸',
    jpName: 'もちかな',
    islandId: 'kana',
    sprite: './assets/monster_mochikana.png',
    themeColor: '#F48FB1',
    personality: '軟綿綿又愛拿毛筆塗鴉的櫻花麻糬夥伴，最喜歡陪新手一筆一畫寫假名！',
    evolutions: [
      { stageName: '幼芽麻糬', minLevel: 1, badge: '🌸' },
      { stageName: '花見筆靈', minLevel: 4, badge: '🖌️' },
      { stageName: '櫻吹雪大麻糬', minLevel: 8, badge: '👑' },
    ],
    helperSkill: {
      name: '筆順螢光導引',
      desc: '在手寫畫板上直接顯示完整描紅與筆順動畫，並提示下一筆起點！',
      type: 'stroke_hint',
      maxUses: 3,
    },
  },
  {
    id: 'kitsunego',
    name: '語葉小狐',
    jpName: 'きつねご',
    islandId: 'n5',
    sprite: './assets/monster_kitsunego.png',
    themeColor: '#FFA726',
    personality: '背著小卷軸在初芽村奔跑的小狐狸，遇到不懂的日文單字會熱心幫你翻詞典。',
    evolutions: [
      { stageName: '卷軸小狐', minLevel: 1, badge: '🦊' },
      { stageName: '物語赤狐', minLevel: 4, badge: '📜' },
      { stageName: '稻荷文豪狐', minLevel: 8, badge: '✨' },
    ],
    helperSkill: {
      name: '暖心紅豆點心',
      desc: '立即恢復 1 顆愛心血量，答錯時也能安心繼續練習！',
      type: 'heal',
      maxUses: 2,
    },
  },
  {
    id: 'kappabun',
    name: '文法小河童',
    jpName: 'かっぱぶん',
    islandId: 'n4',
    sprite: './assets/monster_kappabun.png',
    themeColor: '#4DB6AC',
    personality: '頭頂發光荷葉碟子的小河童，總帶著速寫本整理各種日文動詞變化與句型。',
    evolutions: [
      { stageName: '荷葉小河童', minLevel: 1, badge: '🍀' },
      { stageName: '清流句型師', minLevel: 4, badge: '💧' },
      { stageName: '翠森大賢者', minLevel: 8, badge: '🌿' },
    ],
    helperSkill: {
      name: '荷葉守護結界',
      desc: '張開護盾抵擋下一次答錯或寫錯的扣血傷害！',
      type: 'shield',
      maxUses: 2,
    },
  },
  {
    id: 'tanukikan',
    name: '漢字小狸貓',
    jpName: 'たぬきかん',
    islandId: 'n3',
    sprite: './assets/monster_tanukikan.png',
    themeColor: '#A1887F',
    personality: '提著發光燈籠在古鎮巡邏的圓滾滾小狸貓，最拿手照亮漢字的字形與讀音。',
    evolutions: [
      { stageName: '提燈小狸', minLevel: 1, badge: '🏮' },
      { stageName: '古鎮墨狸', minLevel: 4, badge: '📖' },
      { stageName: '萬字燈火王', minLevel: 8, badge: '🔥' },
    ],
    helperSkill: {
      name: '燈籠透視術',
      desc: '閱讀題排除一個錯誤選項，手寫題立即顯示標準描紅與結構拆解！',
      type: 'peek_gloss',
      maxUses: 2,
    },
  },
  {
    id: 'tsurushi',
    name: '詩羽小鶴獸',
    jpName: 'つるし',
    islandId: 'n2',
    sprite: './assets/monster_tsurushi.png',
    themeColor: '#64B5F6',
    personality: '翅膀像摺紙般優雅的小鶴精靈，常在雲海書閣吟讀報章與文章佳句。',
    evolutions: [
      { stageName: '摺紙雛鶴', minLevel: 1, badge: '🕊️' },
      { stageName: '雲端詩羽鶴', minLevel: 4, badge: '☁️' },
      { stageName: '青空文墨鶴', minLevel: 8, badge: '🌟' },
    ],
    helperSkill: {
      name: '雲羽護體',
      desc: '展開雙重祝福：恢復 1 點愛心並開啟一次護盾保護！',
      type: 'shield',
      maxUses: 2,
    },
  },
  {
    id: 'ryuki',
    name: '極意小龍',
    jpName: 'りゅうき',
    islandId: 'n1',
    sprite: './assets/monster_ryuki.png',
    themeColor: '#BA68C8',
    personality: '抱著翡翠龍玉的溫柔小雲龍，守護著日語最高殿堂，見證冒險者邁向 N1 極意！',
    evolutions: [
      { stageName: '翡翠幼龍', minLevel: 1, badge: '🐉' },
      { stageName: '彩雲言靈龍', minLevel: 4, badge: '💎' },
      { stageName: '日語極意神龍', minLevel: 8, badge: '🏆' },
    ],
    helperSkill: {
      name: '言靈覺醒',
      desc: '施展極意提示：顯示手寫筆順描紅，閱讀題直接高亮關鍵線索！',
      type: 'stroke_hint',
      maxUses: 3,
    },
  },
];

export const MONSTER_MAP: Record<string, MonsterDef> = Object.fromEntries(
  MONSTERS.map((m) => [m.id, m])
);

export function getEvolutionInfo(monster: MonsterDef, level: number) {
  let current = monster.evolutions[0];
  let stageIndex = 0;
  monster.evolutions.forEach((ev, idx) => {
    if (level >= ev.minLevel) {
      current = ev;
      stageIndex = idx;
    }
  });
  const next = monster.evolutions[stageIndex + 1] ?? null;
  return { current, stageIndex, next };
}
