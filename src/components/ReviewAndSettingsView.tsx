import React, { useState } from 'react';
import {
  BellRing,
  BookMarked,
  CheckCircle2,
  Copy,
  Download,
  Mic,
  RefreshCw,
  Upload,
} from 'lucide-react';
import { getSpeakingEngine } from '../services/speakingBridge';
import { exportSaveCode, getDueSrsRecords } from '../services/storage';
import type { CloudUser } from '../services/cloudSync';
import type { LearningLang, SaveData } from '../types/game';
import { CloudAccountCard, type SyncState } from './CloudAccountCard';
import { SpeakButton } from './SpeakButton';

interface ReviewAndSettingsViewProps {
  lang: LearningLang;
  save: SaveData;
  rootSave: SaveData;
  cloudUser: CloudUser | null;
  syncState: SyncState;
  lastSyncedAt: number | null;
  onCloudAuthSuccess: (user: CloudUser) => void;
  onCloudSignedOut: () => void;
  onManualSync: () => void;
  onStartSrsQuest: () => void;
  onToggleFurigana: () => void;
  onToggleAutoSpeak: () => void;
  onToggleSpeechSpeed: () => void;
  onAudioHint: (msg: string) => void;
  onImportSave: (code: string) => boolean;
  onResetSave: () => void;
}

