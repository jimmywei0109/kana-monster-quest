import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { speakJapanese } from '../services/ttsService';
import type { SpeechSpeed } from '../types/game';

interface SpeakButtonProps {
  text: string;
  speed: SpeechSpeed;
  label?: string;
  size?: 'sm' | 'md';
  variant?: 'pill' | 'icon';
  onHint?: (msg: string) => void;
  title?: string;
}

export const SpeakButton: React.FC<SpeakButtonProps> = ({
  text,
  speed,
  label,
  size = 'sm',
  variant = 'pill',
  onHint,
  title = '播放日文發音',
}) => {
  const [playing, setPlaying] = useState(false);

  async function handleSpeak(e: React.MouseEvent) {
    e.stopPropagation();
    setPlaying(true);
    const res = await speakJapanese(text, speed);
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
      title={title}
      aria-label={label ? `${label}發音` : title}
    >
      <Volume2 size={size === 'md' ? 16 : 14} />
      {label && <span>{label}</span>}
    </button>
  );
};
