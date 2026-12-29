import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookMarked, BookOpen, Cloud, Compass, HeartHandshake, PenTool } from 'lucide-react';
import { BattleView } from './components/BattleView';
import type { SyncState } from './components/CloudAccountCard';
import { KanaDojoView } from './components/KanaDojoView';
import { LoginScreen } from './components/LoginScreen';
import { MonsterParkView } from './components/MonsterParkView';
import { PlacementQuizModal } from './components/PlacementQuizModal';
import { ReviewAndSettingsView } from './components/ReviewAndSettingsView';
import { SyncConflictModal } from './components/SyncConflictModal';
import { VocabBankView } from './components/VocabBankView';
import { WorldMapView } from './components/WorldMapView';
import { ISLANDS, ISLAND_MAP, findChallengeById } from './data/curriculum';
import { MONSTER_MAP, getEvolutionInfo } from './data/monsters';
import {
  getCloudUser,
  isCloudConfigured,
  pullCloudSave,
  pushCloudSave,
  subscribeAuthState,
  type CloudUser,
} from './services/cloudSync';
import {
  addMonsterXp,
  createInitialSave,
  getDueSrsRecords,
  hasMeaningfulProgress,
  importSaveCode,
  loadSave,
  persistSave,
  recordSrsAttempt,
  unlockIslandAndPartner,
} from './services/storage';
import type { Challenge, IslandId, SaveData, StageDef } from './types/game';

type NavTab = 'map' | 'dojo' | 'vocab' | 'park' | 'review';

