import { useState } from 'react';

export const REPO = 'https://github.com/afshinhaghighat/carousel-clinic';
export const NPM = 'https://www.npmjs.com/package/carousel-clinic';

export const FA_LABELS = {
  previous: 'اسلاید قبلی',
  next: 'اسلاید بعدی',
  play: 'شروع نمایش خودکار',
  pause: 'توقف نمایش خودکار',
  pagination: 'انتخاب اسلاید',
  goTo: (n: number, c: number) => `اسلاید ${n.toLocaleString('fa-IR')} از ${c.toLocaleString('fa-IR')}`,
  slide: (n: number, c: number) => `${n.toLocaleString('fa-IR')} از ${c.toLocaleString('fa-IR')}`,
};

export function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="copy"
      aria-label={done ? 'Copied' : `${label}: ${text}`}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          setTimeout(() => setDone(false), 1400);
        } catch {
          /* clipboard unavailable */
        }
      }}
    >
      {done ? (
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
      ) : (
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="3" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M16 5.5A2.5 2.5 0 0 0 13.5 3h-7A2.5 2.5 0 0 0 4 5.5v7A2.5 2.5 0 0 0 6.5 15" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
      )}
    </button>
  );
}

export function Pulse({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 24" width="36" height="18" aria-hidden="true">
      <path d="M2 13h9l3-7 5 14 4-10 3 3h20" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Page-load reference time for the event log and vitals monitor. */
export const T0 = typeof performance !== 'undefined' ? performance.now() : 0;
