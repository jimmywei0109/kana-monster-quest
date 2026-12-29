import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookMarked,
  BookOpen,
  Cloud,
  Compass,
  Globe,
  HeartHandshake,
  PenTool,
} from 'lucide-react';
import { BattleView } from './components/BattleView';
import type { SyncState } from './components/CloudAccountCard';
import { HangulDojoView } from './components/HangulDojoView';
import { KanaDojoView } from './components/KanaDojoView';
import { LanguageSelectScreen } from './components/LanguageSelectScreen';
import { LoginScreen } from './components/LoginScreen';
import { MonsterParkView } from './components/MonsterParkView';
import { PlacementQuizModal } from './components/PlacementQuizModal';
import { ReviewAndSettingsView } from './components/ReviewAndSettingsView';
import { SyncConflictModal } from './components/SyncConflictModal';
import { VocabBankView } from './components/VocabBankView';
import { WorldMapView } from './components/WorldMapView';
import { ISLANDS, ISLAND_MAP, findChallengeById } from './data/curriculum';
import { KO_ISLANDS, KO_ISLAND_MAP, findKoChallengeById } from './data/koCurriculum';
import { KO_MONSTER_MAP } from './data/koMonsters';
import { MONSTER_MAP, getEvolutionInfo } from './data/monsters';
import {
  getCloudUser,
  isCloudConfigured,
  pullCloudSave,
  pushCloudSave,
  signOutCloud,
  subscribeAuthState,
  type CloudUser,
} from './services/cloudSync';
import {
  addMonsterXp,
  applyLangSaveUpdate,
  createInitialSave,
  getDueSrsRecords,
  hasMeaningfulProgress,
  importSaveCode,
  loadSave,
  persistSave,
  projectLangSave,
  recordSrsAttempt,
  unlockIslandAndPartner,
} from './services/storage';
import { loadKoCoreAudioPack } from './services/ttsService';
import type {
  Challenge,
  IslandId,
  LearningLang,
  SaveData,
  StageDef,
} from './types/game';

type NavTab = 'map' | 'dojo' | 'vocab' | 'park' | 'review';

