import React, { useState } from 'react';
import { Award, X } from 'lucide-react';
import { ISLAND_MAP } from '../data/curriculum';
import { KO_ISLAND_MAP } from '../data/koCurriculum';
import { KO_PLACEMENT_QUIZZES } from '../data/koPlacementQuiz';
import { PLACEMENT_QUIZZES } from '../data/placementQuiz';
import type { IslandId, LearningLang, SpeechSpeed } from '../types/game';
import { SpeakButton } from './SpeakButton';

interface PlacementQuizModalProps {
  lang: LearningLang;
  targetIslandId: Exclude<IslandId, 'kana'>;
  speechSpeed: SpeechSpeed;
  onAudioHint: (msg: string) => void;
  onPass: (islandId: Exclude<IslandId, 'kana'>) => void;
  onClose: () => void;
}

export const PlacementQuizModal: React.FC<PlacementQuizModalProps> = ({
  lang,
  targetIslandId,
  speechSpeed,
  onAudioHint,
  onPass,
  onClose,
}) => {
  const island = (lang === 'ko' ? KO_ISLAND_MAP : ISLAND_MAP)[targetIslandId];
  const questions = (lang === 'ko' ? KO_PLACEMENT_QUIZZES : PLACEMENT_QUIZZES)[targetIslandId];
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [done, setDone] = useState(false);

  const cur = questions[idx];
  const fullPromptText =
    lang === 'ko'
      ? cur.promptTokens.map((t) => t.text).join(' ')
      : cur.promptTokens.map((t) => t.text).join('');

  function handlePick(optIdx: number) {
    if (picked !== null) return;
    setPicked(optIdx);
    const isRight = optIdx === cur.correctIndex;
    const nextScore = score + (isRight ? 1 : 0);
    setScore(nextScore);

    setTimeout(() => {
      if (idx + 1 >= questions.length) {
        setDone(true);
      } else {
        setIdx((i) => i + 1);
        setPicked(null);
      }
    }, 850);
  }

  const passed = score >= island.placementPassScore;

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="modal-header">
          <h3>{island.code} 跳級分級測驗</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="關閉">
            <X size={18} />
          </button>
        </div>

        {done ? (
          <div className="placement-result">
            <Award size={44} color={passed ? '#10B981' : '#F59E0B'} />
            <h4>{passed ? `恭喜通過！解鎖 ${island.name}！` : '差一點點！'}</h4>
            <p>
              答對 <strong>{score} / {questions.length}</strong> 題（門檻 {island.placementPassScore} 題）
            </p>
            {passed ? (
              <button
                type="button"
                className="btn-primary"
                onClick={() => onPass(targetIslandId)}
              >
                立即前往 {island.name}
              </button>
            ) : (
              <button type="button" className="btn-secondary" onClick={onClose}>
                先打穩前面基礎再來挑戰
              </button>
            )}
          </div>
        ) : (
          <div className="placement-body">
            <div className="placement-progress">
              第 {idx + 1} / {questions.length} 題（需答對 {island.placementPassScore} 題解鎖）
            </div>
            <div className="placement-prompt-row">
              <div className="placement-prompt">
                {lang === 'ko'
                  ? fullPromptText
                  : cur.promptTokens.map((t, i) => <span key={i}>{t.text}</span>)}
              </div>
              <SpeakButton
                text={fullPromptText}
                speed={speechSpeed}
                lang={lang}
                variant="icon"
                size="md"
                title="朗讀題目"
                onHint={onAudioHint}
              />
            </div>
            <p className="placement-zh">{cur.questionZh}</p>
            <div className="read-options">
              {cur.options.map((opt, i) => {
                let cls = 'read-option-btn';
                if (picked !== null) {
                  if (i === cur.correctIndex) cls += ' correct';
                  else if (i === picked) cls += ' wrong';
                }
                return (
                  <button
                    key={i}
                    type="button"
                    className={cls}
                    onClick={() => handlePick(i)}
                  >
                    <span className="opt-letter">{String.fromCharCode(65 + i)}</span>
                    <span className="opt-main">{opt.text}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
