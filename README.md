# 假名小怪獸：日語冒險物語 (Kana Monster Quest)

從 0 開始（五十音）一路挑戰到 JLPT N1 的日文讀寫互動 RPG Android 手機遊戲。

## 核心特色
- **6 大主題島嶼**：五十音島 → N5 初芽之村 → N4 翠葉森林 → N3 燈籠古鎮 → N2 雲海書閣 → N1 龍玉聖殿（支援跳級測驗解鎖）。
- **純手寫畫板＋離線筆順判定**：內建 169 個日文字（46 平假名 + 46 片假名 + N5～N1 核心漢字）的 KanjiVG 真實筆順向量資料，支援筆順動畫、描紅引導與寬容幾何判定。
- **情境閱讀＋點擊查詞＋注音開關**：支援漢字平假名注音（振り仮名）一鍵開關，點擊日文詞彙立即顯示解釋。
- **可愛小怪獸收服與進化**：餵食點心升級進化，每位夥伴都有專屬戰鬥輔助技能。
- **SRS 每日怪獸委託＋離線存檔碼**：自動收集錯題並安排間隔重複複習，支援匯出／匯入存檔碼備份。
- **口說練習 v2 預留架構**：已在 `src/types/game.ts` 與 `src/services/speakingBridge.ts` 預留 `SpeakingChallenge` 與 `SpeakingEngine` 介面。

## 本機開發預覽
```bash
npm install
npm run dev
```

## 取得 Android APK（免安裝 Android Studio）
1. 將本專案推送到你的 GitHub 儲存庫。
2. 到 GitHub 專案的 **Actions** 頁籤，觸發 **Build Android APK**。
3. 編譯完成後直接下載 `kana-monster-quest-android-apk` 壓縮檔中的 `app-debug.apk` 安裝到 Android 手機即可！

## 授權致謝
- 筆順向量資料來源：[KanjiVG](http://kanjivg.tagaini.net/) (CC BY-SA 3.0)
