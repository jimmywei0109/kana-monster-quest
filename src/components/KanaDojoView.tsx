import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Gauge, Volume2 } from 'lucide-react';
import { HIRAGANA_LIST, KATAKANA_LIST } from '../data/kanaChart';
import { speakJapanese } from '../services/ttsService';
import type { IslandId, SpeechSpeed, StarredVocabItem } from '../types/game';
import type { GradeResult } from '../utils/strokeGrader';
import { HandwritingPad } from './HandwritingPad';
import { SpeakButton } from './SpeakButton';
import { StarButton } from './StarButton';

interface KanaDojoViewProps {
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

export const KanaDojoView: React.FC<KanaDojoViewProps> = ({
  autoSpeak,
  speechSpeed,
  masteredKana,
  starredVocab,
  onToggleSpeed,
  onToggleStar,
  onPracticeWriteSuccess,
  onAudioHint,
}) => {
  const [script, setScript] = useState<'hiragana' | 'katakana'>('hiragana');
  const list = script === 'hiragana' ? HIRAGANA_LIST : KATAKANA_LIST;
  const [currentIdx, setCurrentIdx] = useState(0);
  const [lastResult, setLastResult] = useState<GradeResult | null>(null);

  const selected = list[currentIdx] ?? list[0];

  // Auto-pronounce when switching to a new kana if enabled
  useEffect(() => {
    if (!autoSpeak) return;
    speakJapanese(selected.char, speechSpeed).catch(() => {});
  }, [selected.char, autoSpeak, speechSpeed]);

  function handleSelectScript(next: 'hiragana' | 'katakana') {
    setScript(next);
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
    if (res.passed) {
      onPracticeWriteSuccess(selected.char);
    }
  }

  async function handleTapBigChar() {
    const res = await speakJapanese(selected.char, speechSpeed);
    if (!res.ok && res.hintZh) onAudioHint(res.hintZh);
  }

  return (
    <div className="page-scroll">
      <div className="section-header">
        <h2>五十音手寫道場</h2>
        <div className="script-tabs">
          <button
            type="button"
            className={`script-tab ${script === 'hiragana' ? 'active' : ''}`}
            onClick={() => handleSelectScript('hiragana')}
          >
            平假名 (46)
          </button>
          <button
            type="button"
            className={`script-tab ${script === 'katakana' ? 'active' : ''}`}
            onClick={() => handleSelectScript('katakana')}
          >
            片假名 (46)
          </button>
        </div>
      </div>

      {/* Selected Character Practice Card */}
      <div className="dojo-practice-card">
        {/* Prev / Progress / Next Navigation Bar */}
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
            title="點擊聽發音"
          >
            <span>{selected.char}</span>
            <span className="dojo-big-char-speaker">
              <Volume2 size={12} />
            </span>
          </button>
          <div className="dojo-char-meta">
            <div className="dojo-romaji-row">
              <span className="dojo-romaji">{selected.romaji}</span>
              <span className="dojo-row-tag">{selected.row}</span>
              <SpeakButton
                text={selected.char}
                speed={speechSpeed}
                label="聽發音"
                onHint={onAudioHint}
              />
            </div>
            <p className="dojo-hint">🖌️ {selected.hint}</p>
          </div>
        </div>

        {/* 3 Rich Example Words with Audio & Star Bookmark */}
        <div className="dojo-examples-box">
          <div className="dojo-examples-title">常用單字範例（點 🔊 聽發音・點 ☆ 存進星星區）</div>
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
          submitLabel="批改這個假名"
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

      {/* Full 46 Kana Grid Selector */}
      <div className="dojo-grid-title">點擊任意假名立即練習筆順與發音：</div>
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
