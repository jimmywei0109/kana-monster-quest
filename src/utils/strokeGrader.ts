export interface Point {
  x: number; // normalized 0..1
  y: number; // normalized 0..1
}

export interface StrokeGradeDetail {
  strokeIndex: number;
  score: number; // 0..100
  directionOk: boolean;
}

export interface GradeResult {
  passed: boolean;
  score: number; // 0..100
  rankLabel: string;
  feedbackZh: string;
  strokeDetails: StrokeGradeDetail[];
}

const SAMPLE_COUNT = 24;
const KANJIVG_SIZE = 109;

function dist(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function resamplePoints(pts: Point[], n = SAMPLE_COUNT): Point[] {
  if (pts.length === 0) return [];
  if (pts.length === 1) return Array.from({ length: n }, () => ({ ...pts[0] }));

  const segLengths: number[] = [0];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    total += dist(pts[i - 1], pts[i]);
    segLengths.push(total);
  }
  if (total < 1e-6) {
    return Array.from({ length: n }, () => ({ ...pts[0] }));
  }

  const out: Point[] = [];
  let segIdx = 0;
  for (let i = 0; i < n; i++) {
    const target = (i / (n - 1)) * total;
    while (segIdx < segLengths.length - 2 && segLengths[segIdx + 1] < target) {
      segIdx++;
    }
    const l0 = segLengths[segIdx];
    const l1 = segLengths[segIdx + 1];
    const span = l1 - l0;
    const t = span > 1e-6 ? (target - l0) / span : 0;
    const p0 = pts[segIdx];
    const p1 = pts[segIdx + 1];
    out.push({
      x: p0.x + (p1.x - p0.x) * t,
      y: p0.y + (p1.y - p0.y) * t,
    });
  }
  return out;
}

const svgSampleCache = new Map<string, Point[]>();

export function sampleKanjiVgPath(d: string, n = SAMPLE_COUNT): Point[] {
  const key = `${d}__${n}`;
  const cached = svgSampleCache.get(key);
  if (cached) return cached;

  const pathEl = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  pathEl.setAttribute('d', d);
  const len = pathEl.getTotalLength();
  const pts: Point[] = [];
  if (len <= 0) {
    pts.push({ x: 0.5, y: 0.5 });
  } else {
    for (let i = 0; i < n; i++) {
      const p = pathEl.getPointAtLength((i / (n - 1)) * len);
      pts.push({ x: p.x / KANJIVG_SIZE, y: p.y / KANJIVG_SIZE });
    }
  }
  svgSampleCache.set(key, pts);
  return pts;
}

function getBoundingBox(strokes: Point[][]) {
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;
  for (const s of strokes) {
    for (const p of s) {
      if (p.x < minX) minX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.x > maxX) maxX = p.x;
      if (p.y > maxY) maxY = p.y;
    }
  }
  return {
    minX,
    minY,
    maxX,
    maxY,
    w: Math.max(0.05, maxX - minX),
    h: Math.max(0.05, maxY - minY),
    cx: (minX + maxX) / 2,
    cy: (minY + maxY) / 2,
  };
}

/**
 * Aligns user strokes gently toward reference character's bounding box
 * (so writing slightly smaller or slightly off-center on a phone screen is forgiven,
 * while preserving relative stroke proportions & positions).
 */
function alignUserToRef(userStrokes: Point[][], refStrokes: Point[][]): Point[][] {
  const uBox = getBoundingBox(userStrokes);
  const rBox = getBoundingBox(refStrokes);
  const uScale = Math.max(uBox.w, uBox.h);
  const rScale = Math.max(rBox.w, rBox.h);
  // Blend between raw position and softly aligned position (70% aligned, 30% raw)
  const scaleRatio = Math.min(2.2, Math.max(0.45, rScale / uScale));

  return userStrokes.map((stroke) =>
    stroke.map((p) => {
      const alignedX = (p.x - uBox.cx) * scaleRatio + rBox.cx;
      const alignedY = (p.y - uBox.cy) * scaleRatio + rBox.cy;
      return {
        x: alignedX * 0.72 + p.x * 0.28,
        y: alignedY * 0.72 + p.y * 0.28,
      };
    })
  );
}

function centroid(pts: Point[]): Point {
  let sx = 0,
    sy = 0;
  for (const p of pts) {
    sx += p.x;
    sy += p.y;
  }
  return { x: sx / pts.length, y: sy / pts.length };
}

function directionCosine(u: Point[], r: Point[]): number {
  // Compare start->end AND start->mid->end vectors for curved strokes (like あ, の, つ)
  const pairs: [number, number][] = [
    [0, u.length - 1],
    [0, Math.floor(u.length / 2)],
    [Math.floor(u.length / 2), u.length - 1],
  ];
  let sum = 0;
  let weightSum = 0;
  for (const [a, b] of pairs) {
    const ux = u[b].x - u[a].x;
    const uy = u[b].y - u[a].y;
    const rx = r[b].x - r[a].x;
    const ry = r[b].y - r[a].y;
    const uLen = Math.hypot(ux, uy);
    const rLen = Math.hypot(rx, ry);
    if (rLen < 0.04) continue; // very short dot: direction doesn't matter
    if (uLen < 0.02) {
      sum += 0.2;
      weightSum += 1;
      continue;
    }
    const cos = (ux * rx + uy * ry) / (uLen * rLen);
    sum += cos;
    weightSum += 1;
  }
  if (weightSum === 0) return 1; // dot stroke
  return sum / weightSum;
}

