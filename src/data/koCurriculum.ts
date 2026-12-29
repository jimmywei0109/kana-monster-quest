import type { IslandDef, IslandId, WriteChallenge } from '../types/game';
import { HANGUL_LIST } from './hangulChart';
import { KO_TOPIK1_STAGES } from './koStagesTopik1';
import { KO_TOPIK2_STAGES } from './koStagesTopik2';
import { KO_TOPIK3_STAGES } from './koStagesTopik3';
import { TOPIK4_STAGES } from './koStagesTopik4';
import { TOPIK56_STAGES } from './koStagesTopik56';

function hangulWrite(char: string, islandId: IslandId = 'kana', idx = 0): WriteChallenge {
  const entry = HANGUL_LIST.find((h) => h.char === char);
  if (entry) {
    return {
      id: `ko-w-${islandId}-${char}-${idx}`,
      mode: 'write',
      islandId,
      char: entry.char,
      reading: entry.romaji,
      meaning: `韓文字母「${entry.char}」(${entry.name} · ${entry.romaji})`,
      hint: entry.hint,
      example: {
        word: entry.examples[0].word,
        reading: entry.examples[0].reading,
        meaning: entry.examples[0].meaning,
      },
    };
  }
  // Composed syllable fallback for early Hangul stages
  const SYLLABLE_META: Record<
    string,
    { reading: string; meaning: string; hint: string; ex: { word: string; reading: string; meaning: string } }
  > = {
    가: { reading: 'ga', meaning: '音節「가」(ㄱ+ㅏ)', hint: '左邊 ㄱ + 右邊 ㅏ', ex: { word: '가방', reading: 'gabang', meaning: '包包' } },
    나: { reading: 'na', meaning: '音節「나」(ㄴ+ㅏ，我)', hint: '左邊 ㄴ + 右邊 ㅏ', ex: { word: '나라', reading: 'nara', meaning: '國家' } },
    다: { reading: 'da', meaning: '音節「다」(ㄷ+ㅏ)', hint: '左邊 ㄷ + 右邊 ㅏ', ex: { word: '다리', reading: 'dari', meaning: '橋／腿' } },
    마: { reading: 'ma', meaning: '音節「마」(ㅁ+ㅏ)', hint: '左邊 ㅁ + 右邊 ㅏ', ex: { word: '마음', reading: 'maeum', meaning: '心／心意' } },
    바: { reading: 'ba', meaning: '音節「바」(ㅂ+ㅏ)', hint: '左邊 ㅂ + 右邊 ㅏ', ex: { word: '바다', reading: 'bada', meaning: '大海' } },
    한: { reading: 'han', meaning: '音節「한」(ㅎ+ㅏ+ㄴ，韓)', hint: 'ㅎ+ㅏ 在上，收尾音 ㄴ 在下', ex: { word: '한글', reading: 'hangeul', meaning: '韓文字' } },
    글: { reading: 'geul', meaning: '音節「글」(ㄱ+ㅡ+ㄹ，文字)', hint: 'ㄱ 在上、ㅡ 在中、收尾音 ㄹ 在下', ex: { word: '한글', reading: 'hangeul', meaning: '韓文字' } },
    사: { reading: 'sa', meaning: '音節「사」(ㅅ+ㅏ)', hint: '左邊 ㅅ + 右邊 ㅏ', ex: { word: '사랑', reading: 'sarang', meaning: '愛' } },
    랑: { reading: 'rang', meaning: '音節「랑」(ㄹ+ㅏ+ㅇ)', hint: 'ㄹ+ㅏ 在上，收尾音 ㅇ 在下', ex: { word: '사랑', reading: 'sarang', meaning: '愛' } },
    국: { reading: 'guk', meaning: '音節「국」(ㄱ+ㅜ+ㄱ，國)', hint: 'ㄱ+ㅜ 在上，收尾音 ㄱ 在下', ex: { word: '한국', reading: 'hanguk', meaning: '韓國' } },
  };
  const meta = SYLLABLE_META[char];
  if (!meta) throw new Error(`Missing Hangul write metadata for ${char}`);
  return {
    id: `ko-w-${islandId}-${char}-${idx}`,
    mode: 'write',
    islandId,
    char,
    reading: meta.reading,
    meaning: meta.meaning,
    hint: meta.hint,
    example: meta.ex,
  };
}

