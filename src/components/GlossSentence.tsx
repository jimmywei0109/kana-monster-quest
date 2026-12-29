import React, { useState } from 'react';
import type {
  GlossToken,
  IslandId,
  LearningLang,
  SpeechSpeed,
  StarredVocabItem,
} from '../types/game';
import { SpeakButton } from './SpeakButton';
import { StarButton } from './StarButton';

interface GlossSentenceProps {
  tokens: GlossToken[];
  showFurigana: boolean;
  speechSpeed: SpeechSpeed;
  lang?: LearningLang;
  islandId?: IslandId;
  starredVocab?: Record<string, StarredVocabItem>;
  onToggleStar?: (item: {
    word: string;
    reading: string;
    meaning: string;
    level: IslandId;
  }) => void;
  size?: 'md' | 'lg';
  showSpeakSentence?: boolean;
  onAudioHint?: (msg: string) => void;
}

export const GlossSentence: React.FC<GlossSentenceProps> = ({
  tokens,
  showFurigana,
  speechSpeed,
  lang = 'ja',
  islandId = 'n5',
  starredVocab,
  onToggleStar,
  size = 'md',
  showSpeakSentence = true,
  onAudioHint,
}) => {
  const [selected, setSelected] = useState<GlossToken | null>(null);
  const fullSentenceText =
    lang === 'ko'
      ? tokens
          .map((t) => t.text)
          .join(' ')
          .replace(/\s+([.!?,])/g, '$1')
      : tokens.map((t) => t.text).join('');

  const cleanKey = (raw: string) => raw.replace(/[、。！？.!?,「」\s]+$/g, '').trim();

  return (
    <div className="gloss-wrap">
      <div className="gloss-sentence-row">
        <div className={`gloss-sentence gloss-${size} ${lang === 'ko' ? 'gloss-ko' : ''}`}>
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

        {showSpeakSentence && fullSentenceText && (
          <SpeakButton
            text={fullSentenceText}
            speed={speechSpeed}
            lang={lang}
            variant="icon"
            size="md"
            title={lang === 'ko' ? '朗讀整句韓文' : '朗讀整句日文'}
            onHint={onAudioHint}
          />
        )}
      </div>

      {selected && (
        <div className="gloss-popover" role="status">
          <div className="gloss-pop-head">
            <span className="gloss-pop-word">{selected.text}</span>
            {selected.reading && (
              <span className="gloss-pop-reading">（{selected.reading}）</span>
            )}
            <SpeakButton
              text={selected.text}
              speed={speechSpeed}
              lang={lang}
              label="聽發音"
              onHint={onAudioHint}
            />
            {onToggleStar && selected.meaning && (
              <StarButton
                starred={Boolean(starredVocab?.[cleanKey(selected.text)])}
                label="收藏"
                onToggle={() =>
                  onToggleStar({
                    word: cleanKey(selected.text),
                    reading: selected.reading ?? '',
                    meaning: selected.meaning ?? '',
                    level: islandId,
                  })
                }
              />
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
