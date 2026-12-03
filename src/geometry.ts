/** Pure layout helpers, kept separate so they can be unit-tested. */

export interface Box {
  left: number;
  right: number;
}

export interface Snapport {
  /** Viewport box minus scroll-padding. */
  start: number;
  end: number;
}

/** Distance from the slide's leading edge to the snapport's leading edge, in physical px (+ = further along scroll). */
export function edgeDelta(slide: Box, port: Box & { padStart: number }, rtl: boolean): number {
  return rtl ? port.right - port.padStart - slide.right : slide.left - (port.left + port.padStart);
}

/** Index of the slide whose leading edge is closest to the snapport's leading edge. */
export function nearestIndex(deltas: number[]): number {
  let best = 0;
  let bestDist = Infinity;
  deltas.forEach((d, i) => {
    const dist = Math.abs(d);
    if (dist < bestDist - 0.5) {
      best = i;
      bestDist = dist;
    }
  });
  return best;
}

/** Fraction (0..1) of a slide's width that lies inside the viewport box. */
export function visibleRatio(slide: Box, port: Box): number {
  const width = slide.right - slide.left;
  if (width <= 0) return 0;
  const overlap = Math.min(slide.right, port.right) - Math.max(slide.left, port.left);
  return Math.max(0, Math.min(1, overlap / width));
}

/** Next index for a step of +1/-1, wrapping or clamping. */
export function stepIndex(index: number, step: 1 | -1, count: number, loop: boolean): number {
  if (count <= 0) return 0;
  const next = index + step;
  if (loop) return (next + count) % count;
  return Math.max(0, Math.min(count - 1, next));
}
