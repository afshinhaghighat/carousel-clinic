import { edgeDelta, nearestIndex, stepIndex, visibleRatio } from '../src/geometry';

describe('stepIndex', () => {
  it('clamps without loop', () => {
    expect(stepIndex(0, -1, 5, false)).toBe(0);
    expect(stepIndex(4, 1, 5, false)).toBe(4);
    expect(stepIndex(2, 1, 5, false)).toBe(3);
  });
  it('wraps with loop', () => {
    expect(stepIndex(0, -1, 5, true)).toBe(4);
    expect(stepIndex(4, 1, 5, true)).toBe(0);
  });
  it('handles empty carousels', () => {
    expect(stepIndex(0, 1, 0, true)).toBe(0);
  });
});

describe('nearestIndex', () => {
  it('picks the smallest absolute delta', () => {
    expect(nearestIndex([-300, -20, 280, 580])).toBe(1);
    expect(nearestIndex([0, 300, 600])).toBe(0);
  });
  it('prefers the earlier slide on a tie', () => {
    expect(nearestIndex([-150, 150])).toBe(0);
  });
});

describe('edgeDelta', () => {
  const port = { left: 100, right: 500, padStart: 0 };
  it('measures from the left edge in LTR', () => {
    expect(edgeDelta({ left: 300, right: 700 }, port, false)).toBe(200);
  });
  it('measures from the right edge in RTL', () => {
    expect(edgeDelta({ left: -300, right: 100 }, port, true)).toBe(400);
  });
  it('respects scroll-padding', () => {
    expect(edgeDelta({ left: 124, right: 400 }, { ...port, padStart: 24 }, false)).toBe(0);
  });
});

describe('visibleRatio', () => {
  it('computes overlap', () => {
    expect(visibleRatio({ left: 0, right: 100 }, { left: 50, right: 400 })).toBe(0.5);
    expect(visibleRatio({ left: 500, right: 600 }, { left: 0, right: 400 })).toBe(0);
    expect(visibleRatio({ left: 10, right: 20 }, { left: 0, right: 400 })).toBe(1);
  });
});
