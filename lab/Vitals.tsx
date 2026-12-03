import { useEffect, useState } from 'react';
import type { LogEntry } from './Clinic';
import { T0 } from './shared';

const WINDOW_MS = 20000;

/** A heart-monitor style strip: each event is a blip, newest on the right. */
export function Vitals({ events }: { events: LogEntry[] }) {
  const [now, setNow] = useState(() => performance.now());
  useEffect(() => {
    let raf = 0;
    let last = 0;
    const tick = (t: number) => {
      if (t - last > 100) {
        setNow(t);
        last = t;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  const t0 = T0;
  const W = 600;
  const H = 70;
  const mid = 44;
  const visible = events.filter((e) => now - (t0 + e.t) < WINDOW_MS);
  const x = (e: LogEntry) => W - ((now - (t0 + e.t)) / WINDOW_MS) * W;
  const blip = (cx: number, kind: LogEntry['kind']) => {
    const h = kind === 'slide' ? 30 : kind === 'autoplay' ? 20 : 12;
    return `L${cx - 6} ${mid} L${cx - 3} ${mid + 6} L${cx} ${mid - h} L${cx + 3} ${mid + 10} L${cx + 6} ${mid}`;
  };
  const sorted = [...visible].sort((a, b) => a.t - b.t);
  let d = `M0 ${mid}`;
  sorted.forEach((e) => {
    d += ` ${blip(x(e), e.kind)}`;
  });
  d += ` L${W} ${mid}`;
  return (
    <figure className="vitals" aria-label="Event monitor: last 20 seconds">
      <figcaption>
        <span>Vitals · last 20 s</span>
        <span className="vitals-key">
          <i className="k-slide" /> slide <i className="k-autoplay" /> autoplay <i className="k-settle" /> settle
        </span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <pattern id="grid" width="20" height="14" patternUnits="userSpaceOnUse">
            <path d="M20 0H0V14" fill="none" stroke="currentColor" strokeOpacity="0.12" />
          </pattern>
        </defs>
        <rect width={W} height={H} fill="url(#grid)" />
        <path d={d} fill="none" className="vitals-line" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        {sorted.map((e) => (
          <circle key={e.n} cx={x(e)} cy={12} r="3" className={`dot-${e.kind}`} />
        ))}
      </svg>
    </figure>
  );
}
