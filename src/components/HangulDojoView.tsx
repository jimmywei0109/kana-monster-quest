import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Gauge, Volume2 } from 'lucide-react';
import { HANGUL_LIST, type HangulCategory } from '../data/hangulChart';
import { speakText } from '../services/ttsService';
import type { IslandId, SpeechSpeed, StarredVocabItem } from '../types/game';
import type { GradeResult } from '../utils/strokeGrader';
import { HandwritingPad } from './HandwritingPad';
import { SpeakButton } from './SpeakButton';
import { StarButton } from './StarButton';

interface HangulDojoViewProps {
  autoSpeak: boolean;
  speechSpeed: SpeechSpeed;
  masteredKana: Record<string, boolean>;
  starredVocab: Record<string, StarredVocabItem>;
  onToggleSpeed: () => void;
  onToggleStar: (item: {
    word: string;
    reading: string;
    meaning: string;
    level: IslandId;
  }) => void;
  onPracticeWriteSuccess: (char: string) => void;
  onAudioHint: (msg: string) => void;
}

const GROUPS: { id: HangulCategory; label: string }[] = [
  { id: 'consonant', label: '基本子音 14' },
  { id: 'vowel', label: '基本母音 10' },
  { id: 'double', label: '雙子音 5' },
  { id: 'compound', label: '複合母音 11' },
];

export const HangulDojoView: React.FC<HangulDojoViewProps> = ({
  autoSpeak,
  speechSpeed,
  masteredKana,
  starredVocab,
  onToggleSpeed,
  onToggleStar,
  onPracticeWriteSuccess,
  onAudioHint,
}) => {
  const [groupId, setGroupId] = useState<HangulCategory>('consonant');
  const list = useMemo(
    () => HANGUL_LIST.filter((h) => h.category === groupId),
    [groupId]
  );
  const [currentIdx, setCurrentIdx] = useState(0);
  const [lastResult, setLastResult] = useState<GradeResult | null>(null);

  const selected = list[currentIdx] ?? list[0];

  useEffect(() => {
    if (!autoSpeak || !selected) return;
    speakText(selected.name, speechSpeed, 'ko').catch(() => {});
  }, [selected, autoSpeak, speechSpeed]);

  function handleSelectGroup(next: HangulCategory) {
    setGroupId(next);
    setCurrentIdx(0);
    setLastResult(null);
  }

  function goToIndex(nextIdx: number) {
    const wrapped = (nextIdx + list.length) % list.length;
    setCurrentIdx(wrapped);
    setLastResult(null);
  }

  function handleGraded(res: GradeResult) {
    setLastResult(res);
    if (res.passed && selected) {
      onPracticeWriteSuccess(selected.char);
    }
  }

  async function handleTapBigChar() {
    if (!selected) return;
    const res = await speakText(selected.name, speechSpeed, 'ko');
    if (!res.ok && res.hintZh) onAudioHint(res.hintZh);
  }

  if (!selected) return null;

  return (
    <div className="page-scroll">
      <div className="section-header hangul-dojo-head">
        <h2>韓文字母道場</h2>
        <div className="hangul-group-tabs">
          {GROUPS.map((g) => (
            <button
              key={g.id}
              type="button"
              className={`script-tab ${groupId === g.id ? 'active' : ''}`}
              onClick={() => handleSelectGroup(g.id)}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      {/* Selected Character Practice Card */}
      <div className="dojo-practice-card">
        <div className="dojo-nav-bar">
          <button
            type="button"
            className="dojo-nav-btn"
            onClick={() => goToIndex(currentIdx - 1)}
          >
            <ChevronLeft size={16} /> 上一個字
          </button>

          <div className="dojo-nav-center">
            <span className="dojo-progress-pill">
              {currentIdx + 1} / {list.length}
            </span>
            <button
              type="button"
              className={`speed-pill ${speechSpeed === 'slow' ? 'slow' : ''}`}
              onClick={onToggleSpeed}
              title="切換發音語速"
            >
              <Gauge size={12} />
              {speechSpeed === 'slow' ? '慢速 0.7x' : '正常 1.0x'}
            </button>
          </div>

          <button
            type="button"
            className="dojo-nav-btn"
            onClick={() => goToIndex(currentIdx + 1)}
          >
            下一個字 <ChevronRight size={16} />
          </button>
        </div>

        <div className="dojo-char-header">
          <button
            type="button"
            className="dojo-big-char"
            onClick={handleTapBigChar}
            title="點擊聽韓文發音"
          >
            <span>{selected.char}</span>
            <span className="dojo-big-char-speaker">
              <Volume2 size={12} />
            </span>
          </button>
          <div className="dojo-char-meta">
            <div className="dojo-romaji-row">
              <span className="dojo-romaji">{selected.romaji}</span>
              <span className="dojo-row-tag">{selected.name}</span>
              <SpeakButton
                text={selected.name}
                speed={speechSpeed}
                lang="ko"
                label="聽發音"
                onHint={onAudioHint}
              />
            </div>
            <p className="dojo-hint">🖌️ {selected.hint}</p>
          </div>
        </div>

        {/* 3 Rich Korean Example Words */}
        <div className="dojo-examples-box">
          <div className="dojo-examples-title">常用韓文單字範例（點 🔊 聽發音・點 ☆ 存進星星區）</div>
          <div className="dojo-examples-list">
            {selected.examples.map((ex) => {
              const isStarred = Boolean(starredVocab[ex.word]);
              return (
                <div key={ex.word} className="dojo-ex-row">
                  <div className="dojo-ex-text">
                    <strong>{ex.word}</strong>
                    <span className="dojo-ex-ro">（{ex.reading}）</span>
                    <span className="dojo-ex-zh">＝ {ex.meaning}</span>
                  </div>
                  <div className="dojo-ex-actions">
                    <SpeakButton
                      text={ex.word}
                      speed={speechSpeed}
                      lang="ko"
                      variant="icon"
                      size="md"
                      title={`聽「${ex.word}」發音`}
                      onHint={onAudioHint}
                    />
                    <StarButton
                      starred={isStarred}
                      onToggle={() =>
                        onToggleStar({
                          word: ex.word,
                          reading: ex.reading,
                          meaning: ex.meaning,
                          level: 'kana',
                        })
                      }
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <HandwritingPad
          key={selected.char}
          char={selected.char}
          defaultShowGuide={true}
          submitLabel="批改這個韓文字母"
          onGraded={handleGraded}
        />

        {lastResult && (
          <div className={`dojo-feedback ${lastResult.passed ? 'ok' : 'warn'}`}>
            <div className="dojo-feedback-body">
              <strong>
                {lastResult.rankLabel}（{lastResult.score} 分）
              </strong>
              <span>{lastResult.feedbackZh}</span>
            </div>
            {lastResult.passed && (
              <button
                type="button"
                className="btn-next"
                onClick={() => goToIndex(currentIdx + 1)}
              >
                練下一個字 →
              </button>
            )}
          </div>
        )}
      </div>

      {/* Group Letter Grid Selector */}
      <div className="dojo-grid-title">點擊任意韓文字母立即練習筆順與發音：</div>
      <div className="kana-grid">
        {list.map((entry, idx) => {
          const isSel = idx === currentIdx;
          const isDone = Boolean(masteredKana[entry.char]);
          return (
            <button
              key={entry.char}
              type="button"
              className={`kana-cell ${isSel ? 'selected' : ''} ${isDone ? 'done' : ''}`}
              onClick={() => goToIndex(idx)}
            >
              <span className="kana-cell-ch">{entry.char}</span>
              <span className="kana-cell-ro">{entry.romaji}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
