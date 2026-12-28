import React, { useMemo, useState } from 'react';
import { BookMarked, Gauge, Search, Star, StickyNote } from 'lucide-react';
import { ALL_VOCAB, LEVEL_LABELS } from '../data/vocabBank';
import type { IslandId, SpeechSpeed, StarredVocabItem } from '../types/game';
import { SpeakButton } from './SpeakButton';
import { StarButton } from './StarButton';

interface VocabBankViewProps {
  starredVocab: Record<string, StarredVocabItem>;
  speechSpeed: SpeechSpeed;
  onToggleSpeed: () => void;
  onToggleStar: (item: {
    word: string;
    reading: string;
    meaning: string;
    level: IslandId;
  }) => void;
  onUpdateStarNote: (word: string, note: string) => void;
  onAudioHint: (msg: string) => void;
}

type SubTab = 'starred' | 'all';
type LevelFilter = 'all' | IslandId;

const LEVEL_FILTERS: { id: LevelFilter; label: string }[] = [
  { id: 'all', label: '全部' },
  { id: 'kana', label: '五十音' },
  { id: 'n5', label: 'N5' },
  { id: 'n4', label: 'N4' },
  { id: 'n3', label: 'N3' },
  { id: 'n2', label: 'N2' },
  { id: 'n1', label: 'N1' },
];

