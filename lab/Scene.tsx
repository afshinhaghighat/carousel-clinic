/** Hand-drawn-feeling SVG landscapes, generated from a seed so the demo needs no image assets. */

export interface Palette {
  sky: [string, string];
  sun: string;
  hills: [string, string, string];
}

export const PALETTES: Palette[] = [
  { sky: ['#ffd9b8', '#ff9e8a'], sun: '#fff4d6', hills: ['#f0776a', '#c94f5d', '#7d2f52'] },
  { sky: ['#cdeffd', '#8fd3f4'], sun: '#fffbe8', hills: ['#6cc4a1', '#3c9a7e', '#1f5f5b'] },
  { sky: ['#e8defa', '#b9a5f0'], sun: '#fff6e0', hills: ['#8f7ae6', '#6152c4', '#33307e'] },
  { sky: ['#fff0c4', '#ffcf6e'], sun: '#ffffff', hills: ['#f2a541', '#d9762b', '#8c3d1f'] },
  { sky: ['#1d2b53', '#3a4d8f'], sun: '#f6f1d1', hills: ['#5465a8', '#33407a', '#151d3f'] },
  { sky: ['#d7f5e9', '#9be3c6'], sun: '#fffdf2', hills: ['#58b38f', '#2f8a6c', '#175848'] },
  { sky: ['#ffe1ec', '#ffb3cc'], sun: '#fff7fb', hills: ['#ef7ba3', '#c94f84', '#7c2c5c'] },
  { sky: ['#e0f0ff', '#a9cdfa'], sun: '#ffffff', hills: ['#7fa8e8', '#4e78c4', '#25427e'] },
];

function rand(seed: number) {
  let s = seed * 9301 + 49297;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function hill(r: () => number, base: number, amp: number, w: number, h: number) {
  const pts = 5;
  let d = `M0 ${h} L0 ${base + (r() - 0.5) * amp}`;
  for (let i = 1; i <= pts; i++) {
    const x = (w / pts) * i;
    const cx = x - w / pts / 2;
    const y = base + (r() - 0.5) * amp;
    const cy = base - amp * (0.3 + r() * 0.7);
    d += ` Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return `${d} L${w} ${h} Z`;
}

export function Scene({ seed, palette, className, night }: { seed: number; palette?: Palette; className?: string; night?: boolean }) {
  const p = palette ?? PALETTES[seed % PALETTES.length];
  const r = rand(seed + 1);
  const W = 400;
  const H = 260;
  const id = `sc${seed}`;
  const sunX = 70 + r() * 260;
  const sunY = 60 + r() * 40;
  const isNight = night ?? p === PALETTES[4];
  return (
    <svg className={className} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.sky[1]} />
          <stop offset="1" stopColor={p.sky[0]} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-sky)`} />
      {isNight &&
        Array.from({ length: 22 }, (_, i) => (
          <circle key={i} cx={r() * W} cy={r() * H * 0.55} r={r() * 1.3 + 0.4} fill="#fff" opacity={0.5 + r() * 0.5} />
        ))}
      <circle cx={sunX} cy={sunY} r={34} fill={p.sun} opacity="0.35" />
      <circle cx={sunX} cy={sunY} r={22} fill={p.sun} />
      {!isNight && (
        <g fill="#fff" opacity="0.7">
          <ellipse cx={(sunX + 140) % W} cy={48} rx={34} ry={9} />
          <ellipse cx={(sunX + 160) % W} cy={40} rx={18} ry={9} />
        </g>
      )}
      <path d={hill(r, 160, 60, W, H)} fill={p.hills[0]} />
      <path d={hill(r, 195, 50, W, H)} fill={p.hills[1]} />
      <path d={hill(r, 230, 36, W, H)} fill={p.hills[2]} />
    </svg>
  );
}