export const ReviewAndSettingsView: React.FC<ReviewAndSettingsViewProps> = ({
  lang,
  save,
  rootSave,
  cloudUser,
  syncState,
  lastSyncedAt,
  onCloudAuthSuccess,
  onCloudSignedOut,
  onManualSync,
  onStartSrsQuest,
  onToggleFurigana,
  onToggleAutoSpeak,
  onToggleSpeechSpeed,
  onAudioHint,
  onImportSave,
  onResetSave,
}) => {
  const dueList = getDueSrsRecords(save);
  const allSrs = Object.values(save.srs).sort((a, b) => b.wrongCount - a.wrongCount);
  const [importText, setImportText] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const speakingEngine = getSpeakingEngine();
  const isKo = lang === 'ko';

  function handleCopyBackup() {
    const code = exportSaveCode(rootSave);
    navigator.clipboard?.writeText(code).catch(() => {});
    setImportText(code);
    setStatusMsg('已產生雙語離線存檔碼（含日語＋韓語進度並複製到剪貼簿）！');
  }

  function handleImport() {
    if (!importText.trim()) return;
    const ok = onImportSave(importText);
    setStatusMsg(ok ? '存檔碼還原成功！進度已更新。' : '存檔碼格式無效，請確認是否複製完整。');
  }

  return (
    <div className="page-scroll">
      <div className="section-header">
        <h2>{isKo ? '韓語複習委託與存檔' : '日語複習委託與存檔'}</h2>
        <span className="section-pill">離線可用</span>
      </div>

      {/* Cloud Account & Multi-device Auto-Sync */}
      <CloudAccountCard
        user={cloudUser}
        syncState={syncState}
        lastSyncedAt={lastSyncedAt}
        onAuthSuccess={onCloudAuthSuccess}
        onSignedOut={onCloudSignedOut}
        onManualSync={onManualSync}
      />

      {/* Stats Summary */}
      <div className="stats-cards">
        <div className="stat-box">
          <span className="stat-val">{save.totalWrites}</span>
          <span className="stat-lbl">{isKo ? '韓文手寫次數' : '日文手寫次數'}</span>
        </div>
        <div className="stat-box">
          <span className="stat-val">{save.totalReads}</span>
          <span className="stat-lbl">閱讀通關題數</span>
        </div>
        <div className="stat-box">
          <span className="stat-val">{save.unlockedIslands.length} / 6</span>
          <span className="stat-lbl">解鎖島嶼</span>
        </div>
      </div>

      {/* SRS Daily Monster Quest Card */}
      <div className="panel-card">
        <div className="panel-card-head">
          <BellRing size={18} color="#EC6A91" />
          <h3>SRS 間隔重複・每日怪獸複習委託</h3>
        </div>
        {dueList.length > 0 ? (
          <>
            <p className="panel-desc">
              小怪獸整理了 <strong>{dueList.length}</strong> 個待複習／曾寫錯的
              {isKo ? '韓文' : '日文'}題目，趁記憶還新鮮快來完成委託領取點心吧！
            </p>
            <div className="srs-chip-list">
              {dueList.slice(0, 8).map((item) => (
                <span key={item.id} className="srs-item-chip">
                  <strong>{item.label.slice(0, 8)}</strong>
                  {item.wrongCount > 0 && <small>錯 {item.wrongCount} 次</small>}
                </span>
              ))}
            </div>
            <button type="button" className="btn-primary" onClick={onStartSrsQuest}>
              接受怪獸複習委託（最多 5 題）
            </button>
          </>
        ) : (
          <div className="empty-srs">
            <CheckCircle2 size={28} color="#10B981" />
            <p>目前沒有待複習的錯題！去冒險地圖挑戰新關卡，遇上難字系統會自動幫你排入複習。</p>
          </div>
        )}
      </div>

      {/* Wrong-answer Notebook */}
      {allSrs.length > 0 && (
        <div className="panel-card">
          <div className="panel-card-head">
            <BookMarked size={18} color="#F59E0B" />
            <h3>學習紀錄與錯題本（{allSrs.length} 筆）</h3>
          </div>
          <div className="notebook-list">
            {allSrs.slice(0, 12).map((item) => (
              <div key={item.id} className="notebook-row">
                <span className="nb-label">{item.label.slice(0, 14)}</span>
                <span className="nb-meaning">{item.meaning}</span>
                <span className={`nb-badge ${item.wrongCount > 0 ? 'warn' : 'ok'}`}>
                  {item.wrongCount > 0 ? `錯 ${item.wrongCount}` : `連對 ${item.streak}`}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Learning Preferences */}
      <div className="panel-card">
        <div className="panel-card-head">
          <h3>學習偏好設定</h3>
        </div>
        <div className="setting-row">
          <div>
            <strong>
              {isKo
                ? '預設顯示韓文羅馬拼音注音'
                : '預設顯示漢字平假名注音（振り仮名）'}
            </strong>
            <p className="setting-sub">
              {isKo
                ? 'TOPIK 3～6 進階挑戰時可關閉羅馬音鍛鍊純韓文閱讀'
                : 'N3～N1 進階挑戰時可關閉注音鍛鍊純閱讀力'}
            </p>
          </div>
          <button
            type="button"
            className={`furigana-toggle ${save.showFurigana ? 'on' : ''}`}
            onClick={onToggleFurigana}
          >
            {save.showFurigana ? '開啟中' : '已關閉'}
          </button>
        </div>

        <div className="setting-divider" />

        <div className="setting-row">
          <div>
            <strong>切換新字時自動朗讀發音</strong>
            <p className="setting-sub">
              在手寫道場或戰鬥切換題目時自動唸一次{isKo ? '韓文' : '日文'}
            </p>
          </div>
          <button
            type="button"
            className={`furigana-toggle ${save.autoSpeak ? 'on' : ''}`}
            onClick={onToggleAutoSpeak}
          >
            {save.autoSpeak ? '開啟中' : '已關閉'}
          </button>
        </div>

        <div className="setting-divider" />

        <div className="setting-row">
          <div>
            <strong>{isKo ? '韓文發音語速' : '日文發音語速'}</strong>
            <p className="setting-sub">初學可切為「慢速 0.7x」聽清楚每個音節</p>
          </div>
          <button
            type="button"
            className={`furigana-toggle ${save.speechSpeed === 'slow' ? 'on' : ''}`}
            onClick={onToggleSpeechSpeed}
          >
            {save.speechSpeed === 'slow' ? '慢速 0.7x' : '正常 1.0x'}
          </button>
        </div>

        <div className="setting-test-audio">
          <SpeakButton
            text={
              isKo
                ? '안녕하세요! 함께 한국어를 공부해요.'
                : 'こんにちは！いっしょににほんごをべんきょうしましょう。'
            }
            speed={save.speechSpeed}
            lang={lang}
            label={
              isKo
                ? '測試韓文發音（안녕하세요）'
                : '測試日文發音（こんにちは）'
            }
            size="md"
            onHint={onAudioHint}
          />
          <span className="setting-sub">
            {isKo
              ? '已內建韓語真人離線神經語音包，離線也能聽見自然發音！'
              : '已內建日語真人離線神經語音包，離線也能聽見自然發音！'}
          </span>
        </div>
      </div>

      {/* Speaking Module Reserved Hook */}
      <div className="panel-card speaking-future-card">
        <div className="panel-card-head">
          <Mic size={18} color="#8B5CF6" />
          <h3>口說練習模組（預留擴充空間）</h3>
        </div>
        <p className="panel-desc">
          日語與韓語離線真人發音（TTS）皆已全面啟用！系統同時預留了
          <code>SpeakingChallenge</code> 與 <code>SpeakingEngine</code>（目前狀態：
          <strong>{speakingEngine.isAvailable ? '已啟用' : '待升級'}</strong>
          ），未來可直接擴充 Android 麥克風語音辨識與口說評分！
        </p>
      </div>

      {/* Offline Backup Export / Import */}
      <div className="panel-card">
        <div className="panel-card-head">
          <Download size={18} color="#3B82F6" />
          <h3>雙語離線存檔碼備份與還原</h3>
        </div>
        <p className="panel-desc">
          此備份碼會同時保存你的日語與韓語全部進度。換手機或重裝 App 前可隨時匯出備份。
        </p>
        <div className="backup-actions">
          <button type="button" className="btn-secondary" onClick={handleCopyBackup}>
            <Copy size={15} /> 匯出並複製存檔碼
          </button>
          <button type="button" className="btn-secondary" onClick={handleImport}>
            <Upload size={15} /> 還原貼上的存檔碼
          </button>
        </div>
        <textarea
          className="backup-textarea"
          rows={3}
          placeholder="點擊上方「匯出」取得存檔碼，或在此貼上 KMQ1:... 存檔碼還原"
          value={importText}
          onChange={(e) => setImportText(e.target.value)}
        />
        {statusMsg && <div className="backup-status">{statusMsg}</div>}

        <button
          type="button"
          className="btn-danger-ghost"
          onClick={() => {
            if (window.confirm('確定要清除所有雙語學習進度並重新開始嗎？')) {
              onResetSave();
              setStatusMsg('已重設為全新冒險存檔。');
            }
          }}
        >
          <RefreshCw size={14} /> 重設所有存檔進度
        </button>
      </div>
    </div>
  );
};
