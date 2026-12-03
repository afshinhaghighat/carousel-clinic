import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Carousel,
  type AutoplayChangeEvent,
  type CarouselHandle,
  type ReducedMotionSetting,
  type SlideChangeEvent,
} from '../src';
import { InteractiveCard, MIXED_WIDTHS, SlideCard } from './slides';
import { FA_LABELS, REPO, T0 } from './shared';
import { Vitals } from './Vitals';

type WidthMode = 'full' | 'peek' | 'mixed';

interface LogEntry {
  n: number;
  t: number;
  kind: 'slide' | 'settle' | 'autoplay';
  text: string;
}



export type { LogEntry };

export function Clinic() {
  const [count, setCount] = useState(6);
  const [widthMode, setWidthMode] = useState<WidthMode>('full');
  const [dir, setDir] = useState<'ltr' | 'rtl'>('ltr');
  const [loop, setLoop] = useState(false);
  const [autoplay, setAutoplay] = useState(true);
  const [interval, setIntervalMs] = useState(3000);
  const [pauseOnHover, setPauseOnHover] = useState(true);
  const [pauseOnFocus, setPauseOnFocus] = useState(true);
  const [stopOnInteraction, setStopOnInteraction] = useState(true);
  const [reducedMotion, setReducedMotion] = useState<ReducedMotionSetting>('system');
  const [controls, setControls] = useState(true);
  const [pagination, setPagination] = useState(true);
  const [interactive, setInteractive] = useState(true);

  const [active, setActive] = useState({ index: 0, id: 'slide-1' });
  const [auto, setAuto] = useState<{ playing: boolean; suspended: boolean } | null>(null);
  const [log, setLog] = useState<LogEntry[]>([]);
  const seq = useRef(0);
  const api = useRef<CarouselHandle>(null);
  const [gotoId, setGotoId] = useState('slide-3');

  const push = useCallback((kind: LogEntry['kind'], text: string) => {
    seq.current += 1;
    const entry = { n: seq.current, t: Math.round(performance.now() - T0), kind, text };
    setLog((l) => [entry, ...l].slice(0, 60));
  }, []);

  const onSlideChange = useCallback(
    (e: SlideChangeEvent) => {
      setActive({ index: e.index, id: e.id });
      push('slide', `slidechange ${e.previousIndex} → ${e.index} (${e.id}) · ${e.reason}`);
    },
    [push],
  );
  const onAutoplayChange = useCallback(
    (e: AutoplayChangeEvent) => {
      setAuto({ playing: e.playing, suspended: e.suspended });
      push('autoplay', `autoplay ${e.playing ? (e.suspended ? 'suspended' : 'running') : 'stopped'} · ${e.reason}`);
    },
    [push],
  );

  const autoplayProp = useMemo(
    () => (autoplay ? { interval, pauseOnHover, pauseOnFocus, stopOnInteraction } : false),
    [autoplay, interval, pauseOnHover, pauseOnFocus, stopOnInteraction],
  );

  const rtl = dir === 'rtl';
  const slideIds = Array.from({ length: count }, (_, i) => `slide-${i + 1}`);
  const width = (i: number) => (widthMode === 'full' ? undefined : widthMode === 'peek' ? '82%' : MIXED_WIDTHS[i % 12]);
  // Read the initial state once the carousel has mounted (and again when it remounts).
  useEffect(() => {
    const s = api.current?.getState();
    if (!s) return;
    setAuto({ playing: s.playing, suspended: s.suspended });
    setActive({ index: s.index, id: s.id });
  }, [count, widthMode, interactive]);
  const playing = auto?.playing ?? false;
  const suspended = auto?.suspended ?? false;

  const snippet = buildSnippet({ count, widthMode, dir, loop, autoplay, interval, pauseOnHover, pauseOnFocus, stopOnInteraction, reducedMotion, controls, pagination });

  return (
    <section id="clinic" className="clinic" aria-labelledby="clinic-title">
      <div className="section-head">
        <p className="eyebrow">The clinic</p>
        <h2 id="clinic-title">Examine every behavior.</h2>
        <p className="lede">
          A test bench for the component. Change the configuration, then swipe, tab, resize or flip direction and watch the vitals.
          Every event the carousel emits shows up on the monitor and in the log.
        </p>
      </div>
      <div className="lab-grid">
        <section className="specimen" aria-label="Specimen">
          <Carousel
            key={`${count}-${widthMode}-${interactive}`}
            ref={api}
            label="Demo slides"
            dir={dir}
            loop={loop}
            autoplay={autoplayProp}
            reducedMotion={reducedMotion}
            controls={controls}
            pagination={pagination}
            onSlideChange={onSlideChange}
            onAutoplayChange={onAutoplayChange}
            onSettle={(e) => push('settle', `settle at ${e.index} (${e.id})`)}
            labels={rtl ? FA_LABELS : undefined}
            className={widthMode !== 'full' ? 'lab-carousel lab-carousel-gap' : 'lab-carousel'}
          >
            {slideIds.map((id, i) => (
              <Carousel.Slide key={id} id={id} width={width(i)}>
                {interactive && i === 1 ? <InteractiveCard n={i} /> : <SlideCard n={i} rtl={rtl} />}
              </Carousel.Slide>
            ))}
          </Carousel>

          <dl className="inspector" aria-label="Live state">
            <div>
              <dt>active</dt>
              <dd data-testid="state-index">{active.index}</dd>
            </div>
            <div>
              <dt>id</dt>
              <dd data-testid="state-id">{active.id}</dd>
            </div>
            <div>
              <dt>autoplay</dt>
              <dd data-testid="state-autoplay">{!autoplay ? 'off' : playing ? (suspended ? 'suspended' : 'running') : 'stopped'}</dd>
            </div>
            <div>
              <dt>dir</dt>
              <dd>{dir}</dd>
            </div>
          </dl>

          <div className="api-row" role="group" aria-label="Imperative API">
            <button type="button" onClick={() => api.current?.prev()}>ref.prev()</button>
            <button type="button" onClick={() => api.current?.next()}>ref.next()</button>
            <button type="button" onClick={() => api.current?.play()}>ref.play()</button>
            <button type="button" onClick={() => api.current?.pause()}>ref.pause()</button>
            <span className="goto">
              <select aria-label="Slide id" value={gotoId} onChange={(e) => setGotoId(e.target.value)}>
                {slideIds.map((id) => (
                  <option key={id}>{id}</option>
                ))}
              </select>
              <button type="button" onClick={() => api.current?.goTo(gotoId)}>ref.goTo(id)</button>
            </span>
          </div>

          <Vitals events={log} />

          <section className="log" aria-label="Event log">
            <div className="log-head">
              <h3>Event log</h3>
              <button type="button" onClick={() => setLog([])}>Clear</button>
            </div>
            <ol data-testid="event-log">
              {log.length === 0 && <li className="muted">Interact with the carousel to see events.</li>}
              {log.map((e) => (
                <li key={e.n} className={`log-${e.kind}`}>
                  <time>{(e.t / 1000).toFixed(2)}s</time> {e.text}
                </li>
              ))}
            </ol>
          </section>
        </section>

        <aside className="panel" aria-label="Controls">
          <h3>Configuration</h3>
          <fieldset>
            <legend>Slides</legend>
            <label>
              Count <output>{count}</output>
              <input type="range" min={2} max={12} value={count} onChange={(e) => setCount(+e.target.value)} />
            </label>
            <Radio name="width" value={widthMode} onChange={setWidthMode} options={[['full', 'Full width'], ['peek', 'Peek next'], ['mixed', 'Mixed widths']]} />
            <Check checked={interactive} onChange={setInteractive}>Interactive content on slide 2</Check>
          </fieldset>
          <fieldset>
            <legend>Direction</legend>
            <Radio name="dir" value={dir} onChange={setDir} options={[['ltr', 'LTR'], ['rtl', 'RTL (Persian labels)']]} />
          </fieldset>
          <fieldset>
            <legend>Navigation</legend>
            <Check checked={loop} onChange={setLoop}>Loop at the ends</Check>
            <Check checked={controls} onChange={setControls}>Previous / next buttons</Check>
            <Check checked={pagination} onChange={setPagination}>Pagination</Check>
          </fieldset>
          <fieldset>
            <legend>Autoplay</legend>
            <Check checked={autoplay} onChange={setAutoplay}>Enabled</Check>
            <label>
              Interval <output>{interval} ms</output>
              <input type="range" min={1000} max={8000} step={500} value={interval} disabled={!autoplay} onChange={(e) => setIntervalMs(+e.target.value)} />
            </label>
            <Check checked={pauseOnHover} disabled={!autoplay} onChange={setPauseOnHover}>Hold while hovered</Check>
            <Check checked={pauseOnFocus} disabled={!autoplay} onChange={setPauseOnFocus}>Hold while focused</Check>
            <Check checked={stopOnInteraction} disabled={!autoplay} onChange={setStopOnInteraction}>Stop after manual interaction</Check>
          </fieldset>
          <fieldset>
            <legend>Reduced motion</legend>
            <Radio name="rm" value={reducedMotion} onChange={setReducedMotion} options={[['system', 'Follow system'], ['always', 'Always'], ['never', 'Never']]} />
          </fieldset>

          <h3>Your JSX</h3>
          <pre className="snippet">
            <code>{snippet}</code>
          </pre>
        </aside>
      </div>

      <div id="acceptance" className="checks">
        <h3>Acceptance checks you can run here</h3>
        <ol>
          <li>
            <strong>Keyboard.</strong> Tab to the slides, press <kbd>→</kbd>/<kbd>←</kbd>, <kbd>Home</kbd>, <kbd>End</kbd>. The active dot follows,
            and autoplay reports <em>suspended · focus</em> then <em>stopped · interaction</em>.
          </li>
          <li>
            <strong>Swipe.</strong> Swipe or trackpad-scroll the slides. Pagination updates during the gesture and a <em>settle</em> event follows.
          </li>
          <li>
            <strong>Resize.</strong> Pick a slide, then resize the window. The same slide stays in view and its dot stays active.
          </li>
          <li>
            <strong>RTL.</strong> Switch to RTL. Arrows, swipe direction and arrow keys mirror; slide 1 starts on the right.
          </li>
          <li>
            <strong>Reduced motion.</strong> Choose <em>Always</em>. Autoplay stops with reason <em>reduced-motion</em> and moves jump instead of
            animating.
          </li>
        </ol>
        <p className="muted">
          The same checks run automatically in Playwright on every push. See <a href={`${REPO}/blob/main/docs/acceptance.md`}>docs/acceptance.md</a>.
        </p>
      </div>

    </section>
  );
}


