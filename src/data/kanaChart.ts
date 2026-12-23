export interface KanaEntry {
  char: string;
  romaji: string;
  row: string;
  script: 'hiragana' | 'katakana';
  hint: string;
  sampleWord: string;
  sampleReading: string;
  sampleMeaning: string;
}

export const HIRAGANA_LIST: KanaEntry[] = [
  { char: 'あ', romaji: 'a', row: 'あ行', script: 'hiragana', hint: '橫、豎、再畫一個大圓弧收尾', sampleWord: 'あさ', sampleReading: 'asa', sampleMeaning: '早晨' },
  { char: 'い', romaji: 'i', row: 'あ行', script: 'hiragana', hint: '左勾長、右筆短', sampleWord: 'いぬ', sampleReading: 'inu', sampleMeaning: '狗' },
  { char: 'う', romaji: 'u', row: 'あ行', script: 'hiragana', hint: '上面一點，下方畫彎弧', sampleWord: 'うみ', sampleReading: 'umi', sampleMeaning: '大海' },
  { char: 'え', romaji: 'e', row: 'あ行', script: 'hiragana', hint: '上點後一筆折回像「元」的草書', sampleWord: 'えき', sampleReading: 'eki', sampleMeaning: '車站' },
  { char: 'お', romaji: 'o', row: 'あ行', script: 'hiragana', hint: '先橫，再豎繞大圈，右上加一點', sampleWord: 'おちゃ', sampleReading: 'ocha', sampleMeaning: '茶' },

  { char: 'か', romaji: 'ka', row: 'か行', script: 'hiragana', hint: '像「力」字右側再加一點', sampleWord: 'かさ', sampleReading: 'kasa', sampleMeaning: '雨傘' },
  { char: 'き', romaji: 'ki', row: 'か行', script: 'hiragana', hint: '兩橫一斜豎，下方柔和收弧', sampleWord: 'き', sampleReading: 'ki', sampleMeaning: '樹木' },
  { char: 'く', romaji: 'ku', row: 'か行', script: 'hiragana', hint: '一筆完成的大於符號折線', sampleWord: 'くも', sampleReading: 'kumo', sampleMeaning: '雲朵' },
  { char: 'け', romaji: 'ke', row: 'か行', script: 'hiragana', hint: '左豎帶勾，右側橫豎微彎', sampleWord: 'けさ', sampleReading: 'kesa', sampleMeaning: '今天早上' },
  { char: 'こ', romaji: 'ko', row: 'か行', script: 'hiragana', hint: '上下兩筆呼應的弧線', sampleWord: 'こえ', sampleReading: 'koe', sampleMeaning: '聲音' },

  { char: 'さ', romaji: 'sa', row: 'さ行', script: 'hiragana', hint: '橫、斜豎，下方像微笑弧線', sampleWord: 'さくら', sampleReading: 'sakura', sampleMeaning: '櫻花' },
  { char: 'し', romaji: 'shi', row: 'さ行', script: 'hiragana', hint: '一筆直下再向右上方平滑彎起', sampleWord: 'しろ', sampleReading: 'shiro', sampleMeaning: '白色／城堡' },
  { char: 'す', romaji: 'su', row: 'さ行', script: 'hiragana', hint: '先橫，再豎下繞小圈收尾', sampleWord: 'すし', sampleReading: 'sushi', sampleMeaning: '壽司' },
  { char: 'せ', romaji: 'se', row: 'さ行', script: 'hiragana', hint: '先橫，右豎勾起，再寫左豎橫折', sampleWord: 'せかい', sampleReading: 'sekai', sampleMeaning: '世界' },
  { char: 'そ', romaji: 'so', row: 'さ行', script: 'hiragana', hint: '一筆連續折線後畫大彎勾', sampleWord: 'そら', sampleReading: 'sora', sampleMeaning: '天空' },

  { char: 'た', romaji: 'ta', row: 'た行', script: 'hiragana', hint: '左邊十字斜豎，右邊像「こ」', sampleWord: 'たべる', sampleReading: 'taberu', sampleMeaning: '吃' },
  { char: 'ち', romaji: 'chi', row: 'た行', script: 'hiragana', hint: '橫過後往下繞出圓肚子的 5', sampleWord: 'ちず', sampleReading: 'chizu', sampleMeaning: '地圖' },
  { char: 'つ', romaji: 'tsu', row: 'た行', script: 'hiragana', hint: '一筆向右上方拱起再往左下收', sampleWord: 'つき', sampleReading: 'tsuki', sampleMeaning: '月亮' },
  { char: 'て', romaji: 'te', row: 'た行', script: 'hiragana', hint: '一筆右橫後彎向左下方', sampleWord: 'てがみ', sampleReading: 'tegami', sampleMeaning: '信件' },
  { char: 'と', romaji: 'to', row: 'た行', script: 'hiragana', hint: '左斜短豎，右側畫大圓弧', sampleWord: 'とり', sampleReading: 'tori', sampleMeaning: '小鳥' },

  { char: 'な', romaji: 'na', row: 'な行', script: 'hiragana', hint: '左上十字，右上點，右下打結', sampleWord: 'なつ', sampleReading: 'natsu', sampleMeaning: '夏天' },
  { char: 'に', romaji: 'ni', row: 'な行', script: 'hiragana', hint: '左豎帶勾，右側上下兩小弧', sampleWord: 'にじ', sampleReading: 'niji', sampleMeaning: '彩虹' },
  { char: 'ぬ', romaji: 'nu', row: 'な行', script: 'hiragana', hint: '先斜下，再大圈交錯最後打小結', sampleWord: 'ぬの', sampleReading: 'nuno', sampleMeaning: '布料' },
  { char: 'ね', romaji: 'ne', row: 'な行', script: 'hiragana', hint: '先左豎，再折繞一圈尾巴打結', sampleWord: 'ねこ', sampleReading: 'neko', sampleMeaning: '貓咪' },
  { char: 'の', romaji: 'no', row: 'な行', script: 'hiragana', hint: '一筆順暢的圓渦，像「乃」的草書', sampleWord: 'のみもの', sampleReading: 'nomimono', sampleMeaning: '飲料' },

  { char: 'は', romaji: 'ha', row: 'は行', script: 'hiragana', hint: '左豎，右橫，再豎下打小結', sampleWord: 'はな', sampleReading: 'hana', sampleMeaning: '花朵' },
  { char: 'ひ', romaji: 'hi', row: 'は行', script: 'hiragana', hint: '一筆像笑開的大嘴巴', sampleWord: 'ひかり', sampleReading: 'hikari', sampleMeaning: '光芒' },
  { char: 'ふ', romaji: 'fu', row: 'は行', script: 'hiragana', hint: '頂點、中間彎弧，左右各一點', sampleWord: 'ふゆ', sampleReading: 'fuyu', sampleMeaning: '冬天' },
  { char: 'へ', romaji: 'he', row: 'は行', script: 'hiragana', hint: '一筆像小山丘，左短右長', sampleWord: 'へや', sampleReading: 'heya', sampleMeaning: '房間' },
  { char: 'ほ', romaji: 'ho', row: 'は行', script: 'hiragana', hint: '像「は」但右邊多一橫不出頭', sampleWord: 'ほし', sampleReading: 'hoshi', sampleMeaning: '星星' },

  { char: 'ま', romaji: 'ma', row: 'ま行', script: 'hiragana', hint: '兩橫後豎下打結', sampleWord: 'まち', sampleReading: 'machi', sampleMeaning: '城鎮' },
  { char: 'み', romaji: 'mi', row: 'ま行', script: 'hiragana', hint: '橫折打結後向右滑，最後一撇', sampleWord: 'みず', sampleReading: 'mizu', sampleMeaning: '水' },
  { char: 'む', romaji: 'mu', row: 'ま行', script: 'hiragana', hint: '先橫，豎下繞小圈往右勾，加一點', sampleWord: 'むら', sampleReading: 'mura', sampleMeaning: '村莊' },
  { char: 'め', romaji: 'me', row: 'ま行', script: 'hiragana', hint: '像「ぬ」但結尾不打結', sampleWord: 'め', sampleReading: 'me', sampleMeaning: '眼睛' },
  { char: 'も', romaji: 'mo', row: 'ま行', script: 'hiragana', hint: '先寫彎勾主幹，再畫兩條橫筆', sampleWord: 'もり', sampleReading: 'mori', sampleMeaning: '森林' },

  { char: 'や', romaji: 'ya', row: 'や行', script: 'hiragana', hint: '圓弧、右上點，最後一筆斜下', sampleWord: 'やま', sampleReading: 'yama', sampleMeaning: '山' },
  { char: 'ゆ', romaji: 'yu', row: 'や行', script: 'hiragana', hint: '豎起繞一大圓，最後垂直穿過', sampleWord: 'ゆき', sampleReading: 'yuki', sampleMeaning: '雪' },
  { char: 'よ', romaji: 'yo', row: 'や行', script: 'hiragana', hint: '先右邊短橫，再豎下打結', sampleWord: 'よる', sampleReading: 'yoru', sampleMeaning: '夜晚' },

  { char: 'ら', romaji: 'ra', row: 'ら行', script: 'hiragana', hint: '上點後往下畫個大圓弧', sampleWord: 'らいねん', sampleReading: 'rainen', sampleMeaning: '明年' },
  { char: 'り', romaji: 'ri', row: 'ら行', script: 'hiragana', hint: '左短帶勾，右長微彎向下', sampleWord: 'りんご', sampleReading: 'ringo', sampleMeaning: '蘋果' },
  { char: 'る', romaji: 'ru', row: 'ら行', script: 'hiragana', hint: '像數字 3，尾端繞一個小圓結', sampleWord: 'るす', sampleReading: 'rusu', sampleMeaning: '不在家' },
  { char: 'れ', romaji: 're', row: 'ら行', script: 'hiragana', hint: '先左豎，再折繞向右下飛出', sampleWord: 'れきし', sampleReading: 'rekishi', sampleMeaning: '歷史' },
  { char: 'ろ', romaji: 'ro', row: 'ら行', script: 'hiragana', hint: '像「る」但尾端不打結', sampleWord: 'ろく', sampleReading: 'roku', sampleMeaning: '六' },

  { char: 'わ', romaji: 'wa', row: 'わ行', script: 'hiragana', hint: '先左豎，再折繞成飽滿大圓弧', sampleWord: 'わたし', sampleReading: 'watashi', sampleMeaning: '我' },
  { char: 'を', romaji: 'wo', row: 'わ行', script: 'hiragana', hint: '先橫折勾，再從右側彎進左下', sampleWord: 'ほんをよむ', sampleReading: 'hon wo yomu', sampleMeaning: '看書（助詞）' },
  { char: 'ん', romaji: 'n', row: 'わ行', script: 'hiragana', hint: '一筆像手寫體的 h', sampleWord: 'ほん', sampleReading: 'hon', sampleMeaning: '書本' },
];

