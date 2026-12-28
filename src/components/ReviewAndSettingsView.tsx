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
import type { SaveData } from '../types/game';
import { CloudAccountCard, type SyncState } from './CloudAccountCard';
import { SpeakButton } from './SpeakButton';

interface ReviewAndSettingsViewProps {
  save: SaveData;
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
  save,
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

  function handleCopyBackup() {
    const code = exportSaveCode(save);
    navigator.clipboard?.writeText(code).catch(() => {});
    setImportText(code);
    setStatusMsg('已產生離線存檔碼（並複製到剪貼簿），可保存起來換手機還原！');
  }

  function handleImport() {
    if (!importText.trim()) return;
    const ok = onImportSave(importText);
    setStatusMsg(ok ? '存檔碼還原成功！進度已更新。' : '存檔碼格式無效，請確認是否複製完整。');
  }

  return (
    <div className="page-scroll">
      <div className="section-header">
        <h2>複習委託與存檔</h2>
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
          <span className="stat-lbl">成功手寫次數</span>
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
              小怪獸整理了 <strong>{dueList.length}</strong> 個待複習／曾寫錯的題目，趁記憶還新鮮快來完成委託領取點心吧！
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
            <strong>預設顯示漢字平假名注音（振り仮名）</strong>
            <p className="setting-sub">N3～N1 進階挑戰時可關閉注音鍛鍊純閱讀力</p>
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
            <p className="setting-sub">在手寫道場或戰鬥切換題目時自動唸一次日文</p>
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
            <strong>日文發音語速</strong>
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
            text="こんにちは！いっしょににほんごをべんきょうしましょう。"
            speed={save.speechSpeed}
            label="測試日文發音（こんにちは）"
            size="md"
            onHint={onAudioHint}
          />
          <span className="setting-sub">
            若手機無聲，請確認 Android 系統已下載「Google 日文文字轉語音」包。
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
          日文發音朗讀（TTS）已全面啟用！系統同時預留了
          <code>SpeakingChallenge</code> 與 <code>SpeakingEngine</code>（目前狀態：
          <strong>{speakingEngine.isAvailable ? '已啟用' : '待升級 v2'}</strong>
          ），未來可直接擴充 Android 麥克風語音辨識與口說評分！
        </p>
      </div>

      {/* Offline Backup Export / Import */}
      <div className="panel-card">
        <div className="panel-card-head">
          <Download size={18} color="#3B82F6" />
          <h3>離線存檔碼備份與還原</h3>
        </div>
        <p className="panel-desc">
          所有進度皆安全儲存在本機裝置中。換手機或重裝 App 前，可匯出存檔碼備份。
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
            if (window.confirm('確定要清除所有學習進度並重新開始嗎？')) {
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
