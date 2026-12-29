import React from 'react';
import { Check, Cookie, Heart, Lock, Sparkles, Wand2 } from 'lucide-react';
import { KO_MONSTERS } from '../data/koMonsters';
import { KO_LEVEL_LABELS } from '../data/koVocabBank';
import { MONSTERS, getEvolutionInfo } from '../data/monsters';
import { LEVEL_LABELS } from '../data/vocabBank';
import { xpNeededForNextLevel } from '../services/storage';
import type { LearningLang, SaveData } from '../types/game';

interface MonsterParkViewProps {
  lang: LearningLang;
  save: SaveData;
  onSelectActive: (monsterId: string) => void;
  onFeedMonster: (monsterId: string) => void;
}

export const MonsterParkView: React.FC<MonsterParkViewProps> = ({
  lang,
  save,
  onSelectActive,
  onFeedMonster,
}) => {
  const monsters = lang === 'ko' ? KO_MONSTERS : MONSTERS;
  const levelLabels = lang === 'ko' ? KO_LEVEL_LABELS : LEVEL_LABELS;

  return (
    <div className="page-scroll">
      <div className="section-header">
        <h2>{lang === 'ko' ? '韓語怪獸夥伴樂園' : '日語怪獸夥伴樂園'}</h2>
        <span className="snack-pill">
          <Cookie size={14} /> 點心：{save.snacks}
        </span>
      </div>

      <p className="park-intro">
        通關冒險或解鎖新島嶼就能收服該區的小怪獸！餵食點心可提升等級、親密度並解鎖 3 階段可愛進化稱號。
      </p>

      <div className="monster-grid">
        {monsters.map((m) => {
          const st = save.monsters[m.id] ?? {
            unlocked: false,
            level: 1,
            xp: 0,
            affection: 0,
          };
          const isActive = save.activeMonsterId === m.id;
          const evo = getEvolutionInfo(m, st.level);
          const xpCap = xpNeededForNextLevel(st.level);
          const xpPct = Math.min(100, Math.round((st.xp / xpCap) * 100));

          return (
            <div
              key={m.id}
              className={`monster-card ${st.unlocked ? 'unlocked' : 'locked'} ${
                isActive ? 'active-partner' : ''
              }`}
              style={{ '--m-color': m.themeColor } as React.CSSProperties}
            >
              <div className="monster-card-top">
                <div className={`monster-avatar-ring evo-${evo.stageIndex}`}>
                  <img
                    src={m.sprite}
                    alt={m.name}
                    className={`monster-card-sprite ${st.unlocked ? '' : 'silhouette'}`}
                  />
                  {st.unlocked && (
                    <span className="evo-badge-chip">{evo.current.badge}</span>
                  )}
                </div>

                <div className="monster-card-info">
                  <div className="monster-name-row">
                    <h3>{m.name}</h3>
                    <span className="monster-jp">{m.jpName}</span>
                  </div>

                  {st.unlocked ? (
                    <>
                      <div className="evo-stage-label">
                        {evo.current.stageName} ・ Lv.{st.level}
                      </div>
                      <div className="xp-bar-wrap">
                        <div className="xp-bar-fill" style={{ width: `${xpPct}%` }} />
                      </div>
                      <div className="monster-mini-stats">
                        <span>
                          EXP {st.xp}/{xpCap}
                        </span>
                        <span>
                          <Heart size={12} fill="#F43F5E" color="#F43F5E" /> {st.affection}%
                        </span>
                      </div>
                      {evo.next && (
                        <div className="next-evo-hint">
                          Lv.{evo.next.minLevel} 進化 → {evo.next.badge} {evo.next.stageName}
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="monster-locked-hint">
                      <Lock size={13} /> 解鎖對應島嶼（{levelLabels[m.islandId]}）即可收服！
                    </div>
                  )}
                </div>
              </div>

              <p className="monster-personality">{m.personality}</p>

              <div className="monster-skill-box">
                <Wand2 size={14} />
                <div>
                  <strong>輔助技能：{m.helperSkill.name}</strong>
                  <span>{m.helperSkill.desc}</span>
                </div>
              </div>

              {st.unlocked && (
                <div className="monster-card-actions">
                  <button
                    type="button"
                    className={`btn-chip-action ${isActive ? 'selected' : ''}`}
                    onClick={() => onSelectActive(m.id)}
                    disabled={isActive}
                  >
                    {isActive ? (
                      <>
                        <Check size={14} /> 目前出戰中
                      </>
                    ) : (
                      <>
                        <Sparkles size={14} /> 設為出戰夥伴
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    className="btn-feed"
                    disabled={save.snacks <= 0}
                    onClick={() => onFeedMonster(m.id)}
                  >
                    🍡 餵點心 (+35 XP)
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
