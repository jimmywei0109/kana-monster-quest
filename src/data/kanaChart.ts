export interface KanaExample {
  word: string;
  reading: string;
  meaning: string;
}

export interface KanaEntry {
  char: string;
  romaji: string;
  row: string;
  script: 'hiragana' | 'katakana';
  hint: string;
  sampleWord: string;
  sampleReading: string;
  sampleMeaning: string;
  examples: KanaExample[];
}

function makeKana(
  char: string,
  romaji: string,
  row: string,
  script: 'hiragana' | 'katakana',
  hint: string,
  examples: [KanaExample, KanaExample, KanaExample]
): KanaEntry {
  return {
    char,
    romaji,
    row,
    script,
    hint,
    sampleWord: examples[0].word,
    sampleReading: examples[0].reading,
    sampleMeaning: examples[0].meaning,
    examples,
  };
}

export const HIRAGANA_LIST: KanaEntry[] = [
  makeKana('あ', 'a', 'あ行', 'hiragana', '橫、豎、再畫一個大圓弧收尾', [
    { word: 'あさ', reading: 'asa', meaning: '早晨' },
    { word: 'あめ', reading: 'ame', meaning: '雨／糖果' },
    { word: 'ありがとう', reading: 'arigatou', meaning: '謝謝' },
  ]),
  makeKana('い', 'i', 'あ行', 'hiragana', '左勾長、右筆短', [
    { word: 'いぬ', reading: 'inu', meaning: '狗' },
    { word: 'いえ', reading: 'ie', meaning: '家' },
    { word: 'いちご', reading: 'ichigo', meaning: '草莓' },
  ]),
  makeKana('う', 'u', 'あ行', 'hiragana', '上面一點，下方畫彎弧', [
    { word: 'うみ', reading: 'umi', meaning: '大海' },
    { word: 'うた', reading: 'uta', meaning: '歌曲' },
    { word: 'うさぎ', reading: 'usagi', meaning: '兔子' },
  ]),
  makeKana('え', 'e', 'あ行', 'hiragana', '上點後一筆折回像「元」的草書', [
    { word: 'えき', reading: 'eki', meaning: '車站' },
    { word: 'えんぴつ', reading: 'enpitsu', meaning: '鉛筆' },
    { word: 'えがお', reading: 'egao', meaning: '笑臉' },
  ]),
  makeKana('お', 'o', 'あ行', 'hiragana', '先橫，再豎繞大圈，右上加一點', [
    { word: 'おちゃ', reading: 'ocha', meaning: '茶' },
    { word: 'おはよう', reading: 'ohayou', meaning: '早安' },
    { word: 'おかし', reading: 'okashi', meaning: '點心／零食' },
  ]),

  makeKana('か', 'ka', 'か行', 'hiragana', '像「力」字右側再加一點', [
    { word: 'かさ', reading: 'kasa', meaning: '雨傘' },
    { word: 'かぜ', reading: 'kaze', meaning: '風／感冒' },
    { word: 'かばん', reading: 'kaban', meaning: '包包' },
  ]),
  makeKana('き', 'ki', 'か行', 'hiragana', '兩橫一斜豎，下方柔和收弧', [
    { word: 'き', reading: 'ki', meaning: '樹木' },
    { word: 'きって', reading: 'kitte', meaning: '郵票' },
    { word: 'きのう', reading: 'kinou', meaning: '昨天' },
  ]),
  makeKana('く', 'ku', 'か行', 'hiragana', '一筆完成的大於符號折線', [
    { word: 'くも', reading: 'kumo', meaning: '雲朵' },
    { word: 'くつ', reading: 'kutsu', meaning: '鞋子' },
    { word: 'くるま', reading: 'kuruma', meaning: '汽車' },
  ]),
  makeKana('け', 'ke', 'か行', 'hiragana', '左豎帶勾，右側橫豎微彎', [
    { word: 'けさ', reading: 'kesa', meaning: '今天早上' },
    { word: 'けしき', reading: 'keshiki', meaning: '風景' },
    { word: 'けんか', reading: 'kenka', meaning: '吵架' },
  ]),
  makeKana('こ', 'ko', 'か行', 'hiragana', '上下兩筆呼應的弧線', [
    { word: 'こえ', reading: 'koe', meaning: '聲音' },
    { word: 'こども', reading: 'kodomo', meaning: '小孩' },
    { word: 'こころ', reading: 'kokoro', meaning: '心靈' },
  ]),

  makeKana('さ', 'sa', 'さ行', 'hiragana', '橫、斜豎，下方像微笑弧線', [
    { word: 'さくら', reading: 'sakura', meaning: '櫻花' },
    { word: 'さかな', reading: 'sakana', meaning: '魚' },
    { word: 'さんぽ', reading: 'sanpo', meaning: '散步' },
  ]),
  makeKana('し', 'shi', 'さ行', 'hiragana', '一筆直下再向右上方平滑彎起', [
    { word: 'しろ', reading: 'shiro', meaning: '白色／城堡' },
    { word: 'しごと', reading: 'shigoto', meaning: '工作' },
    { word: 'しんぶん', reading: 'shinbun', meaning: '報紙' },
  ]),
  makeKana('す', 'su', 'さ行', 'hiragana', '先橫，再豎下繞小圈收尾', [
    { word: 'すし', reading: 'sushi', meaning: '壽司' },
    { word: 'すき', reading: 'suki', meaning: '喜歡' },
    { word: 'すずしい', reading: 'suzushii', meaning: '涼爽的' },
  ]),
  makeKana('せ', 'se', 'さ行', 'hiragana', '先橫，右豎勾起，再寫左豎橫折', [
    { word: 'せかい', reading: 'sekai', meaning: '世界' },
    { word: 'せんせい', reading: 'sensei', meaning: '老師' },
    { word: 'せなか', reading: 'senaka', meaning: '背部' },
  ]),
  makeKana('そ', 'so', 'さ行', 'hiragana', '一筆連續折線後畫大彎勾', [
    { word: 'そら', reading: 'sora', meaning: '天空' },
    { word: 'そと', reading: 'soto', meaning: '外面' },
    { word: 'そば', reading: 'soba', meaning: '蕎麥麵／旁邊' },
  ]),

  makeKana('た', 'ta', 'た行', 'hiragana', '左邊十字斜豎，右邊像「こ」', [
    { word: 'たべる', reading: 'taberu', meaning: '吃' },
    { word: 'たまご', reading: 'tamago', meaning: '雞蛋' },
    { word: 'たのしい', reading: 'tanoshii', meaning: '開心的' },
  ]),
  makeKana('ち', 'chi', 'た行', 'hiragana', '橫過後往下繞出圓肚子的 5', [
    { word: 'ちず', reading: 'chizu', meaning: '地圖' },
    { word: 'ちいさい', reading: 'chiisai', meaning: '小的' },
    { word: 'ちかてつ', reading: 'chikatetsu', meaning: '地鐵' },
  ]),
  makeKana('つ', 'tsu', 'た行', 'hiragana', '一筆向右上方拱起再往左下收', [
    { word: 'つき', reading: 'tsuki', meaning: '月亮' },
    { word: 'つくえ', reading: 'tsukue', meaning: '書桌' },
    { word: 'つめたい', reading: 'tsumetai', meaning: '冰冷的' },
  ]),
  makeKana('て', 'te', 'た行', 'hiragana', '一筆右橫後彎向左下方', [
    { word: 'てがみ', reading: 'tegami', meaning: '信件' },
    { word: 'てんき', reading: 'tenki', meaning: '天氣' },
    { word: 'てぶくろ', reading: 'tebukuro', meaning: '手套' },
  ]),
  makeKana('と', 'to', 'た行', 'hiragana', '左斜短豎，右側畫大圓弧', [
    { word: 'とり', reading: 'tori', meaning: '小鳥' },
    { word: 'とけい', reading: 'tokei', meaning: '時鐘／手錶' },
    { word: 'ともだち', reading: 'tomodachi', meaning: '朋友' },
  ]),

  makeKana('な', 'na', 'な行', 'hiragana', '左上十字，右上點，右下打結', [
    { word: 'なつ', reading: 'natsu', meaning: '夏天' },
    { word: 'なまえ', reading: 'namae', meaning: '名字' },
    { word: 'なみだ', reading: 'namida', meaning: '眼淚' },
  ]),
  makeKana('に', 'ni', 'な行', 'hiragana', '左豎帶勾，右側上下兩小弧', [
    { word: 'にじ', reading: 'niji', meaning: '彩虹' },
    { word: 'にほん', reading: 'nihon', meaning: '日本' },
    { word: 'にく', reading: 'niku', meaning: '肉' },
  ]),
  makeKana('ぬ', 'nu', 'な行', 'hiragana', '先斜下，再大圈交錯最後打小結', [
    { word: 'ぬの', reading: 'nuno', meaning: '布料' },
    { word: 'ぬいぐるみ', reading: 'nuigurumi', meaning: '絨毛玩偶' },
    { word: 'ぬるい', reading: 'nurui', meaning: '溫的（不熱）' },
  ]),
  makeKana('ね', 'ne', 'な行', 'hiragana', '先左豎，再折繞一圈尾巴打結', [
    { word: 'ねこ', reading: 'neko', meaning: '貓咪' },
    { word: 'ねる', reading: 'neru', meaning: '睡覺' },
    { word: 'ねだん', reading: 'nedan', meaning: '價格' },
  ]),
  makeKana('の', 'no', 'な行', 'hiragana', '一筆順暢的圓渦，像「乃」的草書', [
    { word: 'のみもの', reading: 'nomimono', meaning: '飲料' },
    { word: 'のり', reading: 'nori', meaning: '海苔／膠水' },
    { word: 'のぼる', reading: 'noboru', meaning: '攀登' },
  ]),

  makeKana('は', 'ha', 'は行', 'hiragana', '左豎，右橫，再豎下打小結', [
    { word: 'はな', reading: 'hana', meaning: '花朵／鼻子' },
    { word: 'はる', reading: 'haru', meaning: '春天' },
    { word: 'はし', reading: 'hashi', meaning: '筷子／橋' },
  ]),
  makeKana('ひ', 'hi', 'は行', 'hiragana', '一筆像笑開的大嘴巴', [
    { word: 'ひかり', reading: 'hikari', meaning: '光芒' },
    { word: 'ひと', reading: 'hito', meaning: '人' },
    { word: 'ひこうき', reading: 'hikouki', meaning: '飛機' },
  ]),
  makeKana('ふ', 'fu', 'は行', 'hiragana', '頂點、中間彎弧，左右各一點', [
    { word: 'ふゆ', reading: 'fuyu', meaning: '冬天' },
    { word: 'ふね', reading: 'fune', meaning: '船' },
    { word: 'ふじさん', reading: 'fujisan', meaning: '富士山' },
  ]),
  makeKana('へ', 'he', 'は行', 'hiragana', '一筆像小山丘，左短右長', [
    { word: 'へや', reading: 'heya', meaning: '房間' },
    { word: 'へいわ', reading: 'heiwa', meaning: '和平' },
    { word: 'へた', reading: 'heta', meaning: '不擅長' },
  ]),
  makeKana('ほ', 'ho', 'は行', 'hiragana', '像「は」但右邊多一橫不出頭', [
    { word: 'ほし', reading: 'hoshi', meaning: '星星' },
    { word: 'ほん', reading: 'hon', meaning: '書本' },
    { word: 'ほっかいどう', reading: 'hokkaidou', meaning: '北海道' },
  ]),

  makeKana('ま', 'ma', 'ま行', 'hiragana', '兩橫後豎下打結', [
    { word: 'まち', reading: 'machi', meaning: '城鎮' },
    { word: 'まど', reading: 'mado', meaning: '窗戶' },
    { word: 'まいにち', reading: 'mainichi', meaning: '每天' },
  ]),
  makeKana('み', 'mi', 'ま行', 'hiragana', '橫折打結後向右滑，最後一撇', [
    { word: 'みず', reading: 'mizu', meaning: '水' },
    { word: 'みち', reading: 'michi', meaning: '道路' },
    { word: 'みかん', reading: 'mikan', meaning: '橘子' },
  ]),
  makeKana('む', 'mu', 'ま行', 'hiragana', '先橫，豎下繞小圈往右勾，加一點', [
    { word: 'むら', reading: 'mura', meaning: '村莊' },
    { word: 'むし', reading: 'mushi', meaning: '昆蟲' },
    { word: 'むずかしい', reading: 'muzukashii', meaning: '困難的' },
  ]),
  makeKana('め', 'me', 'ま行', 'hiragana', '像「ぬ」但結尾不打結', [
    { word: 'め', reading: 'me', meaning: '眼睛' },
    { word: 'めがね', reading: 'megane', meaning: '眼鏡' },
    { word: 'めずらしい', reading: 'mezurashii', meaning: '稀奇的' },
  ]),
  makeKana('も', 'mo', 'ま行', 'hiragana', '先寫彎勾主幹，再畫兩條橫筆', [
    { word: 'もり', reading: 'mori', meaning: '森林' },
    { word: 'もも', reading: 'momo', meaning: '水蜜桃' },
    { word: 'もち', reading: 'mochi', meaning: '麻糬' },
  ]),

  makeKana('や', 'ya', 'や行', 'hiragana', '圓弧、右上點，最後一筆斜下', [
    { word: 'やま', reading: 'yama', meaning: '山' },
    { word: 'やさい', reading: 'yasai', meaning: '蔬菜' },
    { word: 'やさしい', reading: 'yasashii', meaning: '溫柔的／簡單的' },
  ]),
  makeKana('ゆ', 'yu', 'や行', 'hiragana', '豎起繞一大圓，最後垂直穿過', [
    { word: 'ゆき', reading: 'yuki', meaning: '雪' },
    { word: 'ゆめ', reading: 'yume', meaning: '夢想' },
    { word: 'ゆうびんきょく', reading: 'yuubinkyoku', meaning: '郵局' },
  ]),
  makeKana('よ', 'yo', 'や行', 'hiragana', '先右邊短橫，再豎下打結', [
    { word: 'よる', reading: 'yoru', meaning: '夜晚' },
    { word: 'よむ', reading: 'yomu', meaning: '閱讀' },
    { word: 'よやく', reading: 'yoyaku', meaning: '預約' },
  ]),

  makeKana('ら', 'ra', 'ら行', 'hiragana', '上點後往下畫個大圓弧', [
    { word: 'らいねん', reading: 'rainen', meaning: '明年' },
    { word: 'らいしゅう', reading: 'raishuu', meaning: '下週' },
    { word: 'らく', reading: 'raku', meaning: '輕鬆' },
  ]),
  makeKana('り', 'ri', 'ら行', 'hiragana', '左短帶勾，右長微彎向下', [
    { word: 'りんご', reading: 'ringo', meaning: '蘋果' },
    { word: 'りょこう', reading: 'ryokou', meaning: '旅行' },
    { word: 'りょうり', reading: 'ryouri', meaning: '料理' },
  ]),
  makeKana('る', 'ru', 'ら行', 'hiragana', '像數字 3，尾端繞一個小圓結', [
    { word: 'るす', reading: 'rusu', meaning: '不在家' },
    { word: 'くる', reading: 'kuru', meaning: '來' },
    { word: 'みる', reading: 'miru', meaning: '看' },
  ]),
  makeKana('れ', 're', 'ら行', 'hiragana', '先左豎，再折繞向右下飛出', [
    { word: 'れきし', reading: 'rekishi', meaning: '歷史' },
    { word: 'れんしゅう', reading: 'renshuu', meaning: '練習' },
    { word: 'れいぞうこ', reading: 'reizouko', meaning: '冰箱' },
  ]),
  makeKana('ろ', 'ro', 'ら行', 'hiragana', '像「る」但尾端不打結', [
    { word: 'ろく', reading: 'roku', meaning: '六' },
    { word: 'ろうそく', reading: 'rousoku', meaning: '蠟燭' },
    { word: 'いろいろ', reading: 'iroiro', meaning: '各式各樣' },
  ]),

  makeKana('わ', 'wa', 'わ行', 'hiragana', '先左豎，再折繞成飽滿大圓弧', [
    { word: 'わたし', reading: 'watashi', meaning: '我' },
    { word: 'わさび', reading: 'wasabi', meaning: '芥末' },
    { word: 'わすれる', reading: 'wasureru', meaning: '忘記' },
  ]),
  makeKana('を', 'wo', 'わ行', 'hiragana', '先橫折勾，再從右側彎進左下', [
    { word: 'ほんをよむ', reading: 'hon wo yomu', meaning: '看書（助詞）' },
    { word: 'みずをのむ', reading: 'mizu wo nomu', meaning: '喝水（助詞）' },
    { word: 'うたをうたう', reading: 'uta wo utau', meaning: '唱歌（助詞）' },
  ]),
  makeKana('ん', 'n', 'わ行', 'hiragana', '一筆像手寫體的 h', [
    { word: 'ほん', reading: 'hon', meaning: '書本' },
    { word: 'でんわ', reading: 'denwa', meaning: '電話' },
    { word: 'おんせん', reading: 'onsen', meaning: '溫泉' },
  ]),
];

