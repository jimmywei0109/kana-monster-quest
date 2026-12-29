import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Gauge,
  Heart,
  Shield,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { KO_MONSTER_MAP } from '../data/koMonsters';
import { MONSTER_MAP, getEvolutionInfo } from '../data/monsters';
import { getSpeakTextForWrite, speakText } from '../services/ttsService';
import type {
  Challenge,
  IslandId,
  LearningLang,
  ReadChallenge,
  SaveData,
  StageDef,
  WriteChallenge,
} from '../types/game';
import type { GradeResult } from '../utils/strokeGrader';
import { GlossSentence } from './GlossSentence';
import { HandwritingPad } from './HandwritingPad';
import { SpeakButton } from './SpeakButton';
import { StarButton } from './StarButton';

interface BattleViewProps {
  lang: LearningLang;
  stage: StageDef;
  save: SaveData;
  isSrsQuest?: boolean;
  onToggleFurigana: () => void;
  onToggleSpeechSpeed: () => void;
  onToggleStar: (item: {
    word: string;
    reading: string;
    meaning: string;
    level: IslandId;
  }) => void;
  onAudioHint: (msg: string) => void;
  onAttemptChallenge: (challenge: Challenge, isCorrect: boolean) => void;
  onCompleteStage: (result: {
    stars: number;
    accuracy: number;
    snacksEarned: number;
    xpEarned: number;
  }) => void;
  onExit: () => void;
}