function scoreSingleStroke(userPts: Point[], refPts: Point[]): StrokeGradeDetail & { index?: number } {
  const u = resamplePoints(userPts, SAMPLE_COUNT);
  const r = resamplePoints(refPts, SAMPLE_COUNT);

  // 1. Absolute (aligned-character) point-to-point distance
  let absSum = 0;
  for (let i = 0; i < SAMPLE_COUNT; i++) {
    absSum += dist(u[i], r[i]);
  }
  const absMean = absSum / SAMPLE_COUNT;
  // Forgiving curve: distance 0 -> 100, distance 0.28 -> 40, distance 0.45 -> 0
  const absScore = Math.max(0, Math.min(100, 100 - absMean * 220));

  // 2. Local shape distance (centroid-aligned)
  const uc = centroid(u);
  const rc = centroid(r);
  let shapeSum = 0;
  for (let i = 0; i < SAMPLE_COUNT; i++) {
    const du = { x: u[i].x - uc.x, y: u[i].y - uc.y };
    const dr = { x: r[i].x - rc.x, y: r[i].y - rc.y };
    shapeSum += dist(du, dr);
  }
  const shapeMean = shapeSum / SAMPLE_COUNT;
  const shapeScore = Math.max(0, Math.min(100, 100 - shapeMean * 260));

  // 3. Direction similarity
  const cos = directionCosine(u, r);
  const directionOk = cos >= -0.05;
  const dirScore = Math.max(0, Math.min(100, ((cos + 1) / 2) * 100));

  let combined = absScore * 0.48 + shapeScore * 0.30 + dirScore * 0.22;
  // If user drew a non-dot stroke backwards, cap score gently
  if (!directionOk) {
    combined = Math.min(combined, 42);
  }

  return {
    strokeIndex: 0,
    score: Math.round(combined),
    directionOk,
  };
}

export function gradeHandwriting(
  rawUserStrokes: Point[][],
  referenceSvgPaths: string[]
): GradeResult {
  const expectedCount = referenceSvgPaths.length;
  const userCount = rawUserStrokes.length;

  if (userCount === 0) {
    return {
      passed: false,
      score: 0,
      rankLabel: '尚未下筆',
      feedbackZh: '請在畫板上用手指寫出這個字喔！',
      strokeDetails: [],
    };
  }

  if (expectedCount === 0) {
    return {
      passed: true,
      score: 85,
      rankLabel: '書寫完成',
      feedbackZh: '太棒了！繼續前進吧！',
      strokeDetails: [],
    };
  }

  // Stroke count check (forgive +/- 1 ONLY if character has >= 7 strokes; otherwise exact count keeps stroke order meaningful)
  const countDiff = Math.abs(userCount - expectedCount);
  const allowDiff = expectedCount >= 7 ? 1 : 0;
  if (countDiff > allowDiff) {
    return {
      passed: false,
      score: Math.max(10, 45 - countDiff * 12),
      rankLabel: '筆畫數不符',
      feedbackZh: `你寫了 ${userCount} 畫，這個字標準是 ${expectedCount} 畫喔！可以點「播放筆順」參考一下。`,
      strokeDetails: [],
    };
  }

  const refStrokes = referenceSvgPaths.map((d) => sampleKanjiVgPath(d, SAMPLE_COUNT));
  const alignedUser = alignUserToRef(rawUserStrokes, refStrokes);

  const pairCount = Math.min(alignedUser.length, refStrokes.length);
  const details: StrokeGradeDetail[] = [];
  let sumScore = 0;
  let worstStroke = -1;
  let worstScore = 101;
  let reversedStroke = -1;

  for (let i = 0; i < pairCount; i++) {
    const res = scoreSingleStroke(alignedUser[i], refStrokes[i]);
    const detail: StrokeGradeDetail = {
      strokeIndex: i,
      score: res.score,
      directionOk: res.directionOk,
    };
    details.push(detail);
    sumScore += res.score;
    if (res.score < worstScore) {
      worstScore = res.score;
      worstStroke = i;
    }
    if (!res.directionOk && reversedStroke === -1) {
      reversedStroke = i;
    }
  }

  // Small penalty if stroke count differed by 1 on complex kanji
  const avg = Math.round(sumScore / pairCount) - countDiff * 8;
  const finalScore = Math.max(0, Math.min(100, avg));

  // Forgiving pass threshold for finger-drawing on mobile
  const passed = finalScore >= 56 && worstScore >= 26 && reversedStroke === -1;

  let rankLabel = '再試一次';
  let feedbackZh = '';

  if (passed) {
    if (finalScore >= 86) {
      rankLabel = '極意美字！';
      feedbackZh = '筆順與字形都超漂亮，咒語威力全開！';
    } else if (finalScore >= 72) {
      rankLabel = '漂亮施法！';
      feedbackZh = '寫得很工整，小怪獸開心地發動了技能！';
    } else {
      rankLabel = '成功寫出！';
      feedbackZh = '字形已成功辨識，多練幾次會更流暢喔！';
    }
  } else if (reversedStroke !== -1) {
    rankLabel = '筆畫方向提醒';
    feedbackZh = `第 ${reversedStroke + 1} 筆的起筆方向好像相反了，點「播放筆順」看看方向吧！`;
  } else {
    rankLabel = '差一點點！';
    feedbackZh = `第 ${worstStroke + 1} 筆的位置或形狀有點偏差（綜合 ${finalScore} 分），開啟描紅再寫一次吧！`;
  }

  return {
    passed,
    score: finalScore,
    rankLabel,
    feedbackZh,
    strokeDetails: details,
  };
}