export const App: React.FC = () => {
  const [save, setSaveRaw] = useState<SaveData>(() => loadSave());
  const [selectedLang, setSelectedLang] = useState<LearningLang | null>(null);
  const [tab, setTab] = useState<NavTab>('map');
  const [activeStage, setActiveStage] = useState<{
    stage: StageDef;
    isSrs: boolean;
  } | null>(null);
  const [placementTarget, setPlacementTarget] = useState<Exclude<IslandId, 'kana'> | null>(
    null
  );
  const [toast, setToast] = useState<string | null>(null);

  // Cloud sync state (Guest mode removed: login required when Supabase is configured)
  const [cloudUser, setCloudUser] = useState<CloudUser | null>(null);
  const [authChecking, setAuthChecking] = useState<boolean>(isCloudConfigured);
  const [syncState, setSyncState] = useState<SyncState>('idle');
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);
  const [conflictCloudSave, setConflictCloudSave] = useState<SaveData | null>(null);

  const saveRef = useRef(save);
  saveRef.current = save;
  const skipNextAutoPushRef = useRef(false);
  const pushTimerRef = useRef<number | null>(null);

  const activeLang: LearningLang = selectedLang ?? 'ja';
  const langSave = useMemo(() => projectLangSave(save, activeLang), [save, activeLang]);
  const langSaveRef = useRef(langSave);
  langSaveRef.current = langSave;

  // Wrapper that stamps updatedAt whenever user mutates game state for the active language
  const updateLangSave = useCallback(
    (updater: (prev: SaveData) => SaveData) => {
      setSaveRaw((prev) => {
        const next = applyLangSaveUpdate(prev, activeLang, updater);
        if (next === prev) return prev;
        return { ...next, updatedAt: Date.now() };
      });
    },
    [activeLang]
  );

  useEffect(() => {
    persistSave(save);
  }, [save]);

  useEffect(() => {
    if (selectedLang === 'ko') {
      loadKoCoreAudioPack().catch(() => {});
    }
  }, [selectedLang]);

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

      const cloud = row.save;
      if (!localHasData) {
        skipNextAutoPushRef.current = true;
        setSaveRaw(cloud);
        setSyncState('synced');
        setLastSyncedAt(Date.now());
        showToast(`已載入 ${user.nickname} 的雙語雲端存檔進度！`);
        return;
      }

      const timeDiff = Math.abs((local.updatedAt || 0) - (cloud.updatedAt || 0));
      if (timeDiff <= 2500) {
        setSyncState('synced');
        setLastSyncedAt(Date.now());
        if (isManual) showToast('本機與雲端進度已是最新一致！');
        return;
      }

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
        setSelectedLang(null);
        setActiveStage(null);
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

  const islands = activeLang === 'ko' ? KO_ISLANDS : ISLANDS;
  const islandMap = activeLang === 'ko' ? KO_ISLAND_MAP : ISLAND_MAP;
  const monsterMap = activeLang === 'ko' ? KO_MONSTER_MAP : MONSTER_MAP;
  const fallbackMonster = activeLang === 'ko' ? KO_MONSTER_MAP.tteokmon : MONSTER_MAP.mochikana;

  const dueSrs = useMemo(() => getDueSrsRecords(langSave), [langSave]);
  const starredCount = useMemo(
    () => Object.keys(langSave.starredVocab ?? {}).length,
    [langSave.starredVocab]
  );

  function handleToggleStarVocab(item: {
    word: string;
    reading: string;
    meaning: string;
    level: IslandId;
  }) {
    const key = item.word.trim();
    if (!key) return;
    const already = Boolean(langSaveRef.current.starredVocab?.[key]);
    updateLangSave((prev) => {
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
    updateLangSave((prev) => {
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

  const activePartner = monsterMap[langSave.activeMonsterId] ?? fallbackMonster;
  const activePartnerState = langSave.monsters[activePartner.id] ?? {
    unlocked: true,
    level: 1,
    xp: 0,
    affection: 10,
  };
  const activeEvo = getEvolutionInfo(activePartner, activePartnerState.level);

  function handleToggleFurigana() {
    updateLangSave((prev) => ({ ...prev, showFurigana: !prev.showFurigana }));
  }

  function handleToggleAutoSpeak() {
    updateLangSave((prev) => ({ ...prev, autoSpeak: !prev.autoSpeak }));
  }

  function handleToggleSpeechSpeed() {
    updateLangSave((prev) => ({
      ...prev,
      speechSpeed: prev.speechSpeed === 'normal' ? 'slow' : 'normal',
    }));
  }

  function handleAttemptChallenge(challenge: Challenge, isCorrect: boolean) {
    if (!activeStage) return;
    updateLangSave((prev) =>
      recordSrsAttempt(prev, activeStage.stage.id, challenge, isCorrect)
    );
  }

  function handleCompleteStage(result: {
    stars: number;
    accuracy: number;
    snacksEarned: number;
    xpEarned: number;
  }) {
    if (!activeStage) return;
    const { stage, isSrs } = activeStage;

    updateLangSave((prev) => {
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

        const islandIdx = islands.findIndex((i) => i.id === stage.islandId);
        const island = islands[islandIdx];
        const nextIsland = islands[islandIdx + 1];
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
              `🎉 新島嶼「${nextIsland.name}」與夥伴「${monsterMap[nextIsland.partnerMonsterId].name}」已解鎖！`
            );
          }
        }
      }
      return next;
    });
  }

  function handleStartSrsQuest() {
    const due = getDueSrsRecords(langSave);
    if (due.length === 0) {
      showToast('目前沒有待複習的錯題喔！');
      return;
    }
    const finder = activeLang === 'ko' ? findKoChallengeById : findChallengeById;
    const challenges: Challenge[] = [];
    for (const rec of due.slice(0, 5)) {
      const found = finder(rec.id);
      if (found) challenges.push(found.challenge);
    }
    if (challenges.length === 0) {
      showToast('目前沒有可載入的複習題目。');
      return;
    }
    const srsStage: StageDef = {
      id: `${activeLang}-srs-daily-quest`,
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
    const island = islandMap[targetIslandId];
    updateLangSave((prev) =>
      unlockIslandAndPartner(prev, targetIslandId, island.partnerMonsterId)
    );
    setPlacementTarget(null);
    showToast(
      `🏆 跳級成功！解鎖 ${island.name} 並收服夥伴「${monsterMap[island.partnerMonsterId].name}」！`
    );
  }

  function handleFeedMonster(monsterId: string) {
    updateLangSave((prev) => {
      if (prev.snacks <= 0) return prev;
      const beforeLv = prev.monsters[monsterId]?.level ?? 1;
      let next: SaveData = { ...prev, snacks: prev.snacks - 1 };
      next = addMonsterXp(next, monsterId, 35, 8);
      const afterLv = next.monsters[monsterId]?.level ?? 1;
      if (afterLv > beforeLv) {
        const m = monsterMap[monsterId];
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

  async function handleSignOut() {
    await signOutCloud();
    setCloudUser(null);
    setSyncState('idle');
    setSelectedLang(null);
    setActiveStage(null);
    showToast('已登出帳號，歡迎隨時再登入！');
  }

  const showLoginScreen = isCloudConfigured && !authChecking && !cloudUser;
  const showLanguageHub = !authChecking && !showLoginScreen && selectedLang === null;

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
            <div className="splash-title">小怪獸語文冒險</div>
            <div className="splash-sub">正在讀取雙語冒險存檔…</div>
          </div>
        ) : showLoginScreen ? (
          <LoginScreen
            onAuthSuccess={(u) => {
              setCloudUser(u);
              setSelectedLang(null);
              reconcileWithCloud(u, true);
            }}
          />
        ) : showLanguageHub ? (
          <LanguageSelectScreen
            save={save}
            cloudUser={cloudUser}
            syncStatus={
              syncState === 'syncing'
                ? 'syncing'
                : syncState === 'error' || syncState === 'offline'
                ? 'error'
                : syncState === 'synced'
                ? 'synced'
                : 'idle'
            }
            onSelectLang={(lang) => {
              setSelectedLang(lang);
              setTab('map');
              setActiveStage(null);
            }}
            onSignOut={cloudUser ? handleSignOut : undefined}
          />
        ) : activeStage ? (
          <BattleView
            lang={activeLang}
            stage={activeStage.stage}
            save={langSave}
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
              <div className="header-top-row">
                <button
                  type="button"
                  className={`header-back-hub-btn ${activeLang}`}
                  onClick={() => setSelectedLang(null)}
                >
                  <ArrowLeft size={13} />
                  <Globe size={13} />
                  <span>返回語言大廳（切換日／韓）</span>
                </button>
                <div className="header-pills">
                  {isCloudConfigured && (
                    <button
                      type="button"
                      className={`header-cloud-pill ${syncState}`}
                      onClick={() => setTab('review')}
                      title="雲端同步狀態"
                    >
                      <Cloud size={13} />
                    </button>
                  )}
                  <span className="snack-pill">🍡 {langSave.snacks}</span>
                </div>
              </div>

              <div className="header-brand">
                <img
                  src={activePartner.sprite}
                  alt={activePartner.name}
                  className="header-avatar"
                />
                <div className="header-brand-text">
                  <h1 className="app-title">
                    {activeLang === 'ko' ? '🇰🇷 韓語小怪獸冒險' : '🇯🇵 日語小怪獸冒險'}{' '}
                    <span className="ver-chip">v2.0</span>
                  </h1>
                  <div className="header-sub">
                    {activeEvo.current.badge} {activePartner.name} Lv.
                    {activePartnerState.level} ・ 連續 {langSave.streakDays} 天
                  </div>
                </div>
              </div>
            </header>

            {/* Main Content Tab */}
            <main className="app-main">
              {tab === 'map' && (
                <WorldMapView
                  lang={activeLang}
                  save={langSave}
                  dueSrsCount={dueSrs.length}
                  onStartStage={(stage) => setActiveStage({ stage, isSrs: false })}
                  onOpenPlacement={(id) => setPlacementTarget(id)}
                  onStartSrsQuest={handleStartSrsQuest}
                />
              )}
              {tab === 'dojo' &&
                (activeLang === 'ko' ? (
                  <HangulDojoView
                    autoSpeak={langSave.autoSpeak}
                    speechSpeed={langSave.speechSpeed}
                    masteredKana={langSave.masteredKana}
                    starredVocab={langSave.starredVocab}
                    onToggleSpeed={handleToggleSpeechSpeed}
                    onToggleStar={handleToggleStarVocab}
                    onAudioHint={showToast}
                    onPracticeWriteSuccess={(char) =>
                      updateLangSave((prev) => ({
                        ...prev,
                        totalWrites: prev.totalWrites + 1,
                        masteredKana: { ...prev.masteredKana, [char]: true },
                      }))
                    }
                  />
                ) : (
                  <KanaDojoView
                    autoSpeak={langSave.autoSpeak}
                    speechSpeed={langSave.speechSpeed}
                    masteredKana={langSave.masteredKana}
                    starredVocab={langSave.starredVocab}
                    onToggleSpeed={handleToggleSpeechSpeed}
                    onToggleStar={handleToggleStarVocab}
                    onAudioHint={showToast}
                    onPracticeWriteSuccess={(char) =>
                      updateLangSave((prev) => ({
                        ...prev,
                        totalWrites: prev.totalWrites + 1,
                        masteredKana: { ...prev.masteredKana, [char]: true },
                      }))
                    }
                  />
                ))}
              {tab === 'vocab' && (
                <VocabBankView
                  lang={activeLang}
                  starredVocab={langSave.starredVocab}
                  speechSpeed={langSave.speechSpeed}
                  onToggleSpeed={handleToggleSpeechSpeed}
                  onToggleStar={handleToggleStarVocab}
                  onUpdateStarNote={handleUpdateStarNote}
                  onAudioHint={showToast}
                />
              )}
              {tab === 'park' && (
                <MonsterParkView
                  lang={activeLang}
                  save={langSave}
                  onSelectActive={(id) => {
                    updateLangSave((prev) => ({ ...prev, activeMonsterId: id }));
                    showToast(`已切換出戰夥伴為「${monsterMap[id].name}」！`);
                  }}
                  onFeedMonster={handleFeedMonster}
                />
              )}
              {tab === 'review' && (
                <ReviewAndSettingsView
                  lang={activeLang}
                  save={langSave}
                  rootSave={save}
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
                    setSelectedLang(null);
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
                  onResetSave={() =>
                    setSaveRaw({ ...createInitialSave(), updatedAt: Date.now() })
                  }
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
                <span>{activeLang === 'ko' ? '韓文字母' : '五十音'}</span>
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
            lang={activeLang}
            targetIslandId={placementTarget}
            speechSpeed={langSave.speechSpeed}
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