export const App: React.FC = () => {
  const [save, setSaveRaw] = useState<SaveData>(() => loadSave());
  const [tab, setTab] = useState<NavTab>('map');
  const [activeStage, setActiveStage] = useState<{
    stage: StageDef;
    isSrs: boolean;
  } | null>(null);
  const [placementTarget, setPlacementTarget] = useState<Exclude<IslandId, 'kana'> | null>(
    null
  );
  const [toast, setToast] = useState<string | null>(null);

  // Cloud sync state
  const [cloudUser, setCloudUser] = useState<CloudUser | null>(null);
  const [authChecking, setAuthChecking] = useState<boolean>(isCloudConfigured);
  const [guestMode, setGuestMode] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('kmq_guest_mode') === '1';
    } catch {
      return false;
    }
  });
  const [syncState, setSyncState] = useState<SyncState>('idle');
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);
  const [conflictCloudSave, setConflictCloudSave] = useState<SaveData | null>(null);

  const saveRef = useRef(save);
  saveRef.current = save;
  const skipNextAutoPushRef = useRef(false);
  const pushTimerRef = useRef<number | null>(null);

  // Wrapper that stamps updatedAt whenever user mutates game state
  const updateSave = useCallback((updater: (prev: SaveData) => SaveData) => {
    setSaveRaw((prev) => {
      const next = updater(prev);
      if (next === prev) return prev;
      return { ...next, updatedAt: Date.now() };
    });
  }, []);

  useEffect(() => {
    persistSave(save);
  }, [save]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((cur) => (cur === msg ? null : cur));
    }, 3000);
  }, []);

  // Reconcile local & cloud save upon login or manual sync
  const reconcileWithCloud = useCallback(
    async (user: CloudUser, isManual = false) => {
      if (!navigator.onLine) {
        setSyncState('offline');
        return;
      }
      setSyncState('syncing');
      const { row, error } = await pullCloudSave(user.id);
      if (error) {
        setSyncState('error');
        if (isManual) showToast(`雲端同步失敗：${error}`);
        return;
      }

      const local = saveRef.current;
      const localHasData = hasMeaningfulProgress(local);

      if (!row) {
        // First time syncing this account: upload local save (with nickname)
        const stamped: SaveData = {
          ...local,
          playerName: user.nickname || local.playerName,
          updatedAt: local.updatedAt || Date.now(),
        };
        skipNextAutoPushRef.current = true;
        setSaveRaw(stamped);
        const pushRes = await pushCloudSave(user.id, stamped, user.email);
        if (pushRes.ok) {
          setSyncState('synced');
          setLastSyncedAt(Date.now());
          if (isManual) showToast('已將本機進度備份到雲端！');
        } else {
          setSyncState('error');
        }
        return;
      }

      // Cloud save exists
      const cloud = row.save;
      if (!localHasData) {
        // Fresh device: load cloud save seamlessly
        skipNextAutoPushRef.current = true;
        setSaveRaw(cloud);
        setSyncState('synced');
        setLastSyncedAt(Date.now());
        showToast(`已載入 ${user.nickname} 的雲端存檔進度！`);
        return;
      }

      // If timestamps are within 2 seconds or identical progress, treat as already synced
      const timeDiff = Math.abs((local.updatedAt || 0) - (cloud.updatedAt || 0));
      if (timeDiff <= 2500) {
        setSyncState('synced');
        setLastSyncedAt(Date.now());
        if (isManual) showToast('本機與雲端進度已是最新一致！');
        return;
      }

      // Both have meaningful progress and differ -> ask player cleanly!
      setConflictCloudSave(cloud);
      setSyncState('idle');
    },
    [showToast]
  );

  // Initialize Supabase session on app startup
  useEffect(() => {
    if (!isCloudConfigured) {
      setAuthChecking(false);
      return;
    }
    let active = true;
    getCloudUser()
      .then((u) => {
        if (!active) return;
        if (u) {
          setCloudUser(u);
          reconcileWithCloud(u, false);
        }
      })
      .finally(() => {
        if (active) setAuthChecking(false);
      });
    const unsub = subscribeAuthState((u) => {
      if (!active) return;
      setCloudUser(u);
      if (!u) {
        setSyncState('idle');
        setConflictCloudSave(null);
      }
    });
    return () => {
      active = false;
      unsub();
    };
  }, [reconcileWithCloud]);

  // Debounced background auto-sync whenever save changes while signed in
  useEffect(() => {
    if (!cloudUser || conflictCloudSave) return;
    if (skipNextAutoPushRef.current) {
      skipNextAutoPushRef.current = false;
      return;
    }
    if (!save.updatedAt) return;

    if (!navigator.onLine) {
      setSyncState('offline');
      return;
    }

    if (pushTimerRef.current !== null) {
      window.clearTimeout(pushTimerRef.current);
    }
    setSyncState('syncing');
    pushTimerRef.current = window.setTimeout(async () => {
      const res = await pushCloudSave(cloudUser.id, saveRef.current, cloudUser.email);
      if (res.ok) {
        setSyncState('synced');
        setLastSyncedAt(Date.now());
      } else {
        setSyncState(navigator.onLine ? 'error' : 'offline');
      }
    }, 1500);

    return () => {
      if (pushTimerRef.current !== null) {
        window.clearTimeout(pushTimerRef.current);
      }
    };
  }, [save, cloudUser, conflictCloudSave]);

  // Auto-sync when device reconnects to the internet
  useEffect(() => {
    if (!cloudUser) return;
    const onOnline = async () => {
      if (conflictCloudSave) return;
      setSyncState('syncing');
      const res = await pushCloudSave(cloudUser.id, saveRef.current, cloudUser.email);
      if (res.ok) {
        setSyncState('synced');
        setLastSyncedAt(Date.now());
      }
    };
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [cloudUser, conflictCloudSave]);

  const dueSrs = useMemo(() => getDueSrsRecords(save), [save]);
  const starredCount = useMemo(
    () => Object.keys(save.starredVocab ?? {}).length,
    [save.starredVocab]
  );

  function handleToggleStarVocab(item: {
    word: string;
    reading: string;
    meaning: string;
    level: IslandId;
  }) {
    const key = item.word.trim();
    if (!key) return;
    const already = Boolean(saveRef.current.starredVocab?.[key]);
    updateSave((prev) => {
      const nextMap = { ...(prev.starredVocab ?? {}) };
      if (nextMap[key]) {
        delete nextMap[key];
      } else {
        nextMap[key] = {
          word: key,
          reading: item.reading,
          meaning: item.meaning,
          level: item.level,
          starredAt: Date.now(),
        };
      }
      return { ...prev, starredVocab: nextMap };
    });
    showToast(already ? `已將「${key}」移出星星備忘錄` : `⭐ 已將「${key}」加入星星備忘錄！`);
  }

  function handleUpdateStarNote(word: string, note: string) {
    updateSave((prev) => {
      const cur = prev.starredVocab?.[word];
      if (!cur) return prev;
      return {
        ...prev,
        starredVocab: {
          ...prev.starredVocab,
          [word]: { ...cur, note },
        },
      };
    });
    showToast('備忘筆記已儲存！');
  }
  const activePartner = MONSTER_MAP[save.activeMonsterId] ?? MONSTER_MAP.mochikana;
  const activePartnerState = save.monsters[activePartner.id] ?? {
    unlocked: true,
    level: 1,
    xp: 0,
    affection: 10,
  };
  const activeEvo = getEvolutionInfo(activePartner, activePartnerState.level);

  function handleToggleFurigana() {
    updateSave((prev) => ({ ...prev, showFurigana: !prev.showFurigana }));
  }

  function handleToggleAutoSpeak() {
    updateSave((prev) => ({ ...prev, autoSpeak: !prev.autoSpeak }));
  }

  function handleToggleSpeechSpeed() {
    updateSave((prev) => ({
      ...prev,
      speechSpeed: prev.speechSpeed === 'normal' ? 'slow' : 'normal',
    }));
  }

  function handleAttemptChallenge(challenge: Challenge, isCorrect: boolean) {
    if (!activeStage) return;
    updateSave((prev) => recordSrsAttempt(prev, activeStage.stage.id, challenge, isCorrect));
  }

  function handleCompleteStage(result: {
    stars: number;
    accuracy: number;
    snacksEarned: number;
    xpEarned: number;
  }) {
    if (!activeStage) return;
    const { stage, isSrs } = activeStage;

    updateSave((prev) => {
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
    updateSave((prev) =>
      unlockIslandAndPartner(prev, targetIslandId, island.partnerMonsterId)
    );
    setPlacementTarget(null);
    showToast(
      `🏆 跳級成功！解鎖 ${island.name} 並收服夥伴「${MONSTER_MAP[island.partnerMonsterId].name}」！`
    );
  }

  function handleFeedMonster(monsterId: string) {
    updateSave((prev) => {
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
    setSaveRaw({ ...parsed, updatedAt: Date.now() });
    return true;
  }

  async function handleChooseCloudConflict() {
    if (!conflictCloudSave) return;
    skipNextAutoPushRef.current = true;
    setSaveRaw(conflictCloudSave);
    setConflictCloudSave(null);
    setSyncState('synced');
    setLastSyncedAt(Date.now());
    showToast('已套用雲端存檔進度！');
  }

  async function handleChooseLocalConflict() {
    if (!cloudUser) return;
    setConflictCloudSave(null);
    const stamped = { ...saveRef.current, updatedAt: Date.now() };
    skipNextAutoPushRef.current = true;
    setSaveRaw(stamped);
    setSyncState('syncing');
    const res = await pushCloudSave(cloudUser.id, stamped, cloudUser.email);
    if (res.ok) {
      setSyncState('synced');
      setLastSyncedAt(Date.now());
      showToast('已用本機進度更新雲端存檔！');
    } else {
      setSyncState('error');
    }
  }

  const showLoginScreen = isCloudConfigured && !authChecking && !cloudUser && !guestMode;

  return (
    <div className="app-viewport">
      <div className="phone-shell">
        {authChecking ? (
          <div className="splash-screen">
            <img
              src="./assets/monster_mochikana.png"
              alt="載入中"
              className="splash-mascot bounce-gentle"
            />
            <div className="splash-title">假名小怪獸：日語冒險</div>
            <div className="splash-sub">正在讀取冒險存檔…</div>
          </div>
        ) : showLoginScreen ? (
          <LoginScreen
            onAuthSuccess={(u) => {
              setCloudUser(u);
              setGuestMode(false);
              try {
                sessionStorage.removeItem('kmq_guest_mode');
              } catch {
                // ignore
              }
              reconcileWithCloud(u, true);
            }}
            onContinueAsGuest={() => {
              setGuestMode(true);
              try {
                sessionStorage.setItem('kmq_guest_mode', '1');
              } catch {
                // ignore
              }
            }}
          />
        ) : activeStage ? (
          <BattleView
            stage={activeStage.stage}
            save={save}
            isSrsQuest={activeStage.isSrs}
            onToggleFurigana={handleToggleFurigana}
            onToggleSpeechSpeed={handleToggleSpeechSpeed}
            onToggleStar={handleToggleStarVocab}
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
                    假名小怪獸：日語冒險 <span className="ver-chip">v1.7.2</span>
                  </h1>
                  <div className="header-sub">
                    {activeEvo.current.badge} {activePartner.name} Lv.
                    {activePartnerState.level} ・ 連續 {save.streakDays} 天
                  </div>
                </div>
              </div>
              <div className="header-pills">
                {isCloudConfigured && (
                  <button
                    type="button"
                    className={`header-cloud-pill ${cloudUser ? syncState : 'guest'}`}
                    onClick={() => {
                      if (!cloudUser) {
                        setGuestMode(false);
                        try {
                          sessionStorage.removeItem('kmq_guest_mode');
                        } catch {
                          // ignore
                        }
                      } else {
                        setTab('review');
                      }
                    }}
                    title={cloudUser ? '雲端同步狀態' : '前往登入頁面'}
                  >
                    <Cloud size={13} />
                  </button>
                )}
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
                  starredVocab={save.starredVocab}
                  onToggleSpeed={handleToggleSpeechSpeed}
                  onToggleStar={handleToggleStarVocab}
                  onAudioHint={showToast}
                  onPracticeWriteSuccess={(char) =>
                    updateSave((prev) => ({
                      ...prev,
                      totalWrites: prev.totalWrites + 1,
                      masteredKana: { ...prev.masteredKana, [char]: true },
                    }))
                  }
                />
              )}
              {tab === 'vocab' && (
                <VocabBankView
                  starredVocab={save.starredVocab}
                  speechSpeed={save.speechSpeed}
                  onToggleSpeed={handleToggleSpeechSpeed}
                  onToggleStar={handleToggleStarVocab}
                  onUpdateStarNote={handleUpdateStarNote}
                  onAudioHint={showToast}
                />
              )}
              {tab === 'park' && (
                <MonsterParkView
                  save={save}
                  onSelectActive={(id) => {
                    updateSave((prev) => ({ ...prev, activeMonsterId: id }));
                    showToast(`已切換出戰夥伴為「${MONSTER_MAP[id].name}」！`);
                  }}
                  onFeedMonster={handleFeedMonster}
                />
              )}
              {tab === 'review' && (
                <ReviewAndSettingsView
                  save={save}
                  cloudUser={cloudUser}
                  syncState={syncState}
                  lastSyncedAt={lastSyncedAt}
                  onCloudAuthSuccess={(u) => {
                    setCloudUser(u);
                    reconcileWithCloud(u, true);
                  }}
                  onCloudSignedOut={() => {
                    setCloudUser(null);
                    setSyncState('idle');
                    setGuestMode(false);
                    try {
                      sessionStorage.removeItem('kmq_guest_mode');
                    } catch {
                      // ignore
                    }
                    showToast('已登出帳號，歡迎隨時再登入！');
                  }}
                  onManualSync={() => {
                    if (cloudUser) reconcileWithCloud(cloudUser, true);
                  }}
                  onStartSrsQuest={handleStartSrsQuest}
                  onToggleFurigana={handleToggleFurigana}
                  onToggleAutoSpeak={handleToggleAutoSpeak}
                  onToggleSpeechSpeed={handleToggleSpeechSpeed}
                  onAudioHint={showToast}
                  onImportSave={handleImportSave}
                  onResetSave={() => setSaveRaw({ ...createInitialSave(), updatedAt: Date.now() })}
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
                <Compass size={19} />
                <span>冒險地圖</span>
              </button>
              <button
                type="button"
                className={`nav-btn ${tab === 'dojo' ? 'active' : ''}`}
                onClick={() => setTab('dojo')}
              >
                <PenTool size={19} />
                <span>五十音</span>
              </button>
              <button
                type="button"
                className={`nav-btn ${tab === 'vocab' ? 'active' : ''}`}
                onClick={() => setTab('vocab')}
              >
                <div className="nav-icon-wrap">
                  <BookMarked size={19} />
                  {starredCount > 0 && (
                    <span className="nav-dot star-dot">{starredCount}</span>
                  )}
                </div>
                <span>單字庫</span>
              </button>
              <button
                type="button"
                className={`nav-btn ${tab === 'park' ? 'active' : ''}`}
                onClick={() => setTab('park')}
              >
                <HeartHandshake size={19} />
                <span>怪獸樂園</span>
              </button>
              <button
                type="button"
                className={`nav-btn ${tab === 'review' ? 'active' : ''}`}
                onClick={() => setTab('review')}
              >
                <div className="nav-icon-wrap">
                  <BookOpen size={19} />
                  {dueSrs.length > 0 && <span className="nav-dot">{dueSrs.length}</span>}
                </div>
                <span>存檔複習</span>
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

        {conflictCloudSave && (
          <SyncConflictModal
            localSave={save}
            cloudSave={conflictCloudSave}
            onChooseCloud={handleChooseCloudConflict}
            onChooseLocal={handleChooseLocalConflict}
          />
        )}

        {toast && <div className="toast-banner">{toast}</div>}
      </div>
    </div>
  );
};
