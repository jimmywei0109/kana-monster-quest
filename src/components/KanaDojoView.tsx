import React, { useState } from 'react';
import { HIRAGANA_LIST, KATAKANA_LIST, type KanaEntry } from '../data/kanaChart';
import type { GradeResult } from '../utils/strokeGrader';
import { HandwritingPad } from './HandwritingPad';

interface KanaDojoViewProps {
  onPracticeWriteSuccess: () => void;
}

export const KanaDojoView: React.FC<KanaDojoViewProps> = ({
  onPracticeWriteSuccess,
}) => {
  const [script, setScript] = useState<'hiragana' | 'katakana'>('hiragana');
  const list = script === 'hiragana' ? HIRAGANA_LIST : KATAKANA_LIST;
  const [selected, setSelected] = useState<KanaEntry>(HIRAGANA_LIST[0]);
  const [lastResult, setLastResult] = useState<GradeResult | null>(null);
  const [masteredSet, setMasteredSet] = useState<Record<string, boolean>>({});

  function handleSelectScript(next: 'hiragana' | 'katakana') {
    setScript(next);
    const nextList = next === 'hiragana' ? HIRAGANA_LIST : KATAKANA_LIST;
    setSelected(nextList[0]);
    setLastResult(null);
  }

  function handleSelectChar(entry: KanaEntry) {
    setSelected(entry);
    setLastResult(null);
  }

  function handleGraded(res: GradeResult) {
    setLastResult(res);
    if (res.passed) {
      setMasteredSet((prev) => ({ ...prev, [selected.char]: true }));
      onPracticeWriteSuccess();
    }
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
        <div className="dojo-char-header">
          <div className="dojo-big-char">{selected.char}</div>
          <div className="dojo-char-meta">
            <div className="dojo-romaji-row">
              <span className="dojo-romaji">{selected.romaji}</span>
              <span className="dojo-row-tag">{selected.row}</span>
            </div>
            <p className="dojo-hint">🖌️ {selected.hint}</p>
            <p className="dojo-sample">
              例詞：<strong>{selected.sampleWord}</strong>（{selected.sampleReading}）＝{' '}
              {selected.sampleMeaning}
            </p>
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
            <strong>
              {lastResult.rankLabel}（{lastResult.score} 分）
            </strong>
            <span>{lastResult.feedbackZh}</span>
          </div>
        )}
      </div>

      {/* Full 46 Kana Grid Selector */}
      <div className="dojo-grid-title">點擊任意假名立即練習筆順：</div>
      <div className="kana-grid">
        {list.map((entry) => {
          const isSel = selected.char === entry.char;
          const isDone = masteredSet[entry.char];
          return (
            <button
              key={entry.char}
              type="button"
              className={`kana-cell ${isSel ? 'selected' : ''} ${isDone ? 'done' : ''}`}
              onClick={() => handleSelectChar(entry)}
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
