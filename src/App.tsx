import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Compass, HeartHandshake, PenTool } from 'lucide-react';
import { BattleView } from './components/BattleView';
import { KanaDojoView } from './components/KanaDojoView';
import { MonsterParkView } from './components/MonsterParkView';
import { PlacementQuizModal } from './components/PlacementQuizModal';
import { ReviewAndSettingsView } from './components/ReviewAndSettingsView';
import { WorldMapView } from './components/WorldMapView';
import { ISLANDS, ISLAND_MAP, findChallengeById } from './data/curriculum';
import { MONSTER_MAP, getEvolutionInfo } from './data/monsters';
import {
  addMonsterXp,
  createInitialSave,
  getDueSrsRecords,
  importSaveCode,
  loadSave,
  persistSave,
  recordSrsAttempt,
  unlockIslandAndPartner,
} from './services/storage';
import type { Challenge, IslandId, SaveData, StageDef } from './types/game';

type NavTab = 'map' | 'dojo' | 'park' | 'review';

export const App: React.FC = () => {
  const [save, setSave] = useState<SaveData>(() => loadSave());
  const [tab, setTab] = useState<NavTab>('map');
  const [activeStage, setActiveStage] = useState<{
    stage: StageDef;
    isSrs: boolean;
  } | null>(null);
  const [placementTarget, setPlacementTarget] = useState<Exclude<IslandId, 'kana'> | null>(
    null
  );
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    persistSave(save);
  }, [save]);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => {
      setToast((cur) => (cur === msg ? null : cur));
    }, 2800);
  }

  const dueSrs = useMemo(() => getDueSrsRecords(save), [save]);
  const activePartner = MONSTER_MAP[save.activeMonsterId] ?? MONSTER_MAP.mochikana;
  const activePartnerState = save.monsters[activePartner.id] ?? {
    unlocked: true,
    level: 1,
    xp: 0,
    affection: 10,
  };
  const activeEvo = getEvolutionInfo(activePartner, activePartnerState.level);

  function handleToggleFurigana() {
    setSave((prev) => ({ ...prev, showFurigana: !prev.showFurigana }));
  }

  function handleToggleAutoSpeak() {
    setSave((prev) => ({ ...prev, autoSpeak: !prev.autoSpeak }));
  }

  function handleToggleSpeechSpeed() {
    setSave((prev) => ({
      ...prev,
      speechSpeed: prev.speechSpeed === 'normal' ? 'slow' : 'normal',
    }));
  }

  function handleAttemptChallenge(challenge: Challenge, isCorrect: boolean) {
    if (!activeStage) return;
    setSave((prev) => recordSrsAttempt(prev, activeStage.stage.id, challenge, isCorrect));
  }

  function handleCompleteStage(result: {
    stars: number;
    accuracy: number;
    snacksEarned: number;
    xpEarned: number;
  }) {
    if (!activeStage) return;
    const { stage, isSrs } = activeStage;

    setSave((prev) => {
      let next: SaveData = {
        ...prev,
        snacks: prev.snacks + result.snacksEarned,
      };
      next = addMonsterXp(next, next.activeMonsterId, result.xpEarned, 6);

      if (!isSrs) {
        const oldClear = prev.clearedStages[stage.id];
        next = {
          ...next,
          clearedStages: {
            ...next.clearedStages,
            [stage.id]: {
              stars: Math.max(oldClear?.stars ?? 0, result.stars),
              bestAccuracy: Math.max(oldClear?.bestAccuracy ?? 0, result.accuracy),
              clearedAt: Date.now(),
            },
          },
        };

        // Check if player cleared at least 1 stage (or final stage) of this island to unlock next island
        const islandIdx = ISLANDS.findIndex((i) => i.id === stage.islandId);
        const island = ISLANDS[islandIdx];
        const nextIsland = ISLANDS[islandIdx + 1];
        if (island && nextIsland) {
          const lastStage = island.stages[island.stages.length - 1];
          const clearedFinal = Boolean(next.clearedStages[lastStage.id]);
          if (clearedFinal && !next.unlockedIslands.includes(nextIsland.id)) {
            next = unlockIslandAndPartner(
              next,
              nextIsland.id,
              nextIsland.partnerMonsterId
            );
            showToast(
              `🎉 新島嶼「${nextIsland.name}」與夥伴「${MONSTER_MAP[nextIsland.partnerMonsterId].name}」已解鎖！`
            );
          }
        }
      }
      return next;
    });
  }

  function handleStartSrsQuest() {
    const due = getDueSrsRecords(save);
    if (due.length === 0) {
      showToast('目前沒有待複習的錯題喔！');
      return;
    }
    const challenges: Challenge[] = [];
    for (const rec of due.slice(0, 5)) {
      const found = findChallengeById(rec.id);
      if (found) challenges.push(found.challenge);
    }
    if (challenges.length === 0) {
      showToast('目前沒有可載入的複習題目。');
      return;
    }
    const srsStage: StageDef = {
      id: 'srs-daily-quest',
      islandId: challenges[0].islandId,
      order: 0,
      title: '小怪獸的每日複習委託',
      subtitle: '把曾寫錯或待鞏固的題目再練熟一次！',
      enemyMonsterId: activePartner.id,
      enemyName: '健忘小雲怪',
      rewardSnacks: 3 + challenges.length,
      rewardXp: 45 + challenges.length * 10,
      challenges,
    };
    setActiveStage({ stage: srsStage, isSrs: true });
  }

  function handlePlacementPass(targetIslandId: Exclude<IslandId, 'kana'>) {
    const island = ISLAND_MAP[targetIslandId];
    setSave((prev) =>
      unlockIslandAndPartner(prev, targetIslandId, island.partnerMonsterId)
    );
    setPlacementTarget(null);
    showToast(
      `🏆 跳級成功！解鎖 ${island.name} 並收服夥伴「${MONSTER_MAP[island.partnerMonsterId].name}」！`
    );
  }

  function handleFeedMonster(monsterId: string) {
    setSave((prev) => {
      if (prev.snacks <= 0) return prev;
      const beforeLv = prev.monsters[monsterId]?.level ?? 1;
      let next: SaveData = { ...prev, snacks: prev.snacks - 1 };
      next = addMonsterXp(next, monsterId, 35, 8);
      const afterLv = next.monsters[monsterId]?.level ?? 1;
      if (afterLv > beforeLv) {
        const m = MONSTER_MAP[monsterId];
        showToast(`✨ ${m.name} 升到 Lv.${afterLv} 了！`);
      }
      return next;
    });
  }

  function handleImportSave(code: string): boolean {
    const parsed = importSaveCode(code);
    if (!parsed) return false;
    setSave(parsed);
    return true;
  }

  return (
    <div className="app-viewport">
      <div className="phone-shell">
        {activeStage ? (
          <BattleView
            stage={activeStage.stage}
            save={save}
            isSrsQuest={activeStage.isSrs}
            onToggleFurigana={handleToggleFurigana}
            onToggleSpeechSpeed={handleToggleSpeechSpeed}
            onAudioHint={showToast}
            onAttemptChallenge={handleAttemptChallenge}
            onCompleteStage={handleCompleteStage}
            onExit={() => setActiveStage(null)}
          />
        ) : (
          <>
            {/* App Top Header */}
            <header className="app-header">
              <div className="header-brand">
                <img
                  src={activePartner.sprite}
                  alt={activePartner.name}
                  className="header-avatar"
                />
                <div>
                  <h1 className="app-title">
                    假名小怪獸：日語冒險 <span className="ver-chip">v1.4 全105關</span>
                  </h1>
                  <div className="header-sub">
                    {activeEvo.current.badge} {activePartner.name} Lv.
                    {activePartnerState.level} ・ 連續 {save.streakDays} 天
                  </div>
                </div>
              </div>
              <div className="header-pills">
                <span className="snack-pill">🍡 {save.snacks}</span>
              </div>
            </header>

            {/* Main Content Tab */}
            <main className="app-main">
              {tab === 'map' && (
                <WorldMapView
                  save={save}
                  dueSrsCount={dueSrs.length}
                  onStartStage={(stage) => setActiveStage({ stage, isSrs: false })}
                  onOpenPlacement={(id) => setPlacementTarget(id)}
                  onStartSrsQuest={handleStartSrsQuest}
                />
              )}
              {tab === 'dojo' && (
                <KanaDojoView
                  autoSpeak={save.autoSpeak}
                  speechSpeed={save.speechSpeed}
                  masteredKana={save.masteredKana}
                  onToggleSpeed={handleToggleSpeechSpeed}
                  onAudioHint={showToast}
                  onPracticeWriteSuccess={(char) =>
                    setSave((prev) => ({
                      ...prev,
                      totalWrites: prev.totalWrites + 1,
                      masteredKana: { ...prev.masteredKana, [char]: true },
                    }))
                  }
                />
              )}
              {tab === 'park' && (
                <MonsterParkView
                  save={save}
                  onSelectActive={(id) => {
                    setSave((prev) => ({ ...prev, activeMonsterId: id }));
                    showToast(`已切換出戰夥伴為「${MONSTER_MAP[id].name}」！`);
                  }}
                  onFeedMonster={handleFeedMonster}
                />
              )}
              {tab === 'review' && (
                <ReviewAndSettingsView
                  save={save}
                  onStartSrsQuest={handleStartSrsQuest}
                  onToggleFurigana={handleToggleFurigana}
                  onToggleAutoSpeak={handleToggleAutoSpeak}
                  onToggleSpeechSpeed={handleToggleSpeechSpeed}
                  onAudioHint={showToast}
                  onImportSave={handleImportSave}
                  onResetSave={() => setSave(createInitialSave())}
                />
              )}
            </main>

            {/* Bottom Navigation Bar */}
            <nav className="bottom-nav" aria-label="主導覽">
              <button
                type="button"
                className={`nav-btn ${tab === 'map' ? 'active' : ''}`}
                onClick={() => setTab('map')}
              >
                <Compass size={20} />
                <span>冒險地圖</span>
              </button>
              <button
                type="button"
                className={`nav-btn ${tab === 'dojo' ? 'active' : ''}`}
                onClick={() => setTab('dojo')}
              >
                <PenTool size={20} />
                <span>五十音道場</span>
              </button>
              <button
                type="button"
                className={`nav-btn ${tab === 'park' ? 'active' : ''}`}
                onClick={() => setTab('park')}
              >
                <HeartHandshake size={20} />
                <span>怪獸樂園</span>
              </button>
              <button
                type="button"
                className={`nav-btn ${tab === 'review' ? 'active' : ''}`}
                onClick={() => setTab('review')}
              >
                <div className="nav-icon-wrap">
                  <BookOpen size={20} />
                  {dueSrs.length > 0 && <span className="nav-dot">{dueSrs.length}</span>}
                </div>
                <span>複習與存檔</span>
              </button>
            </nav>
          </>
        )}

        {placementTarget && (
          <PlacementQuizModal
            targetIslandId={placementTarget}
            speechSpeed={save.speechSpeed}
            onAudioHint={showToast}
            onPass={handlePlacementPass}
            onClose={() => setPlacementTarget(null)}
          />
        )}

        {toast && <div className="toast-banner">{toast}</div>}
      </div>
    </div>
  );
};
