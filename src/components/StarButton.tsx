import React from 'react';
import { Star } from 'lucide-react';

interface StarButtonProps {
  starred: boolean;
  onToggle: () => void;
  label?: string;
  size?: 'sm' | 'md';
}

export const StarButton: React.FC<StarButtonProps> = ({
  starred,
  onToggle,
  label,
  size = 'sm',
}) => {
  return (
    <button
      type="button"
      className={`star-btn star-${size} ${starred ? 'starred' : ''}`}
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      title={starred ? '移出星星備忘錄' : '加入星星備忘錄'}
      aria-label={starred ? '移出星星備忘錄' : '加入星星備忘錄'}
    >
      <Star
        size={size === 'md' ? 16 : 14}
        fill={starred ? '#F59E0B' : 'none'}
        color={starred ? '#D97706' : '#94A3B8'}
      />
      {label && <span>{label}</span>}
    </button>
  );
};
