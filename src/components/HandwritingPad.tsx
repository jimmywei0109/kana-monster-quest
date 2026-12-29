import React, { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, Play, RotateCcw, Sparkles, Undo2 } from 'lucide-react';
import { getStrokePaths } from '../utils/strokeLookup';
import { gradeHandwriting, type GradeResult, type Point } from '../utils/strokeGrader';

interface HandwritingPadProps {
  char: string;
  defaultShowGuide?: boolean;
  forceShowGuide?: boolean;
  submitLabel?: string;
  disabled?: boolean;
  onGraded: (result: GradeResult) => void;
}

export const HandwritingPad: React.FC<HandwritingPadProps> = ({
  char,
  defaultShowGuide = true,
  forceShowGuide = false,
  submitLabel = '施放筆順咒語！',
  disabled = false,
  onGraded,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [strokes, setStrokes] = useState<Point[][]>([]);
  const currentStrokeRef = useRef<Point[]>([]);
  const isDrawingRef = useRef(false);

  const [showGuide, setShowGuide] = useState(defaultShowGuide);
  const [animatingIdx, setAnimatingIdx] = useState<number | null>(null);
  const animTimerRef = useRef<number | null>(null);

  const refPaths = getStrokePaths(char);
  const effectiveShowGuide = forceShowGuide || showGuide;

  // Reset pad when target character changes
  useEffect(() => {
    setStrokes([]);
    currentStrokeRef.current = [];
    isDrawingRef.current = false;
    setShowGuide(defaultShowGuide);
    stopAnimation();
  }, [char, defaultShowGuide]);

  useEffect(() => {
    return () => stopAnimation();
  }, []);

  function stopAnimation() {
    if (animTimerRef.current !== null) {
      window.clearInterval(animTimerRef.current);
      animTimerRef.current = null;
    }
    setAnimatingIdx(null);
  }

  function playStrokeAnimation() {
    if (refPaths.length === 0) return;
    stopAnimation();
    setShowGuide(true);
    let idx = 0;
    setAnimatingIdx(0);
    animTimerRef.current = window.setInterval(() => {
      idx += 1;
      if (idx >= refPaths.length) {
        stopAnimation();
      } else {
        setAnimatingIdx(idx);
      }
    }, 780);
  }

  // Redraw canvas whenever strokes change
  useEffect(() => {
    redrawCanvas(strokes, null);
  }, [strokes]);

  function redrawCanvas(allStrokes: Point[][], active: Point[] | null) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));

    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const drawOne = (pts: Point[], color: string) => {
      if (pts.length === 0) return;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = Math.max(8, w * 0.042);

      if (pts.length === 1) {
        ctx.beginPath();
        ctx.arc(pts[0].x * w, pts[0].y * h, ctx.lineWidth / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(pts[0].x * w, pts[0].y * h);
        for (let i = 1; i < pts.length - 1; i++) {
          const midX = ((pts[i].x + pts[i + 1].x) / 2) * w;
          const midY = ((pts[i].y + pts[i + 1].y) / 2) * h;
          ctx.quadraticCurveTo(pts[i].x * w, pts[i].y * h, midX, midY);
        }
        const last = pts[pts.length - 1];
        ctx.lineTo(last.x * w, last.y * h);
        ctx.stroke();
      }
      ctx.restore();
    };

    allStrokes.forEach((s) => drawOne(s, '#2F2522'));
    if (active && active.length > 0) {
      drawOne(active, '#D94E78');
    }
  }

  function getNormPoint(e: React.PointerEvent<HTMLCanvasElement>): Point {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
    };
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    if (disabled) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    const pt = getNormPoint(e);
    currentStrokeRef.current = [pt];
    redrawCanvas(strokes, currentStrokeRef.current);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!isDrawingRef.current || disabled) return;
    const pt = getNormPoint(e);
    const cur = currentStrokeRef.current;
    const last = cur[cur.length - 1];
    if (!last || Math.hypot(pt.x - last.x, pt.y - last.y) > 0.008) {
      cur.push(pt);
      redrawCanvas(strokes, cur);
    }
  }

  function finishStroke() {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    const finished = [...currentStrokeRef.current];
    currentStrokeRef.current = [];
    if (finished.length > 0) {
      setStrokes((prev) => [...prev, finished]);
    }
  }

  function handleUndo() {
    setStrokes((prev) => prev.slice(0, -1));
  }

  function handleClear() {
    setStrokes([]);
    currentStrokeRef.current = [];
  }

  function handleSubmit() {
    const res = gradeHandwriting(strokes, refPaths);
    onGraded(res);
  }

  // Highlight the next expected stroke when guide is visible
  const nextStrokeIdx =
    animatingIdx !== null
      ? animatingIdx
      : strokes.length < refPaths.length
      ? strokes.length
      : -1;

  return (
    <div className="hw-wrapper">
      <div className="hw-toolbar">
        <div className="hw-stroke-counter">
          筆畫：<strong>{strokes.length}</strong> / {refPaths.length || '?'}
        </div>
        <div className="hw-tool-buttons">
          <button
            type="button"
            className="btn-chip"
            onClick={playStrokeAnimation}
            title="播放筆順動畫"
          >
            <Play size={14} /> 筆順
          </button>
          <button
            type="button"
            className={`btn-chip ${effectiveShowGuide ? 'active' : ''}`}
            onClick={() => setShowGuide((v) => !v)}
            title="切換描紅底稿"
          >
            {effectiveShowGuide ? <Eye size={14} /> : <EyeOff size={14} />}
            {effectiveShowGuide ? '描紅開' : '描紅關'}
          </button>
          <button
            type="button"
            className="btn-chip"
            onClick={handleUndo}
            disabled={strokes.length === 0 || disabled}
            title="復原上一筆"
          >
            <Undo2 size={14} />
          </button>
          <button
            type="button"
            className="btn-chip"
            onClick={handleClear}
            disabled={strokes.length === 0 || disabled}
            title="全部清除"
          >
            <RotateCcw size={14} />
          </button>
        </div>
      </div>

      <div className="hw-stage">
        {/* Background Washi Grid + KanjiVG Reference Overlay */}
        <svg className="hw-guide-svg" viewBox="0 0 109 109" aria-hidden="true">
          {/* 田字格 dashed crosshairs */}
          <line x1="54.5" y1="2" x2="54.5" y2="107" className="hw-grid-line" />
          <line x1="2" y1="54.5" x2="107" y2="54.5" className="hw-grid-line" />
          <rect x="3" y="3" width="103" height="103" rx="6" className="hw-grid-border" />

          {effectiveShowGuide &&
            refPaths.map((d, idx) => {
              const isAnimActive = animatingIdx === idx;
              const isPastAnim = animatingIdx !== null && idx < animatingIdx;
              const isNext = animatingIdx === null && idx === nextStrokeIdx;
              const isDone = animatingIdx === null && idx < strokes.length;

              let cls = 'hw-ref-stroke';
              if (isAnimActive) cls += ' animating';
              else if (isPastAnim) cls += ' anim-past';
              else if (isNext) cls += ' next-guide';
              else if (isDone) cls += ' done-guide';

              return (
                <path
                  key={`${char}-${idx}-${animatingIdx === idx ? 'a' : 's'}`}
                  d={d}
                  className={cls}
                />
              );
            })}
        </svg>

        {/* Interactive Drawing Canvas */}
        <canvas
          ref={canvasRef}
          className="hw-canvas"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
        />
      </div>

      <button
        type="button"
        className="btn-primary hw-submit"
        onClick={handleSubmit}
        disabled={strokes.length === 0 || disabled}
      >
        <Sparkles size={18} />
        {submitLabel}
      </button>
    </div>
  );
};