export const BattleView: React.FC<BattleViewProps> = ({
  lang,
  stage,
  save,
  isSrsQuest = false,
  onToggleFurigana,
  onToggleSpeechSpeed,
  onToggleStar,
  onAudioHint,
  onAttemptChallenge,
  onCompleteStage,
  onExit,
}) => {
  const monsterMap = lang === 'ko' ? KO_MONSTER_MAP : MONSTER_MAP;
  const fallbackMonster = lang === 'ko' ? KO_MONSTER_MAP.tteokmon : MONSTER_MAP.mochikana;
  const arenaBg =
    lang === 'ko' ? "url('./assets/bg_korean_meadow.jpg')" : "url('./assets/bg_meadow.jpg')";

  const partnerDef = monsterMap[save.activeMonsterId] ?? fallbackMonster;
  const partnerState = save.monsters[partnerDef.id] ?? {
    unlocked: true,
    level: 1,
    xp: 0,
    affection: 10,
  };
  const evo = getEvolutionInfo(partnerDef, partnerState.level);
  const enemyDef = monsterMap[stage.enemyMonsterId] ?? fallbackMonster;

  const [showIntro, setShowIntro] = useState(Boolean(stage.introDialogue));
  const [qIndex, setQIndex] = useState(0);
  const [playerHp, setPlayerHp] = useState(5);
  const maxPlayerHp = 5;
  const [shieldActive, setShieldActive] = useState(false);
  const [skillUsesLeft, setSkillUsesLeft] = useState(partnerDef.helperSkill.maxUses);
  const [forceGuideForCurrent, setForceGuideForCurrent] = useState(false);
  const [eliminatedOptionIdx, setEliminatedOptionIdx] = useState<number | null>(null);

  const [correctCount, setCorrectCount] = useState(0);
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [enemyShake, setEnemyShake] = useState(false);
  const [playerShake, setPlayerShake] = useState(false);
  const [hitBanner, setHitBanner] = useState<string | null>(null);
  const [isAdvancing, setIsAdvancing] = useState(false);
  const advanceTimerRef = useRef<number | null>(null);

  const [feedback, setFeedback] = useState<{
    passed: boolean;
    title: string;
    message: string;
    score?: number;
  } | null>(null);

  const [finishedState, setFinishedState] = useState<'victory' | 'defeat' | null>(null);
  const [selectedReadOpt, setSelectedReadOpt] = useState<number | null>(null);

  const challenges = stage.challenges;
  const current = challenges[qIndex];
  const enemyHpRatio = useMemo(() => {
    const remaining = Math.max(
      0,
      challenges.length - qIndex - (feedback?.passed || isAdvancing ? 1 : 0)
    );
    return (remaining / Math.max(1, challenges.length)) * 100;
  }, [challenges.length, qIndex, feedback, isAdvancing]);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
      }
    };
  }, []);

  // Auto-pronounce new write target when enabled
  useEffect(() => {
    if (!save.autoSpeak || showIntro || finishedState || !current) return;
    if (current.mode === 'write') {
      const spoken = getSpeakTextForWrite(current.char, current.reading, lang);
      speakText(spoken, save.speechSpeed, lang).catch(() => {});
    }
  }, [qIndex, showIntro, finishedState, save.autoSpeak, save.speechSpeed, current, lang]);

  function triggerDamage() {
    if (shieldActive) {
      setShieldActive(false);
      return true;
    }
    setPlayerShake(true);
    setTimeout(() => setPlayerShake(false), 450);
    setPlayerHp((hp) => {
      const next = Math.max(0, hp - 1);
      if (next === 0) {
        setTimeout(() => setFinishedState('defeat'), 500);
      }
      return next;
    });
    return false;
  }

  function handleUseHelperSkill() {
    if (skillUsesLeft <= 0 || feedback?.passed) return;
    setSkillUsesLeft((n) => n - 1);
    const type = partnerDef.helperSkill.type;

    if (type === 'heal') {
      setPlayerHp((hp) => Math.min(maxPlayerHp, hp + 1));
    } else if (type === 'shield') {
      setShieldActive(true);
      if (partnerDef.id === 'tsurushi' || partnerDef.id === 'geobukmon') {
        setPlayerHp((hp) => Math.min(maxPlayerHp, hp + 1));
      }
    } else if (type === 'stroke_hint' || type === 'peek_gloss') {
      if (current?.mode === 'write') {
        setForceGuideForCurrent(true);
      } else if (current && (current.mode === 'read' || current.mode === 'dialogue')) {
        const wrongIndices = current.options
          .map((_, idx) => idx)
          .filter((idx) => idx !== current.correctIndex && idx !== eliminatedOptionIdx);
        if (wrongIndices.length > 0) {
          setEliminatedOptionIdx(wrongIndices[0]);
        }
      }
    }
  }

  function handleWriteGraded(res: GradeResult) {
    if (!current || current.mode !== 'write' || isAdvancing) return;
    const nextAttempts = totalAttempts + 1;
    setTotalAttempts(nextAttempts);
    onAttemptChallenge(current, res.passed);

    if (res.passed) {
      setFeedback(null);
      setCorrectCount((c) => c + 1);
      setEnemyShake(true);
      setIsAdvancing(true);
      setHitBanner(`✨ ${res.rankLabel} ${res.score} 分！`);
      setTimeout(() => setEnemyShake(false), 450);

      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
      }
      advanceTimerRef.current = window.setTimeout(() => {
        setHitBanner(null);
        setIsAdvancing(false);
        advanceNext(nextAttempts);
      }, 650);
    } else {
      const blocked = triggerDamage();
      setFeedback({
        passed: false,
        title: blocked ? `${res.rankLabel}（護盾已抵擋扣血！）` : res.rankLabel,
        message: res.feedbackZh,
        score: res.score,
      });
    }
  }

  function handleSelectReadOption(optIdx: number) {
    if (!current || (current.mode !== 'read' && current.mode !== 'dialogue')) return;
    if (feedback?.passed) return;

    setSelectedReadOpt(optIdx);
    setTotalAttempts((t) => t + 1);
    const isRight = optIdx === current.correctIndex;
    onAttemptChallenge(current, isRight);

    if (isRight) {
      setCorrectCount((c) => c + 1);
      setEnemyShake(true);
      setTimeout(() => setEnemyShake(false), 450);
      setFeedback({
        passed: true,
        title: '答對了！知識命中！',
        message: current.explanation,
      });
    } else {
      const blocked = triggerDamage();
      setFeedback({
        passed: false,
        title: blocked ? '答錯了，但護盾擋住了傷害！' : '差一點！再仔細看看句子吧',
        message:
          lang === 'ko'
            ? '試著點擊韓文詞彙查讀音與詞意，再選一次答案！'
            : '試著點擊日文詞彙查詞意，再選一次答案！',
      });
    }
  }

  function advanceNext(attemptsOverride?: number) {
    setFeedback(null);
    setForceGuideForCurrent(false);
    setEliminatedOptionIdx(null);
    setSelectedReadOpt(null);

    if (qIndex + 1 >= challenges.length) {
      const finalAttempts = attemptsOverride ?? totalAttempts;
      const acc = Math.round(
        (challenges.length / Math.max(challenges.length, finalAttempts)) * 100
      );
      const stars = playerHp >= 4 ? 3 : playerHp >= 2 ? 2 : 1;
      setFinishedState('victory');
      onCompleteStage({
        stars,
        accuracy: acc,
        snacksEarned: stage.rewardSnacks,
        xpEarned: stage.rewardXp,
      });
    } else {
      setQIndex((i) => i + 1);
    }
  }

  function retryStage() {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    setQIndex(0);
    setPlayerHp(maxPlayerHp);
    setShieldActive(false);
    setSkillUsesLeft(partnerDef.helperSkill.maxUses);
    setCorrectCount(0);
    setTotalAttempts(0);
    setHitBanner(null);
    setIsAdvancing(false);
    setFeedback(null);
    setFinishedState(null);
    setSelectedReadOpt(null);
    setEliminatedOptionIdx(null);
    setForceGuideForCurrent(false);
  }

  if (finishedState === 'victory') {
    const stars = playerHp >= 4 ? 3 : playerHp >= 2 ? 2 : 1;
    return (
      <div className="result-screen">
        <div className="result-card">
          <div className="result-badge">
            <Award size={36} color="#F59E0B" />
          </div>
          <h2>{isSrsQuest ? '複習委託完成！' : '關卡冒險勝利！'}</h2>
          <p className="result-sub">{stage.title}</p>
          <div className="result-stars">
            {[1, 2, 3].map((n) => (
              <span key={n} className={`big-star ${stars >= n ? 'lit' : ''}`}>
                ★
              </span>
            ))}
          </div>
          <img
            src={partnerDef.sprite}
            alt={partnerDef.name}
            className="result-monster-img bounce-gentle"
          />
          <div className="result-rewards">
            <div className="reward-pill">🍡 點心 +{stage.rewardSnacks}</div>
            <div className="reward-pill">✨ 經驗 +{stage.rewardXp}</div>
          </div>
          <p className="result-note">
            {partnerDef.name}（{evo.current.stageName}）開心地揮了揮手！
          </p>
          <button type="button" className="btn-primary" onClick={onExit}>
            返回冒險地圖
          </button>
        </div>
      </div>
    );
  }

  if (finishedState === 'defeat') {
    return (
      <div className="result-screen">
        <div className="result-card">
          <h2>體力用盡了！</h2>
          <p className="result-sub">沒關係，寫錯的字都已自動收進「怪獸複習委託」囉！</p>
          <img src={partnerDef.sprite} alt={partnerDef.name} className="result-monster-img" />
          <div className="result-actions-col">
            <button type="button" className="btn-primary" onClick={retryStage}>
              重新挑戰本關
            </button>
            <button type="button" className="btn-secondary" onClick={onExit}>
              先回地圖休息
            </button>
          </div>
        </div>
      </div>
    );
  }

  const writeChallenge = current?.mode === 'write' ? (current as WriteChallenge) : null;
  const readChallenge =
    current && (current.mode === 'read' || current.mode === 'dialogue')
      ? (current as ReadChallenge)
      : null;

  return (
    <div className="battle-screen">
      {/* Top Bar */}
      <div className="battle-topbar">
        <button type="button" className="icon-btn" onClick={onExit} aria-label="返回">
          <ArrowLeft size={18} />
        </button>
        <div className="battle-stage-title">
          <span className="battle-stage-name">{stage.title}</span>
          <span className="battle-progress">
            第 {qIndex + 1} / {challenges.length} 題
          </span>
        </div>
        <div className="battle-topbar-controls">
          <button
            type="button"
            className={`speed-pill ${save.speechSpeed === 'slow' ? 'slow' : ''}`}
            onClick={onToggleSpeechSpeed}
            title={lang === 'ko' ? '切換韓文發音語速' : '切換日文發音語速'}
          >
            <Gauge size={12} />
            {save.speechSpeed === 'slow' ? '慢' : '常'}
          </button>
          <button
            type="button"
            className={`furigana-toggle ${save.showFurigana ? 'on' : ''}`}
            onClick={onToggleFurigana}
            title={lang === 'ko' ? '切換韓文羅馬拼音注音' : '切換漢字平假名注音'}
          >
            {lang === 'ko' ? '羅馬音' : '注音'} {save.showFurigana ? '開' : '關'}
          </button>
        </div>
      </div>

      {/* Upper Arena */}
      <div className="battle-arena" style={{ backgroundImage: arenaBg }}>
        <div className="arena-overlay" />

        {hitBanner && <div className="arena-hit-popup">{hitBanner}</div>}

        <div className={`arena-side player ${playerShake ? 'hit-shake' : ''}`}>
          <div className="hp-hearts">
            {Array.from({ length: maxPlayerHp }).map((_, i) => (
              <Heart
                key={i}
                size={14}
                fill={i < playerHp ? '#F43F5E' : 'rgba(255,255,255,0.4)'}
                color={i < playerHp ? '#E11D48' : '#94A3B8'}
              />
            ))}
            {shieldActive && <Shield size={15} className="shield-icon" />}
          </div>
          <img
            src={partnerDef.sprite}
            alt={partnerDef.name}
            className="arena-sprite partner-sprite"
          />
          <div className="arena-nameplate">
            {evo.current.badge} {partnerDef.name} Lv.{partnerState.level}
          </div>
        </div>

        <div className={`arena-side enemy ${enemyShake ? 'hit-shake' : ''}`}>
          <div className="enemy-hp-bar">
            <div className="enemy-hp-fill" style={{ width: `${enemyHpRatio}%` }} />
          </div>
          <img
            src={enemyDef.sprite}
            alt={stage.enemyName}
            className="arena-sprite enemy-sprite"
          />
          <div className="arena-nameplate enemy-plate">{stage.enemyName}</div>
        </div>

        <button
          type="button"
          className="helper-skill-btn"
          onClick={handleUseHelperSkill}
          disabled={skillUsesLeft <= 0 || Boolean(feedback?.passed) || showIntro}
          title={partnerDef.helperSkill.desc}
        >
          <Wand2 size={14} />
          <span>{partnerDef.helperSkill.name}</span>
          <span className="skill-count">×{skillUsesLeft}</span>
        </button>
      </div>

      {/* Lower Interactive Panel */}
      <div className="battle-panel">
        {showIntro && stage.introDialogue ? (
          <div className="intro-dialogue-card">
            <div className="dialogue-speaker">
              {monsterMap[stage.introDialogue.speakerMonsterId]?.name ?? '小怪獸'} 說：
            </div>
            <GlossSentence
              tokens={stage.introDialogue.tokens}
              showFurigana={save.showFurigana}
              speechSpeed={save.speechSpeed}
              lang={lang}
              islandId={stage.islandId}
              starredVocab={save.starredVocab}
              onToggleStar={onToggleStar}
              onAudioHint={onAudioHint}
              size="lg"
            />
            <p className="intro-hint">{stage.introDialogue.zhHint}</p>
            <button
              type="button"
              className="btn-primary"
              onClick={() => setShowIntro(false)}
            >
              <Sparkles size={18} /> 開始挑戰！
            </button>
          </div>
        ) : writeChallenge ? (
          <div className="write-challenge-area">
            <div className="write-prompt-header">
              <div className="write-target-info">
                <span className="mode-pill write-pill">手寫施法</span>
                <span className="write-reading">{writeChallenge.reading}</span>
                <span className="write-meaning">{writeChallenge.meaning}</span>
                <SpeakButton
                  text={getSpeakTextForWrite(writeChallenge.char, writeChallenge.reading, lang)}
                  speed={save.speechSpeed}
                  lang={lang}
                  label="聽發音"
                  onHint={onAudioHint}
                />
              </div>
              <div className="write-hint-line">💡 {writeChallenge.hint}</div>
              {writeChallenge.example && (
                <div className="write-example-row">
                  <span className="write-example-line">
                    例詞：<strong>{writeChallenge.example.word}</strong>（
                    {writeChallenge.example.reading}）＝ {writeChallenge.example.meaning}
                  </span>
                  <div className="write-example-actions">
                    <SpeakButton
                      text={writeChallenge.example.word}
                      speed={save.speechSpeed}
                      lang={lang}
                      label="例詞"
                      onHint={onAudioHint}
                    />
                    <StarButton
                      starred={Boolean(save.starredVocab[writeChallenge.example.word])}
                      onToggle={() =>
                        onToggleStar({
                          word: writeChallenge.example!.word,
                          reading: writeChallenge.example!.reading,
                          meaning: writeChallenge.example!.meaning,
                          level: writeChallenge.islandId,
                        })
                      }
                    />
                  </div>
                </div>
              )}
            </div>

            <HandwritingPad
              key={writeChallenge.id}
              char={writeChallenge.char}
              defaultShowGuide={writeChallenge.islandId === 'kana'}
              forceShowGuide={forceGuideForCurrent}
              disabled={isAdvancing}
              onGraded={handleWriteGraded}
            />
          </div>
        ) : readChallenge ? (
          <div className="read-challenge-area">
            <div className="read-prompt-box">
              <div className="read-mode-row">
                <span className="mode-pill read-pill">
                  {readChallenge.mode === 'dialogue'
                    ? '怪獸對話判讀'
                    : lang === 'ko'
                    ? '韓文閱讀挑戰'
                    : '日文閱讀挑戰'}
                </span>
                <span className="tap-lookup-hint">
                  {lang === 'ko' ? '點韓文詞可查意思' : '點日文詞可查意思'}
                </span>
              </div>
              <GlossSentence
                tokens={readChallenge.promptTokens}
                showFurigana={save.showFurigana}
                speechSpeed={save.speechSpeed}
                lang={lang}
                islandId={readChallenge.islandId}
                starredVocab={save.starredVocab}
                onToggleStar={onToggleStar}
                onAudioHint={onAudioHint}
                size="lg"
              />
              <div className="read-question-zh">{readChallenge.questionZh}</div>
            </div>

            <div className="read-options">
              {readChallenge.options.map((opt, idx) => {
                const isEliminated = eliminatedOptionIdx === idx;
                const isSelected = selectedReadOpt === idx;
                const isCorrectHighlight =
                  feedback?.passed && idx === readChallenge.correctIndex;
                const isWrongHighlight =
                  feedback && !feedback.passed && isSelected && idx !== readChallenge.correctIndex;

                return (
                  <button
                    key={idx}
                    type="button"
                    className={`read-option-btn ${isCorrectHighlight ? 'correct' : ''} ${
                      isWrongHighlight ? 'wrong' : ''
                    } ${isEliminated ? 'eliminated' : ''}`}
                    disabled={isEliminated || Boolean(feedback?.passed)}
                    onClick={() => handleSelectReadOption(idx)}
                  >
                    <span className="opt-letter">{String.fromCharCode(65 + idx)}</span>
                    <div className="opt-text-col">
                      <span className="opt-main">{opt.text}</span>
                      {opt.sub && <span className="opt-sub">{opt.sub}</span>}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {feedback && (
          <div className={`feedback-banner ${feedback.passed ? 'ok' : 'warn'}`}>
            <div className="feedback-text">
              <strong>{feedback.title}</strong>
              <p>{feedback.message}</p>
            </div>
            {feedback.passed ? (
              <button type="button" className="btn-next" onClick={() => advanceNext()}>
                {qIndex + 1 >= challenges.length ? '看成績' : '下一題 →'}
              </button>
            ) : (
              <button
                type="button"
                className="btn-retry-inline"
                onClick={() => setFeedback(null)}
              >
                再試一次
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