function Check(props: { checked: boolean; disabled?: boolean; onChange: (v: boolean) => void; children: React.ReactNode }) {
  return (
    <label className="check">
      <input type="checkbox" checked={props.checked} disabled={props.disabled} onChange={(e) => props.onChange(e.target.checked)} />
      {props.children}
    </label>
  );
}

function Radio<T extends string>(props: { name: string; value: T; onChange: (v: T) => void; options: [T, string][] }) {
  return (
    <div className="radios" role="radiogroup">
      {props.options.map(([v, text]) => (
        <label key={v} className="check">
          <input type="radio" name={props.name} checked={props.value === v} onChange={() => props.onChange(v)} />
          {text}
        </label>
      ))}
    </div>
  );
}

function buildSnippet(o: {
  count: number;
  widthMode: WidthMode;
  dir: string;
  loop: boolean;
  autoplay: boolean;
  interval: number;
  pauseOnHover: boolean;
  pauseOnFocus: boolean;
  stopOnInteraction: boolean;
  reducedMotion: string;
  controls: boolean;
  pagination: boolean;
}) {
  const attrs = ['label="Featured"'];
  if (o.dir === 'rtl') attrs.push('dir="rtl"');
  if (o.loop) attrs.push('loop');
  if (o.autoplay) {
    const opts: string[] = [];
    if (o.interval !== 5000) opts.push(`interval: ${o.interval}`);
    if (!o.pauseOnHover) opts.push('pauseOnHover: false');
    if (!o.pauseOnFocus) opts.push('pauseOnFocus: false');
    if (!o.stopOnInteraction) opts.push('stopOnInteraction: false');
    attrs.push(opts.length ? `autoplay={{ ${opts.join(', ')} }}` : 'autoplay');
  }
  if (o.reducedMotion !== 'system') attrs.push(`reducedMotion="${o.reducedMotion}"`);
  if (!o.controls) attrs.push('controls={false}');
  if (!o.pagination) attrs.push('pagination={false}');
  attrs.push('onSlideChange={(e) => console.log(e.index, e.reason)}');
  const w = o.widthMode === 'peek' ? ' width="82%"' : o.widthMode === 'mixed' ? ' width={widths[i]}' : '';
  return `import { Carousel } from 'carousel-clinic';
import 'carousel-clinic/styles.css';

<Carousel
  ${attrs.join('\n  ')}
>
  {slides.map((s, i) => (
    <Carousel.Slide key={s.id} id={s.id}${w}>
      <img src={s.src} alt={s.alt} />
    </Carousel.Slide>
  ))}
</Carousel>
// ${o.count} slides`;
}
