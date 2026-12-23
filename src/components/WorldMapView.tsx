import React, { useState } from 'react';
import { BellRing, ChevronRight, Lock, Sparkles, Star, Unlock } from 'lucide-react';
import { ISLANDS } from '../data/curriculum';
import { MONSTER_MAP } from '../data/monsters';
import type { IslandDef, IslandId, SaveData, StageDef } from '../types/game';

interface WorldMapViewProps {
  save: SaveData;
  dueSrsCount: number;
  onStartStage: (stage: StageDef) => void;
  onOpenPlacement: (islandId: Exclude<IslandId, 'kana'>) => void;
  onStartSrsQuest: () => void;
}

export const WorldMapView: React.FC<WorldMapViewProps> = ({
  save,
  dueSrsCount,
  onStartStage,
  onOpenPlacement,
  onStartSrsQuest,
}) => {
  const [expandedIsland, setExpandedIsland] = useState<IslandId>(
    save.unlockedIslands[save.unlockedIslands.length - 1] ?? 'kana'
  );

  function getIslandProgress(island: IslandDef) {
    let earned = 0;
    let clearedCount = 0;
    const total = island.stages.length * 3;
    for (const st of island.stages) {
      const rec = save.clearedStages[st.id];
      if (rec) {
        earned += rec.stars;
        clearedCount += 1;
      }
    }
    return { earned, total, clearedCount, stageCount: island.stages.length };
  }

  return (
    <div className="page-scroll">
      {/* Daily SRS Monster Quest Banner */}
      {dueSrsCount > 0 && (
        <button type="button" className="srs-banner" onClick={onStartSrsQuest}>
          <div className="srs-banner-icon">
            <BellRing size={22} />
          </div>
          <div className="srs-banner-body">
            <div className="srs-banner-title">小怪獸的每日複習委託！</div>
            <div className="srs-banner-sub">
              有 <strong>{dueSrsCount}</strong> 個曾寫錯或待複習的日文題目，完成可領點心！
            </div>
          </div>
          <ChevronRight size={20} />
        </button>
      )}

      <div className="section-header">
        <h2>冒險世界地圖</h2>
        <span className="section-pill">從 0 開始 → N1</span>
      </div>

      <div className="island-list">
        {ISLANDS.map((island) => {
          const isUnlocked = save.unlockedIslands.includes(island.id);
          const isExpanded = expandedIsland === island.id;
          const partner = MONSTER_MAP[island.partnerMonsterId];
          const { earned, total, clearedCount, stageCount } = getIslandProgress(island);

          return (
            <div
              key={island.id}
              className={`island-card ${isUnlocked ? 'unlocked' : 'locked'} ${
                isExpanded ? 'expanded' : ''
              }`}
              style={{ '--island-theme': island.themeColor } as React.CSSProperties}
            >
              <div
                className="island-header"
                style={{ background: island.bgGradient }}
                onClick={() => setExpandedIsland(island.id)}
                role="button"
                tabIndex={0}
              >
                <div className="island-badge">{island.code}</div>
                <div className="island-meta">
                  <div className="island-title-row">
                    <h3>{island.name}</h3>
                    <span className="island-jp">{island.jpName}</span>
                  </div>
                  <p className="island-sub">{island.subtitle}</p>
                  <div className="island-stats-row">
                    {isUnlocked ? (
                      <>
                        <span className="star-pill">
                          <Star size={13} fill="#F59E0B" color="#F59E0B" />
                          {earned} / {total}
                        </span>
                        <span className="stage-count-pill">
                          {clearedCount}/{stageCount} 關
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="lock-pill">
                          <Lock size={12} /> 尚未解鎖
                        </span>
                        <span className="stage-count-pill">共 {stageCount} 關</span>
                      </>
                    )}
                    <span className="partner-tag">守護獸：{partner.name}</span>
                  </div>
                </div>
                <img
                  src={partner.sprite}
                  alt={partner.name}
                  className={`island-monster-thumb ${isUnlocked ? '' : 'silhouette'}`}
                />
              </div>

              {isExpanded && (
                <div className="island-body">
                  {isUnlocked ? (
                    <div className="stage-list">
                      {island.stages.map((stage) => {
                        const clear = save.clearedStages[stage.id];
                        const enemy = MONSTER_MAP[stage.enemyMonsterId];
                        return (
                          <button
                            key={stage.id}
                            type="button"
                            className={`stage-row ${clear ? 'cleared' : ''}`}
                            onClick={() => onStartStage(stage)}
                          >
                            <div className="stage-num">{stage.order}</div>
                            <div className="stage-info">
                              <div className="stage-title">{stage.title}</div>
                              <div className="stage-sub">{stage.subtitle}</div>
                            </div>
                            <div className="stage-right">
                              <div className="stage-stars">
                                {[1, 2, 3].map((n) => (
                                  <Star
                                    key={n}
                                    size={14}
                                    fill={clear && clear.stars >= n ? '#F59E0B' : 'none'}
                                    color={clear && clear.stars >= n ? '#F59E0B' : '#CBD5E1'}
                                  />
                                ))}
                              </div>
                              <span className="stage-go">
                                {enemy ? '出發' : '挑戰'} <ChevronRight size={14} />
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="locked-island-box">
                      <p>
                        通關前一座島嶼即可自然解鎖 <strong>{island.name}</strong>；
                        如果你已經有對應日文程度，也可以直接參加分級跳級測驗！
                      </p>
                      {island.id !== 'kana' && (
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={() =>
                            onOpenPlacement(island.id as Exclude<IslandId, 'kana'>)
                          }
                        >
                          <Unlock size={16} /> 參加 {island.code} 跳級測驗（4 題答對 3 題解鎖）
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="map-footer-tip">
        <Sparkles size={15} />
        <span>小提示：想把 46 個平假名＋46 個片假名全部練熟，可以隨時點下方「五十音道場」！</span>
      </div>
    </div>
  );
};
