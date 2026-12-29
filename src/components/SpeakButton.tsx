import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { speakText } from '../services/ttsService';
import type { LearningLang, SpeechSpeed } from '../types/game';

interface SpeakButtonProps {
  text: string;
  speed: SpeechSpeed;
  lang?: LearningLang;
  label?: string;
  size?: 'sm' | 'md';
  variant?: 'pill' | 'icon';
  onHint?: (msg: string) => void;
  title?: string;
}

export const SpeakButton: React.FC<SpeakButtonProps> = ({
  text,
  speed,
  lang = 'ja',
  label,
  size = 'sm',
  variant = 'pill',
  onHint,
  title,
}) => {
  const [playing, setPlaying] = useState(false);
  const resolvedTitle = title ?? (lang === 'ko' ? '播放韓文發音' : '播放日文發音');

  async function handleSpeak(e: React.MouseEvent) {
    e.stopPropagation();
    setPlaying(true);
    const res = await speakText(text, speed, lang);
    setTimeout(() => setPlaying(false), 450);
    if (!res.ok && res.hintZh && onHint) {
      onHint(res.hintZh);
    }
  }

  return (
    <button
      type="button"
      className={`speak-btn speak-${variant} speak-${size} ${playing ? 'playing' : ''}`}
      onClick={handleSpeak}
      title={resolvedTitle}
      aria-label={label ? `${label}發音` : resolvedTitle}
    >
      <Volume2 size={size === 'md' ? 16 : 14} />
      {label && <span>{label}</span>}
    </button>
  );
};
