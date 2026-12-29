import React from 'react';
import { ArrowRight, Cloud, LogOut, Sparkles, Star, Trophy } from 'lucide-react';
import { ISLANDS } from '../data/curriculum';
import { KO_ISLANDS } from '../data/koCurriculum';
import type { CloudUser } from '../services/cloudSync';
import { hydrateKoSlice } from '../services/storage';
import type { IslandId, LearningLang, SaveData } from '../types/game';

interface LanguageSelectScreenProps {
  save: SaveData;
  cloudUser: CloudUser | null;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'error';
  onSelectLang: (lang: LearningLang) => void;
  onSignOut?: () => void;
}

function highestJaLabel(unlocked: IslandId[]): string {
  if (unlocked.includes('n1')) return 'N1 龍玉聖殿';
  if (unlocked.includes('n2')) return 'N2 雲海書閣';
  if (unlocked.includes('n3')) return 'N3 燈籠古鎮';
  if (unlocked.includes('n4')) return 'N4 翠葉森林';
  if (unlocked.includes('n5')) return 'N5 初芽之村';
  return '五十音島';
}

function highestKoLabel(unlocked: IslandId[]): string {
  if (unlocked.includes('n1')) return 'TOPIK 5–6 青龍雲殿';
  if (unlocked.includes('n2')) return 'TOPIK 4 龜甲書閣';
  if (unlocked.includes('n3')) return 'TOPIK 3 青松古鎮';
  if (unlocked.includes('n4')) return 'TOPIK 2 韓屋翠林';
  if (unlocked.includes('n5')) return 'TOPIK 1 初級一村';
  return '한글 韓文起點島';
}

export const LanguageSelectScreen: React.FC<LanguageSelectScreenProps> = ({
  save,
  cloudUser,
  syncStatus,
  onSelectLang,
  onSignOut,
}) => {
  const jaTotal = ISLANDS.reduce((s, i) => s + i.stages.length, 0);
  const jaCleared = Object.keys(save.clearedStages).length;
  const jaStars = Object.keys(save.starredVocab).length;

  const ko = hydrateKoSlice(save.ko);
  const koTotal = KO_ISLANDS.reduce((s, i) => s + i.stages.length, 0);
  const koCleared = Object.keys(ko.clearedStages).length;
  const koStars = Object.keys(ko.starredVocab).length;

  return (
    <div className="lang-hub-screen">
      {/* Top User Strip */}
      <div className="lang-hub-topbar">
        <div className="lang-hub-user">
          <span className="lang-hub-badge">
            <Cloud size={13} />
            {syncStatus === 'syncing'
              ? '同步中…'
              : syncStatus === 'error'
              ? '待重試'
              : '雲端已同步'}
          </span>
          <span className="lang-hub-name">
            {cloudUser?.nickname || save.playerName || '冒險者'}
          </span>
        </div>

        {cloudUser && onSignOut && (
          <button
            type="button"
            className="lang-hub-signout"
            onClick={onSignOut}
          >
            <LogOut size={14} /> 登出
          </button>
        )}
      </div>

      {/* Hero Header */}
      <div className="lang-hub-header">
        <div className="lang-hub-kicker">
          <Sparkles size={13} /> 雙語小怪獸冒險大廳
        </div>
        <h1 className="lang-hub-title">選擇今天要學習的語言</h1>
        <p className="lang-hub-sub">
          同一帳號保存雙語進度，進入後可隨時在頂部切換！
        </p>
      </div>

      {/* Two Language Adventure Cards */}
      <div className="lang-hub-cards">
        {/* Japanese Card */}
        <button
          type="button"
          className="lang-card lang-card-ja"
          onClick={() => onSelectLang('ja')}
        >
          <div
            className="lang-card-banner"
            style={{ backgroundImage: "url('./assets/bg_meadow.jpg')" }}
          >
            <div className="lang-card-banner-overlay" />
            <div className="lang-card-flag">🇯🇵 日本語</div>
            <img
              src="./assets/monster_mochikana.png"
              alt="麻糬假名獸"
              className="lang-card-sprite"
            />
          </div>

          <div className="lang-card-body">
            <div className="lang-card-head">
              <h2>日語冒險物語</h2>
              <span className="lang-card-tier">{highestJaLabel(save.unlockedIslands)}</span>
            </div>
            <p className="lang-card-desc">
              五十音（92 字手寫道場）→ JLPT N5～N1 全 {jaTotal} 關・KanjiVG 筆順與日語真人發音
            </p>

            <div className="lang-card-stats">
              <span>
                <Trophy size={13} /> 已通關 {jaCleared} / {jaTotal}
              </span>
              <span>
                <Star size={13} /> 星號單字 {jaStars}
              </span>
            </div>

            <div className="lang-card-cta ja">
              進入日語冒險 <ArrowRight size={16} />
            </div>
          </div>
        </button>

        {/* Korean Card */}
        <button
          type="button"
          className="lang-card lang-card-ko"
          onClick={() => onSelectLang('ko')}
        >
          <div
            className="lang-card-banner"
            style={{ backgroundImage: "url('./assets/bg_korean_meadow.svg')" }}
          >
            <div className="lang-card-banner-overlay" />
            <div className="lang-card-flag">🇰🇷 한국어</div>
            <img
              src="./assets/monster_tteokmon.svg"
              alt="彩虹年糕獸"
              className="lang-card-sprite"
            />
          </div>

          <div className="lang-card-body">
            <div className="lang-card-head">
              <h2>韓語冒險物語</h2>
              <span className="lang-card-tier ko">{highestKoLabel(ko.unlockedIslands)}</span>
            </div>
            <p className="lang-card-desc">
              韓文字母（40 字手寫道場）→ TOPIK 1～6 級全 {koTotal} 關・全音節筆順與韓語真人發音
            </p>

            <div className="lang-card-stats">
              <span>
                <Trophy size={13} /> 已通關 {koCleared} / {koTotal}
              </span>
              <span>
                <Star size={13} /> 星號單字 {koStars}
              </span>
            </div>

            <div className="lang-card-cta ko">
              進入韓語冒險 <ArrowRight size={16} />
            </div>
          </div>
        </button>
      </div>
    </div>
  );
};
