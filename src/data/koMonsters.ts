import type { MonsterDef } from '../types/game';

export const KO_MONSTERS: MonsterDef[] = [
  {
    id: 'tteokmon',
    name: '年糕小怪獸',
    jpName: '떡몬',
    islandId: 'kana',
    sprite: './assets/monster_tteokmon.png',
    themeColor: '#F48FB1',
    personality: '軟 Q 可愛的韓式松餅年糕小怪獸，頭上別著韓服蝴蝶結，最喜歡陪你從零寫韓文字母！',
    evolutions: [
      { stageName: '蜜糖小年糕', minLevel: 1, badge: '🍡' },
      { stageName: '韓服筆靈糕', minLevel: 4, badge: '🖌️' },
      { stageName: '宮廷黃金大年糕', minLevel: 8, badge: '👑' },
    ],
    helperSkill: {
      name: '韓字筆順導引',
      desc: '在手寫畫板上直接顯示完整韓字描紅與筆順順序！',
      type: 'stroke_hint',
      maxUses: 3,
    },
  },
  {
    id: 'horangmon',
    name: '小老虎精靈',
    jpName: '호랑몬',
    islandId: 'n5',
    sprite: './assets/monster_horangmon.png',
    themeColor: '#FFA726',
    personality: '圓滾滾又愛笑的韓國民畫小老虎，脖子上圍著薄荷色小領巾，遇到生詞會熱心替你打氣！',
    evolutions: [
      { stageName: '領巾小虎', minLevel: 1, badge: '🐯' },
      { stageName: '山谷繪卷虎', minLevel: 4, badge: '📜' },
      { stageName: '白頭山大虎王', minLevel: 8, badge: '✨' },
    ],
    helperSkill: {
      name: '暖心紅豆餅',
      desc: '立即恢復 1 顆愛心血量，安心繼續刷 TOPIK 關卡！',
      type: 'heal',
      maxUses: 2,
    },
  },
  {
    id: 'kkachimon',
    name: '喜鵲小信差',
    jpName: '까치몬',
    islandId: 'n4',
    sprite: './assets/monster_kkachimon.png',
    themeColor: '#4DB6AC',
    personality: '背著小郵差包在溪谷間送信的可愛喜鵲，最擅長整理日常對話與動詞變化！',
    evolutions: [
      { stageName: '送信雛鵲', minLevel: 1, badge: '🐦' },
      { stageName: '青楓傳書鵲', minLevel: 4, badge: '💌' },
      { stageName: '報喜神翼鵲', minLevel: 8, badge: '🌿' },
    ],
    helperSkill: {
      name: '青羽守護盾',
      desc: '展開護盾抵擋下一次寫錯或答錯的扣血傷害！',
      type: 'shield',
      maxUses: 2,
    },
  },
  {
    id: 'hakmon',
    name: '丹頂書生鶴',
    jpName: '학몬',
    islandId: 'n3',
    sprite: './assets/monster_hakmon.png',
    themeColor: '#A1887F',
    personality: '戴著迷你傳統韓式書生帽的小鶴精靈，最愛在韓屋古鎮讀中級故事與生活文章！',
    evolutions: [
      { stageName: '小帽雛鶴', minLevel: 1, badge: '🎓' },
      { stageName: '韓屋文墨鶴', minLevel: 4, badge: '📖' },
      { stageName: '狀元玉羽鶴', minLevel: 8, badge: '🔥' },
    ],
    helperSkill: {
      name: '書生破題眼',
      desc: '閱讀題排除一個錯誤選項，手寫題立即顯示標準方塊描紅！',
      type: 'peek_gloss',
      maxUses: 2,
    },
  },
  {
    id: 'geobukmon',
    name: '雲龜長老',
    jpName: '거북몬',
    islandId: 'n2',
    sprite: './assets/monster_geobukmon.png',
    themeColor: '#64B5F6',
    personality: '殼上繪著金色雲紋、戴著小圓眼鏡的溫柔小龜精靈，陪你穩紮穩打攻克中高級新聞文法。',
    evolutions: [
      { stageName: '眼鏡小雲龜', minLevel: 1, badge: '🐢' },
      { stageName: '松雲書院龜', minLevel: 4, badge: '☁️' },
      { stageName: '碧玉玄武仙龜', minLevel: 8, badge: '🌟' },
    ],
    helperSkill: {
      name: '翡翠龜甲陣',
      desc: '開啟一次護盾保護，答錯也能從容應對！',
      type: 'shield',
      maxUses: 2,
    },
  },
  {
    id: 'cheongryong',
    name: '青龍守護獸',
    jpName: '청룡몬',
    islandId: 'n1',
    sprite: './assets/monster_cheongryong.png',
    themeColor: '#BA68C8',
    personality: '抱著發光如意珠的溫柔粉藍小青龍，守護著韓語 TOPIK 最高殿堂！',
    evolutions: [
      { stageName: '如意幼青龍', minLevel: 1, badge: '🐉' },
      { stageName: '祥雲言靈青龍', minLevel: 4, badge: '💎' },
      { stageName: '韓語極意聖龍', minLevel: 8, badge: '🏆' },
    ],
    helperSkill: {
      name: '如意珠啟示',
      desc: '立即顯示手寫方塊描紅提示，助你完美突破 TOPIK 6 級！',
      type: 'stroke_hint',
      maxUses: 3,
    },
  },
];

export const KO_MONSTER_MAP: Record<string, MonsterDef> = Object.fromEntries(
  KO_MONSTERS.map((m) => [m.id, m])
);