export const VocabBankView: React.FC<VocabBankViewProps> = ({
  starredVocab,
  speechSpeed,
  onToggleSpeed,
  onToggleStar,
  onUpdateStarNote,
  onAudioHint,
}) => {
  const [subTab, setSubTab] = useState<SubTab>('starred');
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('all');
  const [query, setQuery] = useState('');
  const [editingNoteWord, setEditingNoteWord] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [visibleLimit, setVisibleLimit] = useState(60);

  const starredList = useMemo(
    () =>
      Object.values(starredVocab).sort((a, b) => (b.starredAt || 0) - (a.starredAt || 0)),
    [starredVocab]
  );

  const filteredAll = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_VOCAB.filter((item) => {
      if (levelFilter !== 'all' && item.level !== levelFilter) return false;
      if (!q) return true;
      return (
        item.word.toLowerCase().includes(q) ||
        item.reading.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q)
      );
    });
  }, [levelFilter, query]);

  const filteredStarred = useMemo(() => {
    const q = query.trim().toLowerCase();
    return starredList.filter((item) => {
      if (levelFilter !== 'all' && item.level !== levelFilter) return false;
      if (!q) return true;
      return (
        item.word.toLowerCase().includes(q) ||
        item.reading.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q) ||
        (item.note ?? '').toLowerCase().includes(q)
      );
    });
  }, [starredList, levelFilter, query]);

  function openNoteEditor(item: StarredVocabItem) {
    setEditingNoteWord(item.word);
    setNoteDraft(item.note ?? '');
  }

  function saveNote(word: string) {
    onUpdateStarNote(word, noteDraft.trim());
    setEditingNoteWord(null);
  }

  return (
    <div className="page-scroll">
      <div className="section-header">
        <h2>單字庫與星星備忘錄</h2>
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

      {/* Main Sub-tabs: Starred Memo vs Full Bank */}
      <div className="vocab-subtabs">
        <button
          type="button"
          className={`vocab-subtab ${subTab === 'starred' ? 'active' : ''}`}
          onClick={() => setSubTab('starred')}
        >
          <Star size={15} fill={subTab === 'starred' ? '#F59E0B' : 'none'} />
          星星備忘錄 ({starredList.length})
        </button>
        <button
          type="button"
          className={`vocab-subtab ${subTab === 'all' ? 'active' : ''}`}
          onClick={() => setSubTab('all')}
        >
          <BookMarked size={15} />
          全站單字庫 ({ALL_VOCAB.length})
        </button>
      </div>

      {/* Search Bar */}
      <div className="vocab-search-wrap">
        <Search size={15} className="vocab-search-icon" />
        <input
          type="text"
          className="vocab-search-input"
          placeholder="搜尋日文、讀音、羅馬拼音或中文意思…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setVisibleLimit(60);
          }}
        />
        {query && (
          <button
            type="button"
            className="vocab-search-clear"
            onClick={() => setQuery('')}
            aria-label="清除搜尋"
          >
            ✕
          </button>
        )}
      </div>

      {/* Level Filter Pills */}
      <div className="vocab-filter-row">
        {LEVEL_FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            className={`vocab-filter-pill ${levelFilter === f.id ? 'active' : ''}`}
            onClick={() => {
              setLevelFilter(f.id);
              setVisibleLimit(60);
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Content List */}
      {subTab === 'starred' ? (
        filteredStarred.length === 0 ? (
          <div className="vocab-empty-card">
            <Star size={34} color="#F59E0B" />
            <h3>
              {starredList.length === 0
                ? '你的星星備忘錄還是空的！'
                : '這個條件下找不到已收藏的單字'}
            </h3>
            <p>
              在<strong>「五十音道場」</strong>、<strong>「冒險關卡例詞」</strong>、
              <strong>「點擊查詞彈窗」</strong>或旁邊的<strong>「全站單字庫」</strong>中，只要按下
              <strong> ☆ 星號</strong>，就會自動收進這裡方便隨時複習，還會同步到雲端喔！
            </p>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setSubTab('all')}
            >
              先逛逛全站 {ALL_VOCAB.length} 個單字 →
            </button>
          </div>
        ) : (
          <div className="vocab-list">
            {filteredStarred.map((item) => {
              const isEditing = editingNoteWord === item.word;
              return (
                <div key={item.word} className="vocab-card starred-card">
                  <div className="vocab-card-main">
                    <div className="vocab-word-col">
                      <div className="vocab-word-top">
                        <span className="vocab-word">{item.word}</span>
                        {item.reading && (
                          <span className="vocab-reading">（{item.reading}）</span>
                        )}
                        <span className={`vocab-level-tag lv-${item.level}`}>
                          {LEVEL_LABELS[item.level]}
                        </span>
                      </div>
                      <div className="vocab-meaning">{item.meaning}</div>
                    </div>

                    <div className="vocab-card-actions">
                      <SpeakButton
                        text={item.word}
                        speed={speechSpeed}
                        variant="icon"
                        size="md"
                        onHint={onAudioHint}
                      />
                      <StarButton
                        starred={true}
                        size="md"
                        onToggle={() => onToggleStar(item)}
                      />
                    </div>
                  </div>

                  {/* Personal Memo Note Area */}
                  {isEditing ? (
                    <div className="vocab-note-editor">
                      <input
                        type="text"
                        className="cloud-input"
                        placeholder="寫下自己的記憶口訣或備註…"
                        value={noteDraft}
                        onChange={(e) => setNoteDraft(e.target.value)}
                        maxLength={80}
                        autoFocus
                      />
                      <div className="vocab-note-btns">
                        <button
                          type="button"
                          className="btn-chip active"
                          onClick={() => saveNote(item.word)}
                        >
                          儲存備註
                        </button>
                        <button
                          type="button"
                          className="btn-chip"
                          onClick={() => setEditingNoteWord(null)}
                        >
                          取消
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="vocab-note-row"
                      onClick={() => openNoteEditor(item)}
                    >
                      <StickyNote size={13} />
                      <span>
                        {item.note ? item.note : '點此加上個人備忘筆記（例：聯想口訣）…'}
                      </span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )
      ) : (
        <div className="vocab-list">
          <div className="vocab-count-bar">
            符合條件：<strong>{filteredAll.length}</strong> 個單字
          </div>
          {filteredAll.slice(0, visibleLimit).map((item) => {
            const isStarred = Boolean(starredVocab[item.word]);
            return (
              <div
                key={item.word}
                className={`vocab-card ${isStarred ? 'starred-card' : ''}`}
              >
                <div className="vocab-card-main">
                  <div className="vocab-word-col">
                    <div className="vocab-word-top">
                      <span className="vocab-word">{item.word}</span>
                      {item.reading && (
                        <span className="vocab-reading">（{item.reading}）</span>
                      )}
                      <span className={`vocab-level-tag lv-${item.level}`}>
                        {LEVEL_LABELS[item.level]}
                      </span>
                    </div>
                    <div className="vocab-meaning">
                      {item.meaning}
                      <span className="vocab-source"> ・ {item.sourceLabel}</span>
                    </div>
                  </div>

                  <div className="vocab-card-actions">
                    <SpeakButton
                      text={item.word}
                      speed={speechSpeed}
                      variant="icon"
                      size="md"
                      onHint={onAudioHint}
                    />
                    <StarButton
                      starred={isStarred}
                      size="md"
                      onToggle={() =>
                        onToggleStar({
                          word: item.word,
                          reading: item.reading,
                          meaning: item.meaning,
                          level: item.level,
                        })
                      }
                    />
                  </div>
                </div>
              </div>
            );
          })}

          {filteredAll.length > visibleLimit && (
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setVisibleLimit((n) => n + 80)}
            >
              顯示更多單字（還有 {filteredAll.length - visibleLimit} 個）
            </button>
          )}
        </div>
      )}
    </div>
  );
};