export const KATAKANA_LIST: KanaEntry[] = [
  makeKana('ア', 'a', 'ア行', 'katakana', '橫折撇，再從中間撇下', [
    { word: 'アイス', reading: 'aisu', meaning: '冰淇淋' },
    { word: 'アニメ', reading: 'anime', meaning: '動漫' },
    { word: 'アプリ', reading: 'apuri', meaning: '應用程式 App' },
  ]),
  makeKana('イ', 'i', 'ア行', 'katakana', '像中文「單人旁」亻', [
    { word: 'インク', reading: 'inku', meaning: '墨水' },
    { word: 'イベント', reading: 'ibento', meaning: '活動' },
    { word: 'インターネット', reading: 'intaanetto', meaning: '網際網路' },
  ]),
  makeKana('ウ', 'u', 'ア行', 'katakana', '頂點、左短豎，再橫折撇下', [
    { word: 'ウサギ', reading: 'usagi', meaning: '兔子' },
    { word: 'ウイスキー', reading: 'uisukii', meaning: '威士忌' },
    { word: 'ウイルス', reading: 'uirusu', meaning: '病毒' },
  ]),
  makeKana('エ', 'e', 'ア行', 'katakana', '像工字：上橫、中豎、下長橫', [
    { word: 'エネルギー', reading: 'enerugii', meaning: '能量' },
    { word: 'エレベーター', reading: 'erebeetaa', meaning: '電梯' },
    { word: 'エアコン', reading: 'eakon', meaning: '冷氣空調' },
  ]),
  makeKana('オ', 'o', 'ア行', 'katakana', '像才字：橫、豎勾、撇', [
    { word: 'オレンジ', reading: 'orenji', meaning: '柳橙' },
    { word: 'オンライン', reading: 'onrain', meaning: '線上' },
    { word: 'オフィス', reading: 'ofisu', meaning: '辦公室' },
  ]),

  makeKana('カ', 'ka', 'カ行', 'katakana', '就是稜角分明的「力」字', [
    { word: 'カメラ', reading: 'kamera', meaning: '相機' },
    { word: 'カレー', reading: 'karee', meaning: '咖哩' },
    { word: 'カフェ', reading: 'kafe', meaning: '咖啡廳' },
  ]),
  makeKana('キ', 'ki', 'カ行', 'katakana', '兩斜橫再穿一斜豎', [
    { word: 'キツネ', reading: 'kitsune', meaning: '狐狸' },
    { word: 'キッチン', reading: 'kitchin', meaning: '廚房' },
    { word: 'キャンプ', reading: 'kyanpu', meaning: '露營' },
  ]),
  makeKana('ク', 'ku', 'カ行', 'katakana', '短撇後橫折長撇，像夕字少一點', [
    { word: 'クラス', reading: 'kurasu', meaning: '班級' },
    { word: 'クッキー', reading: 'kukkii', meaning: '餅乾' },
    { word: 'クリスマス', reading: 'kurisumasu', meaning: '聖誕節' },
  ]),
  makeKana('ケ', 'ke', 'カ行', 'katakana', '短撇、橫，從橫線中央撇下', [
    { word: 'ケーキ', reading: 'keeki', meaning: '蛋糕' },
    { word: 'ゲーム', reading: 'geemu', meaning: '遊戲' },
    { word: 'ケチャップ', reading: 'kechappu', meaning: '番茄醬' },
  ]),
  makeKana('コ', 'ko', 'カ行', 'katakana', '橫折下來，底下補一橫', [
    { word: 'コーヒー', reading: 'koohii', meaning: '咖啡' },
    { word: 'コンビニ', reading: 'konbini', meaning: '便利商店' },
    { word: 'コップ', reading: 'koppu', meaning: '杯子' },
  ]),

  makeKana('サ', 'sa', 'サ行', 'katakana', '像草字頭：橫、左豎、右豎彎撇', [
    { word: 'サラダ', reading: 'sarada', meaning: '沙拉' },
    { word: 'サッカー', reading: 'sakkaa', meaning: '足球' },
    { word: 'サービス', reading: 'saabisu', meaning: '服務' },
  ]),
  makeKana('シ', 'shi', 'サ行', 'katakana', '左邊兩點由上往下，第三筆從左下往上挑！', [
    { word: 'シャツ', reading: 'shatsu', meaning: '襯衫' },
    { word: 'シャワー', reading: 'shawaa', meaning: '淋浴' },
    { word: 'システム', reading: 'shisutemu', meaning: '系統' },
  ]),
  makeKana('ス', 'su', 'サ行', 'katakana', '橫撇後，右下補一短捺', [
    { word: 'スイカ', reading: 'suika', meaning: '西瓜' },
    { word: 'スマホ', reading: 'sumaho', meaning: '智慧型手機' },
    { word: 'スポーツ', reading: 'supootsu', meaning: '運動' },
  ]),
  makeKana('セ', 'se', 'サ行', 'katakana', '橫勾後，左豎直下折向右', [
    { word: 'セーター', reading: 'seetaa', meaning: '毛衣' },
    { word: 'セット', reading: 'setto', meaning: '套餐／組合' },
    { word: 'セール', reading: 'seeru', meaning: '特賣促銷' },
  ]),
  makeKana('ソ', 'so', 'サ行', 'katakana', '左上短點，右側由上往左下長撇', [
    { word: 'ソファ', reading: 'sofa', meaning: '沙發' },
    { word: 'ソフト', reading: 'sofuto', meaning: '軟體／霜淇淋' },
    { word: 'ソース', reading: 'soosu', meaning: '醬汁' },
  ]),

  makeKana('タ', 'ta', 'タ行', 'katakana', '像中文「夕」字', [
    { word: 'タオル', reading: 'taoru', meaning: '毛巾' },
    { word: 'タクシー', reading: 'takushii', meaning: '計程車' },
    { word: 'タイム', reading: 'taimu', meaning: '時間' },
  ]),
  makeKana('チ', 'chi', 'タ行', 'katakana', '像「千」字：短撇、長橫、中豎撇', [
    { word: 'チーズ', reading: 'chiizu', meaning: '起司' },
    { word: 'チケット', reading: 'chiketto', meaning: '票券' },
    { word: 'チーム', reading: 'chiimu', meaning: '團隊' },
  ]),
  makeKana('ツ', 'tsu', 'タ行', 'katakana', '上方兩點並列，第三筆由右上往左下撇', [
    { word: 'ツアー', reading: 'tsuaa', meaning: '旅行團' },
    { word: 'ツール', reading: 'tsuuru', meaning: '工具' },
    { word: 'ツイッター', reading: 'tsuittaa', meaning: '社群推文' },
  ]),
  makeKana('テ', 'te', 'タ行', 'katakana', '上短橫、中長橫，中間往下撇', [
    { word: 'テスト', reading: 'tesuto', meaning: '測驗' },
    { word: 'テレビ', reading: 'terebi', meaning: '電視' },
    { word: 'テーブル', reading: 'teeburu', meaning: '桌子' },
  ]),
  makeKana('ト', 'to', 'タ行', 'katakana', '像「卜」字：先豎再右短點', [
    { word: 'トマト', reading: 'tomato', meaning: '番茄' },
    { word: 'トイレ', reading: 'toire', meaning: '洗手間' },
    { word: 'ドラマ', reading: 'dorama', meaning: '日劇／戲劇' },
  ]),

  makeKana('ナ', 'na', 'ナ行', 'katakana', '先長橫，再一撇微微向左彎', [
    { word: 'ナイフ', reading: 'naifu', meaning: '小刀' },
    { word: 'ナンバー', reading: 'nanbaa', meaning: '號碼' },
    { word: 'バナナ', reading: 'banana', meaning: '香蕉' },
  ]),
  makeKana('ニ', 'ni', 'ナ行', 'katakana', '像中文「二」字：上短下長', [
    { word: 'ニュース', reading: 'nyuusu', meaning: '新聞' },
    { word: 'ニックネーム', reading: 'nikkuneemu', meaning: '暱稱' },
    { word: 'スニーカー', reading: 'suniikaa', meaning: '運動鞋' },
  ]),
  makeKana('ヌ', 'nu', 'ナ行', 'katakana', '橫折長撇，再交叉一點捺', [
    { word: 'ヌードル', reading: 'nuudoru', meaning: '麵條' },
    { word: 'カヌー', reading: 'kanuu', meaning: '獨木舟' },
    { word: 'メニュー', reading: 'menyuu', meaning: '菜單' },
  ]),
  makeKana('ネ', 'ne', 'ナ行', 'katakana', '點、橫撇、豎、右下點', [
    { word: 'ネクタイ', reading: 'nekutai', meaning: '領帶' },
    { word: 'ネット', reading: 'netto', meaning: '網路' },
    { word: 'エネルギー', reading: 'enerugii', meaning: '能量' },
  ]),
  makeKana('ノ', 'no', 'ナ行', 'katakana', '一筆瀟灑的長撇', [
    { word: 'ノート', reading: 'nooto', meaning: '筆記本' },
    { word: 'ピアノ', reading: 'piano', meaning: '鋼琴' },
    { word: 'モノレール', reading: 'monoreeru', meaning: '單軌電車' },
  ]),

  makeKana('ハ', 'ha', 'ハ行', 'katakana', '像中文「八」字：左撇右捺', [
    { word: 'パン', reading: 'pan', meaning: '麵包' },
    { word: 'ハンバーガー', reading: 'hanbaagaa', meaning: '漢堡' },
    { word: 'バス', reading: 'basu', meaning: '公車' },
  ]),
  makeKana('ヒ', 'hi', 'ハ行', 'katakana', '先短橫，再豎彎橫折', [
    { word: 'ヒーロー', reading: 'hiiroo', meaning: '英雄' },
    { word: 'ヒント', reading: 'hinto', meaning: '提示' },
    { word: 'ピアノ', reading: 'piano', meaning: '鋼琴' },
  ]),
  makeKana('フ', 'fu', 'ハ行', 'katakana', '一筆橫折向左下撇出', [
    { word: 'フルーツ', reading: 'furuutsu', meaning: '水果' },
    { word: 'フォーク', reading: 'fooku', meaning: '叉子' },
    { word: 'プレゼント', reading: 'purezento', meaning: '禮物' },
  ]),
  makeKana('ヘ', 'he', 'ハ行', 'katakana', '跟平假名一樣像小山丘', [
    { word: 'ヘルメット', reading: 'herumetto', meaning: '安全帽' },
    { word: 'ペン', reading: 'pen', meaning: '原子筆' },
    { word: 'ベッド', reading: 'beddo', meaning: '床鋪' },
  ]),
  makeKana('ホ', 'ho', 'ハ行', 'katakana', '像木字變體：橫、豎勾、左點、右點', [
    { word: 'ホテル', reading: 'hoteru', meaning: '飯店' },
    { word: 'ホームページ', reading: 'hoomupeeji', meaning: '官方網站' },
    { word: 'ポイント', reading: 'pointo', meaning: '點數／重點' },
  ]),

  makeKana('マ', 'ma', 'マ行', 'katakana', '橫撇後，右下補一點', [
    { word: 'マップ', reading: 'mappu', meaning: '地圖' },
    { word: 'マスク', reading: 'masuku', meaning: '口罩' },
    { word: 'マンガ', reading: 'manga', meaning: '漫畫' },
  ]),
  makeKana('ミ', 'mi', 'マ行', 'katakana', '三條微微往右下傾的平行短畫', [
    { word: 'ミルク', reading: 'miruku', meaning: '牛奶' },
    { word: 'ミュージック', reading: 'myuujikku', meaning: '音樂' },
    { word: 'ミス', reading: 'misu', meaning: '失誤' },
  ]),
  makeKana('ム', 'mu', 'マ行', 'katakana', '撇折向右橫，最後右下點', [
    { word: 'ムード', reading: 'muudo', meaning: '氣氛' },
    { word: 'ハム', reading: 'hamu', meaning: '火腿' },
    { word: 'タイム', reading: 'taimu', meaning: '時間' },
  ]),
  makeKana('メ', 'me', 'マ行', 'katakana', '大長撇，中間交錯一短捺', [
    { word: 'メモ', reading: 'memo', meaning: '備忘錄' },
    { word: 'メール', reading: 'meeru', meaning: '電子郵件' },
    { word: 'メロン', reading: 'meron', meaning: '哈密瓜' },
  ]),
  makeKana('モ', 'mo', 'マ行', 'katakana', '兩橫後，中豎直下折向右', [
    { word: 'モンスター', reading: 'monsutaa', meaning: '怪獸' },
    { word: 'モデル', reading: 'moderu', meaning: '模特兒／模型' },
    { word: 'リモコン', reading: 'rimokon', meaning: '遙控器' },
  ]),

  makeKana('ヤ', 'ya', 'ヤ行', 'katakana', '橫折撇後，長斜豎穿過', [
    { word: 'ヤシ', reading: 'yashi', meaning: '椰子樹' },
    { word: 'イヤリング', reading: 'iyaringu', meaning: '耳環' },
    { word: 'タイヤ', reading: 'taiya', meaning: '輪胎' },
  ]),
  makeKana('ユ', 'yu', 'ヤ行', 'katakana', '橫折下來，底下畫一條更長的橫', [
    { word: 'ユニフォーム', reading: 'yunifoomu', meaning: '制服' },
    { word: 'ユーザー', reading: 'yuuzaa', meaning: '使用者' },
    { word: 'ユニーク', reading: 'yuniiku', meaning: '獨特的' },
  ]),
  makeKana('ヨ', 'yo', 'ヤ行', 'katakana', '像向右開口的 E（三條橫線）', [
    { word: 'ヨーグルト', reading: 'yooguruto', meaning: '優格' },
    { word: 'ヨガ', reading: 'yoga', meaning: '瑜珈' },
    { word: 'ヨーロッパ', reading: 'yooroppa', meaning: '歐洲' },
  ]),

  makeKana('ラ', 'ra', 'ラ行', 'katakana', '上短橫，下橫折長撇', [
    { word: 'ラーメン', reading: 'raamen', meaning: '拉麵' },
    { word: 'ラジオ', reading: 'rajio', meaning: '廣播電台' },
    { word: 'ランチ', reading: 'ranchi', meaning: '午餐' },
  ]),
  makeKana('リ', 'ri', 'ラ行', 'katakana', '左短豎，右長豎微撇', [
    { word: 'リズム', reading: 'rizumu', meaning: '節奏' },
    { word: 'リスト', reading: 'risuto', meaning: '清單' },
    { word: 'リラックス', reading: 'rirakkusu', meaning: '放鬆' },
  ]),
  makeKana('ル', 'ru', 'ラ行', 'katakana', '左撇，右豎提向上勾', [
    { word: 'ルール', reading: 'ruuru', meaning: '規則' },
    { word: 'ルーム', reading: 'ruumu', meaning: '房間' },
    { word: 'プール', reading: 'puuru', meaning: '游泳池' },
  ]),
  makeKana('レ', 're', 'ラ行', 'katakana', '一筆豎下再往右上挑起', [
    { word: 'レモン', reading: 'remon', meaning: '檸檬' },
    { word: 'レストラン', reading: 'resutoran', meaning: '餐廳' },
    { word: 'レベル', reading: 'reberu', meaning: '等級' },
  ]),
  makeKana('ロ', 'ro', 'ラ行', 'katakana', '工整的「口」字：左豎、橫折、底橫', [
    { word: 'ロボット', reading: 'robotto', meaning: '機器人' },
    { word: 'ロビー', reading: 'robii', meaning: '大廳' },
    { word: 'ログイン', reading: 'roguin', meaning: '登入' },
  ]),

  makeKana('ワ', 'wa', 'ワ行', 'katakana', '左短豎，再橫折長撇（無頂點）', [
    { word: 'ワイン', reading: 'wain', meaning: '紅酒' },
    { word: 'ワンピース', reading: 'wanpiisu', meaning: '洋裝' },
    { word: 'ワクワク', reading: 'wakuwaku', meaning: '興奮期待' },
  ]),
  makeKana('ヲ', 'wo', 'ワ行', 'katakana', '上橫、中短橫，再從右上撇下', [
    { word: 'ヲタク', reading: 'wotaku', meaning: '御宅族' },
    { word: 'ヲタ活', reading: 'wotakatsu', meaning: '追星／應援活動' },
    { word: 'アイヲコメテ', reading: 'ai wo komete', meaning: '滿懷愛意地' },
  ]),
  makeKana('ン', 'n', 'ワ行', 'katakana', '左上短點，第二筆從左下往右上挑！', [
    { word: 'リンゴ', reading: 'ringo', meaning: '蘋果' },
    { word: 'パソコン', reading: 'pasokon', meaning: '個人電腦' },
    { word: 'レストラン', reading: 'resutoran', meaning: '餐廳' },
  ]),
];