export const KO_ISLANDS: IslandDef[] = [
  // =========================================================================
  // ISLAND 0: HANGUL (韓文起點島 — 5 關入門)
  // =========================================================================
  {
    id: 'kana',
    code: '한글',
    name: '韓文起點島',
    jpName: '한글의 섬',
    subtitle: '從零起手！40 個韓文字母與拼字規則全制霸',
    themeColor: '#EC6A91',
    accentColor: '#FDE7EF',
    bgGradient: 'linear-gradient(135deg, #FFE4EC 0%, #FFF6E5 100%)',
    partnerMonsterId: 'tteokmon',
    placementPassScore: 0,
    stages: [
      {
        id: 'ko-hangul-1',
        islandId: 'kana',
        order: 1,
        title: '母音草原（ㅏ〜ㅣ）',
        subtitle: '寫出最核心的 5 個韓文基本母音',
        enemyMonsterId: 'tteokmon',
        enemyName: '迷糊彩虹年糕',
        rewardSnacks: 3,
        rewardXp: 40,
        introDialogue: {
          speakerMonsterId: 'tteokmon',
          tokens: [
            { text: '안녕하세요', reading: 'annyeonghaseyo', meaning: '你好' },
            { text: '!' },
            { text: '함께', reading: 'hamkke', meaning: '一起' },
            { text: '한글을', reading: 'hangeureul', meaning: '韓文字' },
            { text: '써 봐요', reading: 'sseo bwayo', meaning: '來寫寫看吧' },
            { text: '!' },
          ],
          zhHint: '點擊上方任意韓文詞彙都能查讀音和意思喔！',
        },
        challenges: [
          hangulWrite('ㅏ', 'kana', 1),
          hangulWrite('ㅓ', 'kana', 2),
          hangulWrite('ㅗ', 'kana', 3),
          hangulWrite('ㅜ', 'kana', 4),
          hangulWrite('ㅣ', 'kana', 5),
          {
            id: 'ko-r-hangul-1-1',
            mode: 'read',
            islandId: 'kana',
            speakerMonsterId: 'tteokmon',
            promptTokens: [
              { text: '아이', reading: 'ai', meaning: '小孩' },
              { text: '와', reading: 'wa', meaning: '和' },
              { text: '우유', reading: 'uyu', meaning: '牛奶' },
            ],
            questionZh: '由無聲子音 ㅇ 與母音拼成的「아이」和「우유」意思是？',
            options: [
              { text: '小孩 和 牛奶', sub: 'a-i / u-yu' },
              { text: '大海 和 天空', sub: 'ba-da / ha-neul' },
              { text: '蘋果 和 麵包', sub: 'sa-gwa / ppang' },
              { text: '咖啡 和 水', sub: 'keo-pi / mul' },
            ],
            correctIndex: 0,
            explanation: 'ㅇ 放在字首不發音！아(a)+이(i)＝小孩，우(u)+유(yu)＝牛奶。',
          },
        ],
      },
      {
        id: 'ko-hangul-2',
        islandId: 'kana',
        order: 2,
        title: '基本子音小徑（ㄱ〜ㅁ）',
        subtitle: '寫出最常用的前 5 個基本子音',
        enemyMonsterId: 'tteokmon',
        enemyName: '塗鴉小年糕',
        rewardSnacks: 3,
        rewardXp: 50,
        challenges: [
          hangulWrite('ㄱ', 'kana', 1),
          hangulWrite('ㄴ', 'kana', 2),
          hangulWrite('ㄷ', 'kana', 3),
          hangulWrite('ㄹ', 'kana', 4),
          hangulWrite('ㅁ', 'kana', 5),
          {
            id: 'ko-r-hangul-2-1',
            mode: 'dialogue',
            islandId: 'kana',
            speakerMonsterId: 'tteokmon',
            promptTokens: [
              { text: '나무', reading: 'namu', meaning: '樹木' },
              { text: '와', reading: 'wa', meaning: '和' },
              { text: '모자', reading: 'moja', meaning: '帽子' },
            ],
            questionZh: '小年糕提到的「나무」是什麼意思？',
            options: [
              { text: '樹木 (namu)' },
              { text: '雨傘 (usan)' },
              { text: '學校 (hakgyo)' },
              { text: '貓咪 (goyangi)' },
            ],
            correctIndex: 0,
            explanation: 'ㄴ+ㅏ＝나(na)，ㅁ+ㅜ＝무(mu)，나무＝樹木！',
          },
        ],
      },
      {
        id: 'ko-hangul-3',
        islandId: 'kana',
        order: 3,
        title: '拼字方塊村（가〜바）',
        subtitle: '把子音和母音組合成完整韓文音節！',
        enemyMonsterId: 'horangmon',
        enemyName: '好奇小老虎',
        rewardSnacks: 4,
        rewardXp: 55,
        challenges: [
          hangulWrite('가', 'kana', 1),
          hangulWrite('나', 'kana', 2),
          hangulWrite('다', 'kana', 3),
          hangulWrite('마', 'kana', 4),
          hangulWrite('바', 'kana', 5),
          {
            id: 'ko-r-hangul-3-1',
            mode: 'read',
            islandId: 'kana',
            speakerMonsterId: 'horangmon',
            promptTokens: [
              { text: '바다', reading: 'bada', meaning: '大海' },
              { text: '와', reading: 'wa', meaning: '和' },
              { text: '가방', reading: 'gabang', meaning: '包包' },
            ],
            questionZh: '「바다」和「가방」分別是什麼意思？',
            options: [
              { text: '大海 和 包包' },
              { text: '月亮 和 星星' },
              { text: '夏天 和 冬天' },
              { text: '老師 和 學生' },
            ],
            correctIndex: 0,
            explanation: '바(ba)다(da)＝大海，가(ga)방(bang)＝包包。',
          },
        ],
      },
      {
        id: 'ko-hangul-4',
        islandId: 'kana',
        order: 4,
        title: '進階子母音林（ㅅ・ㅎ・ㄲ・ㅐ）',
        subtitle: '認識常用子音、雙子音與複合母音',
        enemyMonsterId: 'tteokmon',
        enemyName: '守門小年糕',
        rewardSnacks: 4,
        rewardXp: 65,
        challenges: [
          hangulWrite('ㅅ', 'kana', 1),
          hangulWrite('ㅇ', 'kana', 2),
          hangulWrite('ㅈ', 'kana', 3),
          hangulWrite('ㅎ', 'kana', 4),
          hangulWrite('ㄲ', 'kana', 5),
          hangulWrite('ㅐ', 'kana', 6),
          {
            id: 'ko-r-hangul-4-1',
            mode: 'dialogue',
            islandId: 'kana',
            speakerMonsterId: 'tteokmon',
            promptTokens: [
              { text: '사과', reading: 'sagwa', meaning: '蘋果' },
              { text: '하고', reading: 'hago', meaning: '和' },
              { text: '개', reading: 'gae', meaning: '小狗' },
            ],
            questionZh: '「사과」的意思是？',
            options: [
              { text: '蘋果 (sagwa)' },
              { text: '香蕉 (banana)' },
              { text: '咖啡 (keopi)' },
              { text: '雨傘 (usan)' },
            ],
            correctIndex: 0,
            explanation: 'ㅅ+ㅏ＝사，ㄱ+ㅘ＝과，사과＝蘋果（也是「道歉」的意思喔！）。',
          },
        ],
      },
      {
        id: 'ko-hangul-5',
        islandId: 'kana',
        order: 5,
        title: '收尾音殿堂（한글・사랑・한국）',
        subtitle: '掌握韓文最重要的「받침（收尾音）」拼字結構！',
        enemyMonsterId: 'kkachimon',
        enemyName: '信差小喜鵲',
        rewardSnacks: 5,
        rewardXp: 75,
        challenges: [
          hangulWrite('한', 'kana', 1),
          hangulWrite('글', 'kana', 2),
          hangulWrite('사', 'kana', 3),
          hangulWrite('랑', 'kana', 4),
          hangulWrite('국', 'kana', 5),
          {
            id: 'ko-r-hangul-5-1',
            mode: 'read',
            islandId: 'kana',
            speakerMonsterId: 'kkachimon',
            promptTokens: [
              { text: '한글을', reading: 'hangeureul', meaning: '韓文字' },
              { text: '사랑해요', reading: 'saranghaeyo', meaning: '我愛…' },
              { text: '!' },
            ],
            questionZh: '「한글을 사랑해요!」的意思是？',
            options: [
              { text: '我愛韓文字！' },
              { text: '我不喜歡寫字。' },
              { text: '我要去買麵包。' },
              { text: '今天天氣很冷。' },
            ],
            correctIndex: 0,
            explanation: '한글＝韓文字，사랑해요＝我愛（你／它）。你已經學會韓文拼字核心，可以前進 TOPIK 1 了！',
          },
        ],
      },
    ],
  },

  // =========================================================================
  // ISLAND 1: TOPIK 1 (初級一村 — 20 關)
  // =========================================================================
  {
    id: 'n5',
    code: 'TOPIK 1',
    name: '初級一村',
    jpName: '초급 1 마을',
    subtitle: '20 關完整入門：打招呼、生活單字、數字與基礎句型',
    themeColor: '#F59E0B',
    accentColor: '#FEF3C7',
    bgGradient: 'linear-gradient(135deg, #FEF3C7 0%, #DCFCE7 100%)',
    partnerMonsterId: 'horangmon',
    placementPassScore: 3,
    stages: KO_TOPIK1_STAGES,
  },

  // =========================================================================
  // ISLAND 2: TOPIK 2 (韓屋翠林 — 20 關)
  // =========================================================================
  {
    id: 'n4',
    code: 'TOPIK 2',
    name: '韓屋翠林',
    jpName: '한옥 숲길',
    subtitle: '20 關生活突破：過去未來式、旅行問路、點餐與日常對話',
    themeColor: '#10B981',
    accentColor: '#D1FAE5',
    bgGradient: 'linear-gradient(135deg, #D1FAE5 0%, #E0F2FE 100%)',
    partnerMonsterId: 'kkachimon',
    placementPassScore: 3,
    stages: KO_TOPIK2_STAGES,
  },

  // =========================================================================
  // ISLAND 3: TOPIK 3 (青松古鎮 — 20 關)
  // =========================================================================
  {
    id: 'n3',
    code: 'TOPIK 3',
    name: '青松古鎮',
    jpName: '청송 고을',
    subtitle: '20 關中級實戰：職場生活、間接引語、原因比較與長句閱讀',
    themeColor: '#D97706',
    accentColor: '#FFEDD5',
    bgGradient: 'linear-gradient(135deg, #FFEDD5 0%, #FDE68A 100%)',
    partnerMonsterId: 'hakmon',
    placementPassScore: 3,
    stages: KO_TOPIK3_STAGES,
  },

  // =========================================================================
  // ISLAND 4: TOPIK 4 (龜甲書閣 — 20 關)
  // =========================================================================
  {
    id: 'n2',
    code: 'TOPIK 4',
    name: '龜甲書閣',
    jpName: '거북 서각',
    subtitle: '20 關新聞評論：經濟科技、環境社會議題與中高級文法',
    themeColor: '#3B82F6',
    accentColor: '#DBEAFE',
    bgGradient: 'linear-gradient(135deg, #DBEAFE 0%, #E0E7FF 100%)',
    partnerMonsterId: 'geobukmon',
    placementPassScore: 3,
    stages: TOPIK4_STAGES,
  },

  // =========================================================================
  // ISLAND 5: TOPIK 5–6 (青龍雲殿 — 20 關)
  // =========================================================================
  {
    id: 'n1',
    code: 'TOPIK 5–6',
    name: '青龍雲殿',
    jpName: '청룡 운궁',
    subtitle: '20 關高級殿堂：時事社論、慣用語俗諺、四字成語與 6 級讀解',
    themeColor: '#8B5CF6',
    accentColor: '#EDE9FE',
    bgGradient: 'linear-gradient(135deg, #EDE9FE 0%, #FCE7F3 100%)',
    partnerMonsterId: 'cheongryong',
    placementPassScore: 3,
    stages: TOPIK56_STAGES,
  },
];

export const KO_ISLAND_MAP: Record<IslandId, IslandDef> = Object.fromEntries(
  KO_ISLANDS.map((i) => [i.id, i])
) as Record<IslandId, IslandDef>;

export function findKoChallengeById(challengeId: string) {
  for (const island of KO_ISLANDS) {
    for (const stage of island.stages) {
      const found = stage.challenges.find((c) => c.id === challengeId);
      if (found) return { island, stage, challenge: found };
    }
  }
  return null;
}
