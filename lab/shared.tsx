import { useState } from 'react';
import { Activity, Check, Copy } from 'lucide-react';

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
      {done ? <Check size={16} strokeWidth={2.4} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
    </button>
  );
}

export function Pulse({ className }: { className?: string }) {
  return <Activity className={className} size={20} strokeWidth={2.4} aria-hidden="true" />;
}

/** Page-load reference time for the event log and vitals monitor. */
export const T0 = typeof performance !== 'undefined' ? performance.now() : 0;
