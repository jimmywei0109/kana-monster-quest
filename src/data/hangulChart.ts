export interface HangulExample {
  word: string;
  reading: string;
  meaning: string;
}

export type HangulCategory = 'consonant' | 'vowel' | 'double' | 'compound';

export interface HangulEntry {
  char: string;
  name: string;
  romaji: string;
  category: HangulCategory;
  categoryLabel: string;
  hint: string;
  examples: [HangulExample, HangulExample, HangulExample];
}

function h(
  char: string,
  name: string,
  romaji: string,
  category: HangulCategory,
  categoryLabel: string,
  hint: string,
  examples: [HangulExample, HangulExample, HangulExample]
): HangulEntry {
  return { char, name, romaji, category, categoryLabel, hint, examples };
}

export const HANGUL_LIST: HangulEntry[] = [
  // ================= 14 Basic Consonants (기본 자음) =================
  h('ㄱ', '기역', 'g / k', 'consonant', '基本子音', '一筆橫折向下，像手槍形狀', [
    { word: '가방', reading: 'gabang', meaning: '包包' },
    { word: '고기', reading: 'gogi', meaning: '肉' },
    { word: '가족', reading: 'gajok', meaning: '家人' },
  ]),
  h('ㄴ', '니은', 'n', 'consonant', '基本子音', '一筆豎下再向右橫折（L 型）', [
    { word: '나무', reading: 'namu', meaning: '樹木' },
    { word: '나라', reading: 'nara', meaning: '國家' },
    { word: '노래', reading: 'norae', meaning: '歌曲' },
  ]),
  h('ㄷ', '디귿', 'd / t', 'consonant', '基本子音', '先上橫，再左豎折向右底橫', [
    { word: '다리', reading: 'dari', meaning: '腳／橋' },
    { word: '도시', reading: 'dosi', meaning: '城市' },
    { word: '도서관', reading: 'doseogwan', meaning: '圖書館' },
  ]),
  h('ㄹ', '리을', 'r / l', 'consonant', '基本子音', '橫折下、中橫、左豎折底橫（三筆完成）', [
    { word: '라면', reading: 'ramyeon', meaning: '拉麵' },
    { word: '라디오', reading: 'radio', meaning: '收音機' },
    { word: '로봇', reading: 'robot', meaning: '機器人' },
  ]),
  h('ㅁ', '미음', 'm', 'consonant', '基本子音', '像「口」字：左豎、橫折右豎、底橫封口', [
    { word: '모자', reading: 'moja', meaning: '帽子' },
    { word: '마음', reading: 'maeum', meaning: '心靈' },
    { word: '물', reading: 'mul', meaning: '水' },
  ]),
  h('ㅂ', '비읍', 'b / p', 'consonant', '基本子音', '左豎、右豎、中橫、底橫（四筆）', [
    { word: '바다', reading: 'bada', meaning: '大海' },
    { word: '버스', reading: 'beoseu', meaning: '公車' },
    { word: '비', reading: 'bi', meaning: '雨' },
  ]),
  h('ㅅ', '시옷', 's', 'consonant', '基本子音', '像中文「人」字：先長撇再右捺', [
    { word: '사과', reading: 'sagwa', meaning: '蘋果' },
    { word: '사랑', reading: 'sarang', meaning: '愛' },
    { word: '사람', reading: 'saram', meaning: '人' },
  ]),
  h('ㅇ', '이응', '無聲 / ng', 'consonant', '基本子音', '一筆逆時針畫出圓圈（放字首不發音，放尾音發 ng）', [
    { word: '아이', reading: 'ai', meaning: '小孩' },
    { word: '우유', reading: 'uyu', meaning: '牛奶' },
    { word: '음악', reading: 'eumak', meaning: '音樂' },
  ]),
  h('ㅈ', '지읒', 'j', 'consonant', '基本子音', '橫撇一氣呵成，再從中段向右捺下', [
    { word: '지도', reading: 'jido', meaning: '地圖' },
    { word: '집', reading: 'jip', meaning: '家' },
    { word: '주스', reading: 'juseu', meaning: '果汁' },
  ]),
  h('ㅊ', '치읓', 'ch', 'consonant', '基本子音', '先頂部一點橫，底下寫「ㅈ」', [
    { word: '치즈', reading: 'chijeu', meaning: '起司' },
    { word: '친구', reading: 'chingu', meaning: '朋友' },
    { word: '책', reading: 'chaek', meaning: '書本' },
  ]),
  h('ㅋ', '키읔', 'k (氣音)', 'consonant', '基本子音', '先寫「ㄱ」，中間加一橫', [
    { word: '커피', reading: 'keopi', meaning: '咖啡' },
    { word: '카메라', reading: 'kamera', meaning: '相機' },
    { word: '코', reading: 'ko', meaning: '鼻子' },
  ]),
  h('ㅌ', '티읕', 't (氣音)', 'consonant', '基本子音', '上橫、中橫，再左豎折底橫', [
    { word: '토마토', reading: 'tomato', meaning: '番茄' },
    { word: '택시', reading: 'taeksi', meaning: '計程車' },
    { word: '테이블', reading: 'teibeul', meaning: '桌子' },
  ]),
  h('ㅍ', '피읖', 'p (氣音)', 'consonant', '基本子音', '上橫、左豎、右豎、底橫（四筆）', [
    { word: '포도', reading: 'podo', meaning: '葡萄' },
    { word: '피자', reading: 'pija', meaning: '披薩' },
    { word: '편지', reading: 'pyeonji', meaning: '信件' },
  ]),
  h('ㅎ', '히읗', 'h', 'consonant', '基本子音', '頂短橫、長橫，下方畫圓圈', [
    { word: '하늘', reading: 'haneul', meaning: '天空' },
    { word: '한국', reading: 'hanguk', meaning: '韓國' },
    { word: '학교', reading: 'hakgyo', meaning: '學校' },
  ]),

  // ================= 10 Basic Vowels (기본 모음) =================
  h('ㅏ', '아', 'a', 'vowel', '基本母音', '先直豎，再從中間向右畫短橫', [
    { word: '아침', reading: 'achim', meaning: '早晨' },
    { word: '아빠', reading: 'appa', meaning: '爸爸' },
    { word: '안녕', reading: 'annyeong', meaning: '你好／再見' },
  ]),
  h('ㅑ', '야', 'ya', 'vowel', '基本母音', '直豎後，右側上下各一短橫', [
    { word: '야구', reading: 'yagu', meaning: '棒球' },
    { word: '야채', reading: 'yachae', meaning: '蔬菜' },
    { word: '약속', reading: 'yaksok', meaning: '約定' },
  ]),
  h('ㅓ', '어', 'eo', 'vowel', '基本母音', '先左側短橫，再畫直豎', [
    { word: '어머니', reading: 'eomeoni', meaning: '母親' },
    { word: '어제', reading: 'eoje', meaning: '昨天' },
    { word: '얼굴', reading: 'eolgul', meaning: '臉龐' },
  ]),
  h('ㅕ', '여', 'yeo', 'vowel', '基本母音', '左側上下兩短橫，再畫直豎', [
    { word: '여름', reading: 'yeoreum', meaning: '夏天' },
    { word: '여행', reading: 'yeohaeng', meaning: '旅行' },
    { word: '영화', reading: 'yeonghwa', meaning: '電影' },
  ]),
  h('ㅗ', '오', 'o', 'vowel', '基本母音', '先上方短豎，再畫底長橫', [
    { word: '오늘', reading: 'oneul', meaning: '今天' },
    { word: '오이', reading: 'oi', meaning: '小黃瓜' },
    { word: '오빠', reading: 'oppa', meaning: '哥哥（女稱）' },
  ]),
  h('ㅛ', '요', 'yo', 'vowel', '基本母音', '左短豎、右短豎，再畫底長橫', [
    { word: '요리', reading: 'yori', meaning: '料理' },
    { word: '요가', reading: 'yoga', meaning: '瑜珈' },
    { word: '요일', reading: 'yoil', meaning: '星期幾' },
  ]),
  h('ㅜ', '우', 'u', 'vowel', '基本母音', '先畫上長橫，再從中往下畫短豎', [
    { word: '우산', reading: 'usan', meaning: '雨傘' },
    { word: '우리', reading: 'uri', meaning: '我們' },
    { word: '운동', reading: 'undong', meaning: '運動' },
  ]),
  h('ㅠ', '유', 'yu', 'vowel', '基本母音', '上長橫後，下方左右各一短豎', [
    { word: '유리', reading: 'yuri', meaning: '玻璃' },
    { word: '유명', reading: 'yumyeong', meaning: '有名' },
    { word: '뉴스', reading: 'nyuseu', meaning: '新聞' },
  ]),
  h('ㅡ', '으', 'eu', 'vowel', '基本母音', '一筆由左到右平穩畫橫線（嘴角往兩側拉平發音）', [
    { word: '음식', reading: 'eumsik', meaning: '食物' },
    { word: '은행', reading: 'eunhaeng', meaning: '銀行' },
    { word: '그릇', reading: 'geureut', meaning: '碗盤' },
  ]),
  h('ㅣ', '이', 'i', 'vowel', '基本母音', '一筆由上到下畫直豎', [
    { word: '이름', reading: 'ireum', meaning: '名字' },
    { word: '이야기', reading: 'iyagi', meaning: '故事' },
    { word: '시간', reading: 'sigan', meaning: '時間' },
  ]),

  // ================= 5 Double Consonants (쌍자음) =================
  h('ㄲ', '쌍기역', 'kk (緊音)', 'double', '雙子音', '兩個「ㄱ」緊靠並列，發不送氣緊音', [
    { word: '꽃', reading: 'kkot', meaning: '花朵' },
    { word: '꿈', reading: 'kkum', meaning: '夢想' },
    { word: '꼬리', reading: 'kkori', meaning: '尾巴' },
  ]),
  h('ㄸ', '쌍디귿', 'tt (緊音)', 'double', '雙子音', '兩個「ㄷ」緊靠並列', [
    { word: '떡', reading: 'tteok', meaning: '韓式年糕' },
    { word: '딸기', reading: 'ttalgi', meaning: '草莓' },
    { word: '따뜻하다', reading: 'ttatteuthada', meaning: '溫暖的' },
  ]),
  h('ㅃ', '쌍비읍', 'pp (緊音)', 'double', '雙子音', '兩個「ㅂ」緊靠並列', [
    { word: '빵', reading: 'ppang', meaning: '麵包' },
    { word: '빨리', reading: 'ppalli', meaning: '快點' },
    { word: '뽀뽀', reading: 'ppoppo', meaning: '親親' },
  ]),
  h('ㅆ', '쌍시옷', 'ss (緊音)', 'double', '雙子音', '兩個「ㅅ」緊靠並列', [
    { word: '쓰다', reading: 'sseuda', meaning: '寫／戴／苦' },
    { word: '쌀', reading: 'ssal', meaning: '白米' },
    { word: '싸다', reading: 'ssada', meaning: '便宜／打包' },
  ]),
  h('ㅉ', '쌍지읒', 'jj (緊音)', 'double', '雙子音', '兩個「ㅈ」緊靠並列', [
    { word: '짜다', reading: 'jjada', meaning: '鹹的' },
    { word: '찌개', reading: 'jjigae', meaning: '韓式鍋物' },
    { word: '쪽지', reading: 'jjokji', meaning: '小紙條' },
  ]),

  // ================= 11 Compound Vowels (복합 모음) =================
  h('ㅐ', '애', 'ae', 'compound', '複合母音', '「ㅏ」右邊再加一豎「ㅣ」', [
    { word: '개', reading: 'gae', meaning: '狗' },
    { word: '배', reading: 'bae', meaning: '梨子／船／肚子' },
    { word: '새', reading: 'sae', meaning: '小鳥' },
  ]),
  h('ㅒ', '얘', 'yae', 'compound', '複合母音', '「ㅑ」右邊加一豎「ㅣ」', [
    { word: '얘기', reading: 'yaegi', meaning: '聊天／故事（口語）' },
    { word: '얘', reading: 'yae', meaning: '這孩子' },
    { word: '차례', reading: 'charye', meaning: '順序' },
  ]),
  h('ㅔ', '에', 'e', 'compound', '複合母音', '「ㅓ」右邊再加一豎「ㅣ」', [
    { word: '세상', reading: 'sesang', meaning: '世界' },
    { word: '메뉴', reading: 'menyu', meaning: '菜單' },
    { word: '게', reading: 'ge', meaning: '螃蟹' },
  ]),
  h('ㅖ', '예', 'ye', 'compound', '複合母音', '「ㅕ」右邊加一豎「ㅣ」', [
    { word: '예쁘다', reading: 'yeppeuda', meaning: '漂亮的' },
    { word: '시계', reading: 'sigye', meaning: '時鐘／手錶' },
    { word: '세계', reading: 'segye', meaning: '世界' },
  ]),
  h('ㅘ', '와', 'wa', 'compound', '複合母音', '先寫「ㅗ」，右側接「ㅏ」', [
    { word: '과일', reading: 'gwail', meaning: '水果' },
    { word: '과자', reading: 'gwaja', meaning: '餅乾零食' },
    { word: '화요일', reading: 'hwayoil', meaning: '星期二' },
  ]),
  h('ㅙ', '왜', 'wae', 'compound', '複合母音', '先寫「ㅗ」，右側接「ㅐ」', [
    { word: '왜', reading: 'wae', meaning: '為什麼' },
    { word: '돼지', reading: 'dwaeji', meaning: '豬' },
    { word: '괜찮아요', reading: 'gwaenchanayo', meaning: '沒關係' },
  ]),
  h('ㅚ', '외', 'oe / we', 'compound', '複合母音', '先寫「ㅗ」，右側接「ㅣ」', [
    { word: '회사', reading: 'hoesa', meaning: '公司' },
    { word: '외국', reading: 'oeguk', meaning: '外國' },
    { word: '회', reading: 'hoe', meaning: '生魚片' },
  ]),
  h('ㅝ', '워', 'wo', 'compound', '複合母音', '先寫「ㅜ」，右側接「ㅓ」', [
    { word: '원', reading: 'won', meaning: '韓元' },
    { word: '월요일', reading: 'woryoil', meaning: '星期一' },
    { word: '고마워', reading: 'gomawo', meaning: '謝謝你' },
  ]),
  h('ㅞ', '웨', 'we', 'compound', '複合母音', '先寫「ㅜ」，右側接「ㅔ」', [
    { word: '웨딩', reading: 'weding', meaning: '婚禮' },
    { word: '스웨터', reading: 'seuweteo', meaning: '毛衣' },
    { word: '궤도', reading: 'gwedo', meaning: '軌道' },
  ]),
  h('ㅟ', '위', 'wi', 'compound', '複合母音', '先寫「ㅜ」，右側接「ㅣ」', [
    { word: '위', reading: 'wi', meaning: '上面' },
    { word: '귀', reading: 'gwi', meaning: '耳朵' },
    { word: '가위', reading: 'gawi', meaning: '剪刀' },
  ]),
  h('ㅢ', '의', 'ui', 'compound', '複合母音', '先橫「ㅡ」，右側接直豎「ㅣ」', [
    { word: '의자', reading: 'uija', meaning: '椅子' },
    { word: '의사', reading: 'uisa', meaning: '醫生' },
    { word: '회의', reading: 'hoeui', meaning: '會議' },
  ]),
];
