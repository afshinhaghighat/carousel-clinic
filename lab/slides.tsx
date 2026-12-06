import { useState } from 'react';
import { Scene } from './Scene';

export const PALETTE = [
  ['#2f6feb', '#7aa7ff'],
  ['#e5484d', '#fecdd3'],
  ['#0f9d78', '#6fd3b4'],
  ['#8a4fff', '#c3a6ff'],
  ['#a16207', '#fde047'],
  ['#16708a', '#7fd1e8'],
  ['#b5357a', '#f2a1cb'],
  ['#4a5568', '#a0aec0'],
  ['#7a8f00', '#d4e36b'],
  ['#0d9488', '#5eead4'],
  ['#1e40af', '#93c5fd'],
  ['#9d174d', '#f9a8d4'],
];

export const TITLES = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo', 'Foxtrot', 'Golf', 'Hotel', 'India', 'Juliett', 'Kilo', 'Lima'];
export const TITLES_FA = ['یک', 'دو', 'سه', 'چهار', 'پنج', 'شش', 'هفت', 'هشت', 'نه', 'ده', 'یازده', 'دوازده'];

export const MIXED_WIDTHS = ['70%', '45%', '85%', '55%', '40%', '65%', '50%', '75%', '45%', '60%', '80%', '50%'];

export function SlideCard({ n, rtl }: { n: number; rtl?: boolean }) {
  return (
    <div className="card">
      <Scene seed={n} className="card-scene" />
      <span className="card-num">{rtl ? (n + 1).toLocaleString('fa-IR') : String(n + 1).padStart(2, '0')}</span>
      <span className="card-title">{rtl ? TITLES_FA[n % 12] : TITLES[n % 12]}</span>
    </div>
  );
}

export function InteractiveCard({ n }: { n: number }) {
  const [clicks, setClicks] = useState(0);
  const [a] = PALETTE[n % PALETTE.length];
  return (
    <div className="card card-interactive" style={{ '--tone': a } as React.CSSProperties}>
      <span className="card-num">{String(n + 1).padStart(2, '0')}</span>
      <p>Interactive slide: Tab reaches these controls only while the slide is visible.</p>
      <div className="card-row">
        <button type="button" onClick={() => setClicks((c) => c + 1)}>
          Clicked {clicks}×
        </button>
        <input aria-label={`Note for slide ${n + 1}`} placeholder="Type here…" />
        <a href="#acceptance">Acceptance checks</a>
      </div>
    </div>
  );
}
