import React, { useState } from 'react';
import type { GlossToken } from '../types/game';

interface GlossSentenceProps {
  tokens: GlossToken[];
  showFurigana: boolean;
  size?: 'md' | 'lg';
}

export const GlossSentence: React.FC<GlossSentenceProps> = ({
  tokens,
  showFurigana,
  size = 'md',
}) => {
  const [selected, setSelected] = useState<GlossToken | null>(null);

  return (
    <div className="gloss-wrap">
      <div className={`gloss-sentence gloss-${size}`}>
        {tokens.map((tok, idx) => {
          const isInteractive = Boolean(tok.meaning || tok.reading);
          const isSelected = selected === tok;

          const inner =
            showFurigana && tok.reading ? (
              <ruby>
                {tok.text}
                <rt>{tok.reading}</rt>
              </ruby>
            ) : (
              tok.text
            );

          if (!isInteractive) {
            return (
              <span key={idx} className="gloss-plain">
                {inner}
              </span>
            );
          }

          return (
            <button
              key={idx}
              type="button"
              className={`gloss-token ${isSelected ? 'selected' : ''}`}
              onClick={() => setSelected((cur) => (cur === tok ? null : tok))}
            >
              {inner}
            </button>
          );
        })}
      </div>

      {selected && (
        <div className="gloss-popover" role="status">
          <div className="gloss-pop-head">
            <span className="gloss-pop-word">{selected.text}</span>
            {selected.reading && (
              <span className="gloss-pop-reading">（{selected.reading}）</span>
            )}
            <button
              type="button"
              className="gloss-pop-close"
              onClick={() => setSelected(null)}
              aria-label="關閉詞典"
            >
              ✕
            </button>
          </div>
          {selected.meaning && (
            <div className="gloss-pop-meaning">{selected.meaning}</div>
          )}
        </div>
      )}
    </div>
  );
};