export const KATAKANA_LIST: KanaEntry[] = [
  { char: 'ア', romaji: 'a', row: 'ア行', script: 'katakana', hint: '橫折撇，再從中間撇下', sampleWord: 'アイス', sampleReading: 'aisu', sampleMeaning: '冰淇淋' },
  { char: 'イ', romaji: 'i', row: 'ア行', script: 'katakana', hint: '像中文「單人旁」亻', sampleWord: 'インク', sampleReading: 'inku', sampleMeaning: '墨水' },
  { char: 'ウ', romaji: 'u', row: 'ア行', script: 'katakana', hint: '頂點、左短豎，再橫折撇下', sampleWord: 'ウサギ', sampleReading: 'usagi', sampleMeaning: '兔子' },
  { char: 'エ', romaji: 'e', row: 'ア行', script: 'katakana', hint: '像工字：上橫、中豎、下長橫', sampleWord: 'エネルギー', sampleReading: 'enerugii', sampleMeaning: '能量' },
  { char: 'オ', romaji: 'o', row: 'ア行', script: 'katakana', hint: '像才字：橫、豎勾、撇', sampleWord: 'オレンジ', sampleReading: 'orenji', sampleMeaning: '柳橙' },

  { char: 'カ', romaji: 'ka', row: 'カ行', script: 'katakana', hint: '就是稜角分明的「力」字', sampleWord: 'カメラ', sampleReading: 'kamera', sampleMeaning: '相機' },
  { char: 'キ', romaji: 'ki', row: 'カ行', script: 'katakana', hint: '兩斜橫再穿一斜豎', sampleWord: 'キツネ', sampleReading: 'kitsune', sampleMeaning: '狐狸' },
  { char: 'ク', romaji: 'ku', row: 'カ行', script: 'katakana', hint: '短撇後橫折長撇，像夕字少一點', sampleWord: 'クラス', sampleReading: 'kurasu', sampleMeaning: '班級' },
  { char: 'ケ', romaji: 'ke', row: 'カ行', script: 'katakana', hint: '短撇、橫，從橫線中央撇下', sampleWord: 'ケーキ', sampleReading: 'keeki', sampleMeaning: '蛋糕' },
  { char: 'コ', romaji: 'ko', row: 'カ行', script: 'katakana', hint: '橫折下來，底下補一橫', sampleWord: 'コーヒー', sampleReading: 'koohii', sampleMeaning: '咖啡' },

  { char: 'サ', romaji: 'sa', row: 'サ行', script: 'katakana', hint: '像草字頭：橫、左豎、右豎彎撇', sampleWord: 'サラダ', sampleReading: 'sarada', sampleMeaning: '沙拉' },
  { char: 'シ', romaji: 'shi', row: 'サ行', script: 'katakana', hint: '左邊兩點由上往下，第三筆從左下往上挑！', sampleWord: 'シャツ', sampleReading: 'shatsu', sampleMeaning: '襯衫' },
  { char: 'ス', romaji: 'su', row: 'サ行', script: 'katakana', hint: '橫撇後，右下補一短捺', sampleWord: 'スイカ', sampleReading: 'suika', sampleMeaning: '西瓜' },
  { char: 'セ', romaji: 'se', row: 'サ行', script: 'katakana', hint: '橫勾後，左豎直下折向右', sampleWord: 'セーター', sampleReading: 'seetaa', sampleMeaning: '毛衣' },
  { char: 'ソ', romaji: 'so', row: 'サ行', script: 'katakana', hint: '左上短點，右側由上往左下長撇', sampleWord: 'ソファ', sampleReading: 'sofa', sampleMeaning: '沙發' },

  { char: 'タ', romaji: 'ta', row: 'タ行', script: 'katakana', hint: '像中文「夕」字', sampleWord: 'タオル', sampleReading: 'taoru', sampleMeaning: '毛巾' },
  { char: 'チ', romaji: 'chi', row: 'タ行', script: 'katakana', hint: '像「千」字：短撇、長橫、中豎撇', sampleWord: 'チーズ', sampleReading: 'chiizu', sampleMeaning: '起司' },
  { char: 'ツ', romaji: 'tsu', row: 'タ行', script: 'katakana', hint: '上方兩點並列，第三筆由右上往左下撇', sampleWord: 'ツアー', sampleReading: 'tsuaa', sampleMeaning: '旅行團' },
  { char: 'テ', romaji: 'te', row: 'タ行', script: 'katakana', hint: '上短橫、中長橫，中間往下撇', sampleWord: 'テスト', sampleReading: 'tesuto', sampleMeaning: '測驗' },
  { char: 'ト', romaji: 'to', row: 'タ行', script: 'katakana', hint: '像「卜」字：先豎再右短點', sampleWord: 'トマト', sampleReading: 'tomato', sampleMeaning: '番茄' },

  { char: 'ナ', romaji: 'na', row: 'ナ行', script: 'katakana', hint: '先長橫，再一撇微微向左彎', sampleWord: 'ナイフ', sampleReading: 'naifu', sampleMeaning: '小刀' },
  { char: 'ニ', romaji: 'ni', row: 'ナ行', script: 'katakana', hint: '像中文「二」字：上短下長', sampleWord: 'ニュース', sampleReading: 'nyuusu', sampleMeaning: '新聞' },
  { char: 'ヌ', romaji: 'nu', row: 'ナ行', script: 'katakana', hint: '橫折長撇，再交叉一點捺', sampleWord: 'ヌードル', sampleReading: 'nuudoru', sampleMeaning: '麵條' },
  { char: 'ネ', romaji: 'ne', row: 'ナ行', script: 'katakana', hint: '點、橫撇、豎、右下點', sampleWord: 'ネクタイ', sampleReading: 'nekutai', sampleMeaning: '領帶' },
  { char: 'ノ', romaji: 'no', row: 'ナ行', script: 'katakana', hint: '一筆瀟灑的長撇', sampleWord: 'ノート', sampleReading: 'nooto', sampleMeaning: '筆記本' },

  { char: 'ハ', romaji: 'ha', row: 'ハ行', script: 'katakana', hint: '像中文「八」字：左撇右捺', sampleWord: 'パン', sampleReading: 'pan', sampleMeaning: '麵包' },
  { char: 'ヒ', romaji: 'hi', row: 'ハ行', script: 'katakana', hint: '先短橫，再豎彎橫折', sampleWord: 'ヒーロー', sampleReading: 'hiiroo', sampleMeaning: '英雄' },
  { char: 'フ', romaji: 'fu', row: 'ハ行', script: 'katakana', hint: '一筆橫折向左下撇出', sampleWord: 'フルーツ', sampleReading: 'furuutsu', sampleMeaning: '水果' },
  { char: 'ヘ', romaji: 'he', row: 'ハ行', script: 'katakana', hint: '跟平假名一樣像小山丘', sampleWord: 'ヘルメット', sampleReading: 'herumetto', sampleMeaning: '安全帽' },
  { char: 'ホ', romaji: 'ho', row: 'ハ行', script: 'katakana', hint: '像木字變體：橫、豎勾、左點、右點', sampleWord: 'ホテル', sampleReading: 'hoteru', sampleMeaning: '飯店' },

  { char: 'マ', romaji: 'ma', row: 'マ行', script: 'katakana', hint: '橫撇後，右下補一點', sampleWord: 'マップ', sampleReading: 'mappu', sampleMeaning: '地圖' },
  { char: 'ミ', romaji: 'mi', row: 'マ行', script: 'katakana', hint: '三條微微往右下傾的平行短畫', sampleWord: 'ミルク', sampleReading: 'miruku', sampleMeaning: '牛奶' },
  { char: 'ム', romaji: 'mu', row: 'マ行', script: 'katakana', hint: '撇折向右橫，最後右下點', sampleWord: 'ムード', sampleReading: 'muudo', sampleMeaning: '氣氛' },
  { char: 'メ', romaji: 'me', row: 'マ行', script: 'katakana', hint: '大長撇，中間交錯一短捺', sampleWord: 'メモ', sampleReading: 'memo', sampleMeaning: '備忘錄' },
  { char: 'モ', romaji: 'mo', row: 'マ行', script: 'katakana', hint: '兩橫後，中豎直下折向右', sampleWord: 'モンスター', sampleReading: 'monsutaa', sampleMeaning: '怪獸' },

  { char: 'ヤ', romaji: 'ya', row: 'ヤ行', script: 'katakana', hint: '橫折撇後，長斜豎穿過', sampleWord: 'ヤシ', sampleReading: 'yashi', sampleMeaning: '椰子樹' },
  { char: 'ユ', romaji: 'yu', row: 'ヤ行', script: 'katakana', hint: '橫折下來，底下畫一條更長的橫', sampleWord: 'ユニフォーム', sampleReading: 'yunifoomu', sampleMeaning: '制服' },
  { char: 'ヨ', romaji: 'yo', row: 'ヤ行', script: 'katakana', hint: '像向右開口的 E（三條橫線）', sampleWord: 'ヨーグルト', sampleReading: 'yooguruto', sampleMeaning: '優格' },

  { char: 'ラ', romaji: 'ra', row: 'ラ行', script: 'katakana', hint: '上短橫，下橫折長撇', sampleWord: 'ラーメン', sampleReading: 'raamen', sampleMeaning: '拉麵' },
  { char: 'リ', romaji: 'ri', row: 'ラ行', script: 'katakana', hint: '左短豎，右長豎微撇', sampleWord: 'リズム', sampleReading: 'rizumu', sampleMeaning: '節奏' },
  { char: 'ル', romaji: 'ru', row: 'ラ行', script: 'katakana', hint: '左撇，右豎提向上勾', sampleWord: 'ルール', sampleReading: 'ruuru', sampleMeaning: '規則' },
  { char: 'レ', romaji: 're', row: 'ラ行', script: 'katakana', hint: '一筆豎下再往右上挑起', sampleWord: 'レモン', sampleReading: 'remon', sampleMeaning: '檸檬' },
  { char: 'ロ', romaji: 'ro', row: 'ラ行', script: 'katakana', hint: '工整的「口」字：左豎、橫折、底橫', sampleWord: 'ロボット', sampleReading: 'robotto', sampleMeaning: '機器人' },

  { char: 'ワ', romaji: 'wa', row: 'ワ行', script: 'katakana', hint: '左短豎，再橫折長撇（無頂點）', sampleWord: 'ワイン', sampleReading: 'wain', sampleMeaning: '紅酒' },
  { char: 'ヲ', romaji: 'wo', row: 'ワ行', script: 'katakana', hint: '上橫、中短橫，再從右上撇下', sampleWord: 'ヲタク', sampleReading: 'wotaku', sampleMeaning: '御宅族' },
  { char: 'ン', romaji: 'n', row: 'ワ行', script: 'katakana', hint: '左上短點，第二筆從左下往右上挑！', sampleWord: 'リンゴ', sampleReading: 'ringo', sampleMeaning: '蘋果' },
];
