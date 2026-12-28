import type { IslandDef, IslandId, WriteChallenge } from '../types/game';
import { HIRAGANA_LIST, KATAKANA_LIST } from './kanaChart';
import { N1_STAGES } from './stagesN1';
import { N2_STAGES } from './stagesN2';
import { N3_STAGES } from './stagesN3';
import { N4_STAGES } from './stagesN4';
import { N5_STAGES } from './stagesN5';

function kanaWrite(
  char: string,
  islandId: IslandId = 'kana',
  idx?: number
): WriteChallenge {
  const entry =
    HIRAGANA_LIST.find((k) => k.char === char) ??
    KATAKANA_LIST.find((k) => k.char === char);
  if (!entry) {
    throw new Error(`Missing kana entry for ${char}`);
  }
  return {
    id: `w-${islandId}-${char}-${idx ?? 0}`,
    mode: 'write',
    islandId,
    char: entry.char,
    reading: entry.romaji,
    meaning: `${entry.script === 'hiragana' ? '平假名' : '片假名'}「${entry.char}」(${entry.romaji})`,
    hint: entry.hint,
    example: {
      word: entry.sampleWord,
      reading: entry.sampleReading,
      meaning: entry.sampleMeaning,
    },
  };
}

export const ISLANDS: IslandDef[] = [
  // =========================================================================
  // ISLAND 0: KANA (五十音島)
  // =========================================================================
  {
    id: 'kana',
    code: '0',
    name: '五十音島',
    jpName: 'ごじゅうおんのしま',
    subtitle: '從零起手！平假名與片假名全制霸',
    themeColor: '#EC6A91',
    accentColor: '#FDE7EF',
    bgGradient: 'linear-gradient(135deg, #FFE4EC 0%, #FFF6E5 100%)',
    partnerMonsterId: 'mochikana',
    placementPassScore: 0,
    stages: [
      {
        id: 'kana-1',
        islandId: 'kana',
        order: 1,
        title: '母音草原（あ〜お）',
        subtitle: '寫出最基本的 5 個平假名母音',
        enemyMonsterId: 'mochikana',
        enemyName: '迷糊櫻花麻糬',
        rewardSnacks: 3,
        rewardXp: 40,
        introDialogue: {
          speakerMonsterId: 'mochikana',
          tokens: [
            { text: 'はじめまして', reading: 'hajimemashite', meaning: '初次見面' },
            { text: '！' },
            { text: 'いっしょに', reading: 'issho ni', meaning: '一起' },
            { text: 'あいうえお', reading: 'a-i-u-e-o', meaning: '五十音母音' },
            { text: 'を', meaning: '受格助詞' },
            { text: 'かこう', reading: 'kakou', meaning: '來寫吧' },
            { text: '！' },
          ],
          zhHint: '點擊上方任意日文詞彙都能查意思喔！',
        },
        challenges: [
          kanaWrite('あ'),
          kanaWrite('い'),
          kanaWrite('う'),
          kanaWrite('え'),
          kanaWrite('お'),
          {
            id: 'r-kana-1-1',
            mode: 'read',
            islandId: 'kana',
            speakerMonsterId: 'mochikana',
            promptTokens: [
              { text: 'あ', reading: 'a', meaning: '母音 a' },
              { text: 'い', reading: 'i', meaning: '母音 i' },
            ],
            questionZh: '這個由兩個母音組成的日文詞彙，讀音和意思是？',
            options: [
              { text: 'ai（愛）', sub: 'あ＋い' },
              { text: 'ue（上面）', sub: 'う＋え' },
              { text: 'ao（藍色）', sub: 'あ＋お' },
              { text: 'ie（家）', sub: 'い＋え' },
            ],
            correctIndex: 0,
            explanation: '「あ(a) + い(i) = あい (ai)」，在日文裡就是「愛」的意思！',
          },
        ],
      },
      {
        id: 'kana-2',
        islandId: 'kana',
        order: 2,
        title: '清音小徑（か・さ行）',
        subtitle: '用毛筆寫出 か行與 さ行代表假名',
        enemyMonsterId: 'mochikana',
        enemyName: '塗鴉小麻糬',
        rewardSnacks: 3,
        rewardXp: 50,
        challenges: [
          kanaWrite('か'),
          kanaWrite('き'),
          kanaWrite('く'),
          kanaWrite('さ'),
          kanaWrite('し'),
          {
            id: 'r-kana-2-1',
            mode: 'dialogue',
            islandId: 'kana',
            speakerMonsterId: 'mochikana',
            promptTokens: [
              { text: 'あさ', reading: 'asa', meaning: '早晨' },
              { text: 'に' },
              { text: 'かさ', reading: 'kasa', meaning: '雨傘' },
              { text: 'を' },
              { text: 'さす', reading: 'sasu', meaning: '撐（傘）' },
            ],
            questionZh: '小麻糬說的「かさ」代表哪一個東西？',
            options: [
              { text: '雨傘 (kasa)' },
              { text: '壽司 (sushi)' },
              { text: '車站 (eki)' },
              { text: '池塘 (ike)' },
            ],
            correctIndex: 0,
            explanation: 'か(ka) + さ(sa) = かさ（雨傘）。',
          },
        ],
      },
      {
        id: 'kana-3',
        islandId: 'kana',
        order: 3,
        title: '花開溪谷（た・な行）',
        subtitle: '練習 た行與 な行並看懂生活詞',
        enemyMonsterId: 'kitsunego',
        enemyName: '好奇小狐狸',
        rewardSnacks: 4,
        rewardXp: 55,
        challenges: [
          kanaWrite('た'),
          kanaWrite('ち'),
          kanaWrite('つ'),
          kanaWrite('な'),
          kanaWrite('ね'),
          kanaWrite('の'),
          {
            id: 'r-kana-3-1',
            mode: 'read',
            islandId: 'kana',
            speakerMonsterId: 'kitsunego',
            promptTokens: [
              { text: 'ねこ', reading: 'neko', meaning: '貓咪' },
              { text: 'と', meaning: '和' },
              { text: 'つき', reading: 'tsuki', meaning: '月亮' },
            ],
            questionZh: '「ねこ」與「つき」分別是什麼意思？',
            options: [
              { text: '貓咪 和 月亮' },
              { text: '小狗 和 太陽' },
              { text: '夏天 和 彩虹' },
              { text: '雨傘 和 花朵' },
            ],
            correctIndex: 0,
            explanation: 'ね(ne)こ(ko)＝貓咪，つ(tsu)き(ki)＝月亮。',
          },
        ],
      },
      {
        id: 'kana-4',
        islandId: 'kana',
        order: 4,
        title: '櫻風神社（は〜わ行）',
        subtitle: '收齊平假名後半部精華字！',
        enemyMonsterId: 'mochikana',
        enemyName: '神社守衛麻糬',
        rewardSnacks: 4,
        rewardXp: 65,
        challenges: [
          kanaWrite('は'),
          kanaWrite('ま'),
          kanaWrite('や'),
          kanaWrite('ら'),
          kanaWrite('わ'),
          kanaWrite('ん'),
          {
            id: 'r-kana-4-1',
            mode: 'dialogue',
            islandId: 'kana',
            speakerMonsterId: 'mochikana',
            promptTokens: [
              { text: 'やま', reading: 'yama', meaning: '山' },
              { text: 'の', meaning: '的' },
              { text: 'はな', reading: 'hana', meaning: '花' },
            ],
            questionZh: '「やま の はな」的意思是？',
            options: [
              { text: '山上的花' },
              { text: '海邊的雪' },
              { text: '森林的鳥' },
              { text: '夜晚的星星' },
            ],
            correctIndex: 0,
            explanation: 'やま(山) + の(的) + はな(花) = 山上的花！',
          },
        ],
      },
      {
        id: 'kana-5',
        islandId: 'kana',
        order: 5,
        title: '片假名・星光沙灘',
        subtitle: '掌握外來語必備片假名（ア〜ン精選）',
        enemyMonsterId: 'kappabun',
        enemyName: '海灘小河童',
        rewardSnacks: 5,
        rewardXp: 75,
        challenges: [
          kanaWrite('ア'),
          kanaWrite('カ'),
          kanaWrite('シ'),
          kanaWrite('ツ'),
          kanaWrite('ノ'),
          kanaWrite('ン'),
          {
            id: 'r-kana-5-1',
            mode: 'read',
            islandId: 'kana',
            speakerMonsterId: 'kappabun',
            promptTokens: [
              { text: 'アイス', reading: 'aisu', meaning: '冰淇淋' },
              { text: 'と', meaning: '和' },
              { text: 'カメラ', reading: 'kamera', meaning: '相機' },
            ],
            questionZh: '沙灘上看到的「アイス」和「カメラ」是指什麼？',
            options: [
              { text: '冰淇淋 和 相機' },
              { text: '咖啡 和 蛋糕' },
              { text: '筆記本 和 麵包' },
              { text: '番茄 和 西瓜' },
            ],
            correctIndex: 0,
            explanation: 'アイス (ice) = 冰淇淋，カメラ (camera) = 相機。注意 シ(shi) 與 ツ(tsu) 的筆畫方向喔！',
          },
        ],
      },
    ],
  },

  // =========================================================================
  // ISLAND 1: N5 (初芽之村 — 20 關完整入門)
  // =========================================================================
  {
    id: 'n5',
    code: 'N5',
    name: '初芽之村',
    jpName: 'はつめのむら',
    subtitle: '20 關完整入門：80 核心漢字、日常會話與基礎文法',
    themeColor: '#F59E0B',
    accentColor: '#FEF3C7',
    bgGradient: 'linear-gradient(135deg, #FEF3C7 0%, #DCFCE7 100%)',
    partnerMonsterId: 'kitsunego',
    placementPassScore: 3,
    stages: N5_STAGES,
  },

  // =========================================================================
  // ISLAND 2: N4 (翠葉森林 — 20 關完整進階)
  // =========================================================================
  {
    id: 'n4',
    code: 'N4',
    name: '翠葉森林',
    jpName: 'すいようのもり',
    subtitle: '20 關核心突破：動詞變化、授受條件與日常短文閱讀',
    themeColor: '#10B981',
    accentColor: '#D1FAE5',
    bgGradient: 'linear-gradient(135deg, #D1FAE5 0%, #E0F2FE 100%)',
    partnerMonsterId: 'kappabun',
    placementPassScore: 3,
    stages: N4_STAGES,
  },

  // =========================================================================
  // ISLAND 3: N3 (燈籠古鎮 — 20 關中級實戰)
  // =========================================================================
  {
    id: 'n3',
    code: 'N3',
    name: '燈籠古鎮',
    jpName: 'とうろうのこまち',
    subtitle: '20 關中級突破：80 核心漢字、敬語被動與實用句型',
    themeColor: '#D97706',
    accentColor: '#FFEDD5',
    bgGradient: 'linear-gradient(135deg, #FFEDD5 0%, #FDE68A 100%)',
    partnerMonsterId: 'tanukikan',
    placementPassScore: 3,
    stages: N3_STAGES,
  },

  // =========================================================================
  // ISLAND 4: N2 (雲海書閣 — 20 關中高級新聞評論)
  // =========================================================================
  {
    id: 'n2',
    code: 'N2',
    name: '雲海書閣',
    jpName: 'うんかいしょかく',
    subtitle: '20 關書面進階：新聞短文、論說漢字與必考 N2 文法',
    themeColor: '#3B82F6',
    accentColor: '#DBEAFE',
    bgGradient: 'linear-gradient(135deg, #DBEAFE 0%, #E0E7FF 100%)',
    partnerMonsterId: 'tsurushi',
    placementPassScore: 3,
    stages: N2_STAGES,
  },

  // =========================================================================
  // ISLAND 5: N1 (龍玉聖殿 — 20 關日語極意巔峰)
  // =========================================================================
  {
    id: 'n1',
    code: 'N1',
    name: '龍玉聖殿',
    jpName: 'りゅうぎょくせいでん',
    subtitle: '20 關極意試煉：高階漢字、古雅文語表現與 N1 殿堂讀解',
    themeColor: '#8B5CF6',
    accentColor: '#EDE9FE',
    bgGradient: 'linear-gradient(135deg, #EDE9FE 0%, #FCE7F3 100%)',
    partnerMonsterId: 'ryuki',
    placementPassScore: 3,
    stages: N1_STAGES,
  },
];

export const ISLAND_MAP: Record<IslandId, IslandDef> = Object.fromEntries(
  ISLANDS.map((i) => [i.id, i])
) as Record<IslandId, IslandDef>;

export function findChallengeById(challengeId: string) {
  for (const island of ISLANDS) {
    for (const stage of island.stages) {
      const found = stage.challenges.find((c) => c.id === challengeId);
      if (found) return { island, stage, challenge: found };
    }
  }
  return null;
}
