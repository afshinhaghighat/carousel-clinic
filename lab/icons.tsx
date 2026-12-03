const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
const svg = (children: React.ReactNode) => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">{children}</svg>
);
export const Icons = {
  snap: svg(<><rect x="2.5" y="6" width="7" height="12" rx="2" {...P} /><rect x="11" y="6" width="7" height="12" rx="2" {...P} /><path d="M20.5 8v8" {...P} /></>),
  a11y: svg(<><circle cx="12" cy="4.5" r="1.8" {...P} /><path d="M5 8.5l7 1.5 7-1.5M12 10v4.5l-3 6M12 14.5l3 6" {...P} /></>),
  play: svg(<><circle cx="12" cy="12" r="9" {...P} /><path d="M10 8.5v7l5.5-3.5z" {...P} /></>),
  rtl: svg(<><path d="M20 7H6m0 0l3.5-3.5M6 7l3.5 3.5M4 17h14m0 0l-3.5-3.5M18 17l-3.5 3.5" {...P} /></>),
  widths: svg(<><rect x="2.5" y="6" width="9" height="12" rx="2" {...P} /><rect x="13.5" y="6" width="4" height="12" rx="1.5" {...P} /><rect x="19.5" y="6" width="2" height="12" rx="1" {...P} /></>),
  resize: svg(<><path d="M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6" {...P} /></>),
  events: svg(<><path d="M3 12h4l2.5-6 4 12 2.5-6H21" {...P} /></>),
  box: svg(<><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z M4 7.5l8 4.5 8-4.5M12 12v9" {...P} /></>),
  github: (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.4-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z" /></svg>
  ),
};
