import React from 'react';
import { Cloud, Smartphone } from 'lucide-react';
import { summarizeSave } from '../services/storage';
import type { SaveData } from '../types/game';

interface SyncConflictModalProps {
  localSave: SaveData;
  cloudSave: SaveData;
  onChooseCloud: () => void;
  onChooseLocal: () => void;
}

function fmtTime(ms: number): string {
  if (!ms) return '尚無時間紀錄';
  return new Date(ms).toLocaleString('zh-TW', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const SyncConflictModal: React.FC<SyncConflictModalProps> = ({
  localSave,
  cloudSave,
  onChooseCloud,
  onChooseLocal,
}) => {
  const localSum = summarizeSave(localSave);
  const cloudSum = summarizeSave(cloudSave);

  return (
    <div className="modal-backdrop">
      <div className="modal-card conflict-modal">
        <div className="modal-header">
          <h3>發現本機與雲端存檔不同</h3>
        </div>
        <p className="panel-desc">
          你的本機與雲端帳號都有冒險紀錄，請選擇要保留哪一份進度（選擇後將立即同步）：
        </p>

        <div className="conflict-grid">
          <div className="conflict-box cloud">
            <div className="conflict-box-title">
              <Cloud size={16} /> 雲端進度
            </div>
            <ul>
              <li>已通關：<strong>{cloudSum.clearedCount}</strong> 關</li>
              <li>解鎖島嶼：<strong>{cloudSum.unlockedIslands}</strong> / 6</li>
              <li>成功手寫：<strong>{cloudSum.totalWrites}</strong> 次</li>
              <li>更新：{fmtTime(cloudSum.updatedAt)}</li>
            </ul>
            <button type="button" className="btn-primary" onClick={onChooseCloud}>
              使用雲端進度
            </button>
          </div>

          <div className="conflict-box local">
            <div className="conflict-box-title">
              <Smartphone size={16} /> 本機進度
            </div>
            <ul>
              <li>已通關：<strong>{localSum.clearedCount}</strong> 關</li>
              <li>解鎖島嶼：<strong>{localSum.unlockedIslands}</strong> / 6</li>
              <li>成功手寫：<strong>{localSum.totalWrites}</strong> 次</li>
              <li>更新：{fmtTime(localSum.updatedAt)}</li>
            </ul>
            <button type="button" className="btn-secondary" onClick={onChooseLocal}>
              用本機覆蓋雲端
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
