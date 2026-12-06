import { useEffect, useRef, useState } from 'react';
import { Carousel, type CarouselHandle } from '../src';
import { Clinic } from './Clinic';
import { Icons } from './icons';
import { Scene } from './Scene';
import { CopyButton, FA_LABELS, NPM, Pulse, REPO } from './shared';

const POSTCARDS = [
  { id: 'clear', title: 'Clear water', place: 'Swipe me', seed: 0 },
  { id: 'lagoon', title: 'Mint lagoon', place: 'Or press the arrows', seed: 1 },
  { id: 'lavender', title: 'Lavender ridge', place: 'Tab in and use ← →', seed: 2 },
  { id: 'mist', title: 'Silver mist', place: 'Hover to hold autoplay', seed: 3 },
  { id: 'night', title: 'Night shift', place: 'Pause anytime', seed: 4 },
];

function Hero() {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [suspended, setSuspended] = useState(false);
  const interval = 4500;
  const rotating = playing && !suspended;
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-copy">
        <p className="eyebrow">
          <Pulse /> React · TypeScript · zero dependencies
        </p>
        <h1 id="hero-title">
          A carousel with a <em>clean bill of health.</em>
        </h1>
        <p className="lede">
          Accessible, swipe-native and honest about what it's doing. Built on CSS scroll snap, so touch, trackpad, keyboard and buttons
          always agree on which slide is showing.
        </p>
        <div className="cta">
          <a className="btn btn-primary" href="#clinic">
            Open the clinic
          </a>
          <a className="btn btn-ghost" href={`${REPO}#readme`}>
            Read the docs
          </a>
        </div>
        <div className="install-pill">
          <span className="prompt">$</span>
          <code>npm i carousel-clinic</code>
          <CopyButton text="npm i carousel-clinic" label="Copy install command" />
        </div>
      </div>

      <div className="hero-stage">
        <div className="postcard-frame">
          <Carousel
            label="Postcards"
            autoplay={{ interval }}
            loop
            className="hero-carousel"
            onSlideChange={(e) => setActive(e.index)}
            onAutoplayChange={(e) => {
              setPlaying(e.playing);
              setSuspended(e.suspended);
            }}
          >
            {POSTCARDS.map((p) => (
              <Carousel.Slide key={p.id} id={p.id}>
                <div className="postcard">
                  <Scene seed={p.seed} className="postcard-art" />
                  <div className="postcard-caption">
                    <strong>{p.title}</strong>
                    <span>{p.place}</span>
                  </div>
                </div>
              </Carousel.Slide>
            ))}
          </Carousel>
          <div className="progress" aria-hidden="true">
            <span key={`${active}-${rotating}`} className={rotating ? 'run' : ''} style={{ animationDuration: `${interval}ms` }} />
          </div>
        </div>
        <ul className="chart" aria-label="Hero carousel status">
          <li>
            <span>slide</span>
            <b>
              {active + 1} / {POSTCARDS.length}
            </b>
          </li>
          <li>
            <span>autoplay</span>
            <b className={rotating ? 'ok' : 'hold'}>{!playing ? 'stopped' : suspended ? 'on hold' : 'running'}</b>
          </li>
          <li>
            <span>id</span>
            <b>{POSTCARDS[active].id}</b>
          </li>
        </ul>
      </div>
    </section>
  );
}

const FEATURES = [
  { icon: Icons.snap, title: 'Native scroll snap', text: 'The browser does the physics. No gesture library, no transforms, no jank on low-end phones.' },
  { icon: Icons.a11y, title: 'WAI-ARIA pattern', text: 'Labeled region and slides, rotation control first, arrow keys, and off-screen slides made inert.' },
  { icon: Icons.play, title: 'Autoplay with manners', text: 'Off by default. Holds on hover and focus, stops on interaction, never starts under reduced motion.' },
  { icon: Icons.rtl, title: 'Right-to-left ready', text: 'Layout, arrows, swipe direction and keys all mirror. Every label can be translated.' },
  { icon: Icons.widths, title: 'Any slide width', text: 'Full width, peek, three-up or a rail of mixed widths, set with one CSS variable or prop.' },
  { icon: Icons.resize, title: 'Resize-safe', text: 'Rotate a phone or drag a window: the active slide stays put and the dots stay honest.' },
  { icon: Icons.events, title: 'Events with reasons', text: 'Each change says why it happened: next, prev, pagination, keyboard, scroll, autoplay or api.' },
  { icon: Icons.box, title: 'Tiny and typed', text: 'About 6 KB gzipped, ESM and CJS, full TypeScript types, server-render safe.' },
];

function Features() {
  return (
    <section className="features" aria-labelledby="features-title">
      <div className="section-head">
        <p className="eyebrow">The checkup</p>
        <h2 id="features-title">Everything a carousel should pass.</h2>
      </div>
      <ul className="feature-grid">
        {FEATURES.map((f) => (
          <li key={f.title} className="feature">
            <span className="feature-icon">{f.icon}</span>
            <h3>{f.title}</h3>
            <p>{f.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Showcase(props: { id: string; eyebrow: string; title: string; children: React.ReactNode; text: React.ReactNode; code: string; flip?: boolean }) {
  return (
    <section className={`showcase${props.flip ? ' flip' : ''}`} aria-labelledby={`${props.id}-title`} id={props.id}>
      <div className="showcase-copy">
        <p className="eyebrow">{props.eyebrow}</p>
        <h2 id={`${props.id}-title`}>{props.title}</h2>
        <div className="lede">{props.text}</div>
        <pre className="code">
          <code>{props.code}</code>
        </pre>
      </div>
      <div className="showcase-demo">{props.children}</div>
    </section>
  );
}

const PRODUCTS = [
  { name: 'Tidepool print', price: 24 },
  { name: 'Lagoon print', price: 28 },
  { name: 'Lilac print', price: 22 },
  { name: 'Silver print', price: 26 },
  { name: 'Midnight print', price: 32 },
  { name: 'Meadow print', price: 24 },
  { name: 'Blossom print', price: 30 },
];

function ProductRail() {
  const [cart, setCart] = useState<Record<number, number>>({});
  const total = Object.values(cart).reduce((a, b) => a + b, 0);
  return (
    <div className="demo-card">
      <div className="demo-bar">
        <span>Print shop</span>
        <span className="cart" aria-live="polite">
          Cart · {total}
        </span>
      </div>
      <Carousel label="Prints" className="rail">
        {PRODUCTS.map((p, i) => (
          <Carousel.Slide key={p.name} id={`print-${i + 1}`}>
            <article className="product">
              <Scene seed={i} className="product-art" />
              <div className="product-meta">
                <h3>{p.name}</h3>
                <span>${p.price}</span>
              </div>
              <button type="button" className="add" onClick={() => setCart((c) => ({ ...c, [i]: (c[i] ?? 0) + 1 }))}>
                {cart[i] ? `In cart · ${cart[i]}` : 'Add to cart'}
              </button>
            </article>
          </Carousel.Slide>
        ))}
      </Carousel>
    </div>
  );
}

const GALLERY = ['62%', '38%', '80%', '45%', '55%', '70%', '40%'];

function MixedGallery() {
  return (
    <div className="demo-card">
      <div className="demo-bar">
        <span>Mixed-width gallery</span>
        <span className="muted">7 frames</span>
      </div>
      <Carousel label="Gallery" className="gallery" loop>
        {GALLERY.map((w, i) => (
          <Carousel.Slide key={i} id={`frame-${i + 1}`} width={w}>
            <div className="frame">
              <Scene seed={i + 3} className="frame-art" />
              <span className="frame-tag">{w}</span>
            </div>
          </Carousel.Slide>
        ))}
      </Carousel>
    </div>
  );
}

const THUMBS = [5, 6, 0, 1, 2, 3, 7, 4];

function CustomControls() {
  const ref = useRef<CarouselHandle>(null);
  const [index, setIndex] = useState(0);
  const thumbs = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Keep the active thumbnail in view without scrolling the page.
    const strip = thumbs.current;
    const el = strip?.children[index] as HTMLElement | undefined;
    if (!strip || !el) return;
    const left = el.offsetLeft - strip.offsetLeft;
    if (left < strip.scrollLeft || left + el.offsetWidth > strip.scrollLeft + strip.clientWidth) {
      strip.scrollTo({ left: left - strip.clientWidth / 2 + el.offsetWidth / 2, behavior: 'smooth' });
    }
  }, [index]);
  return (
    <div className="demo-card">
      <div className="demo-bar">
        <span>Your own controls</span>
        <span className="counter">
          {String(index + 1).padStart(2, '0')} <i>/</i> {String(THUMBS.length).padStart(2, '0')}
        </span>
      </div>
      <Carousel ref={ref} label="Viewer" controls={false} pagination={false} className="viewer" onSlideChange={(e) => setIndex(e.index)}>
        {THUMBS.map((s, i) => (
          <Carousel.Slide key={i} id={`view-${i + 1}`}>
            <Scene seed={s} className="viewer-art" />
          </Carousel.Slide>
        ))}
      </Carousel>
      <div className="thumbs-row">
        <button type="button" className="round" aria-label="Previous image" onClick={() => ref.current?.prev()}>
          ‹
        </button>
        <div className="thumbs" ref={thumbs} role="group" aria-label="Choose image">
          {THUMBS.map((s, i) => (
            <button key={i} type="button" className="thumb" aria-label={`Image ${i + 1}`} aria-current={i === index || undefined} onClick={() => ref.current?.goTo(i)}>
              <Scene seed={s} />
            </button>
          ))}
        </div>
        <button type="button" className="round" aria-label="Next image" onClick={() => ref.current?.next()}>
          ›
        </button>
      </div>
    </div>
  );
}

const CITIES = [
  { name: 'شیراز', note: 'شهر باغ‌ها و شعر', seed: 0 },
  { name: 'اصفهان', note: 'نصف جهان', seed: 3 },
  { name: 'تبریز', note: 'بازار سرپوشیده', seed: 7 },
  { name: 'یزد', note: 'شهر بادگیرها', seed: 1 },
  { name: 'رشت', note: 'باران و جنگل', seed: 5 },
];

function RtlDemo() {
  return (
    <div className="demo-card" dir="rtl" lang="fa">
      <div className="demo-bar">
        <span>راست به چپ</span>
        <span className="muted" dir="ltr">dir="rtl"</span>
      </div>
      <Carousel label="شهرها" dir="rtl" labels={FA_LABELS} className="rail rtl-rail">
        {CITIES.map((c, i) => (
          <Carousel.Slide key={c.name} id={`city-${i + 1}`}>
            <article className="city">
              <Scene seed={c.seed} className="city-art" />
              <h3>{c.name}</h3>
              <p>{c.note}</p>
            </article>
          </Carousel.Slide>
        ))}
      </Carousel>
    </div>
  );
}

const QUOTES = [
  { q: 'Rest your pointer here and rotation holds until you leave.', who: 'Hover rule' },
  { q: 'Tab into the slides and nothing moves under your focus.', who: 'Focus rule' },
  { q: 'Swipe or press a control once and autoplay stops for good.', who: 'Interaction rule' },
  { q: 'Prefer reduced motion? Autoplay never starts on its own.', who: 'Motion rule' },
];

function AutoplayDemo() {
  const [log, setLog] = useState<{ k: number; text: string }[]>([]);
  const n = useRef(0);
  const add = (text: string) => setLog((l) => [{ k: ++n.current, text }, ...l].slice(0, 5));
  return (
    <div className="demo-card quotes-card">
      <div className="demo-bar">
        <span>Autoplay, with manners</span>
        <span className="muted">hover · focus · swipe</span>
      </div>
      <Carousel
        label="Testimonials"
        className="quotes"
        autoplay={{ interval: 3500 }}
        loop
        onAutoplayChange={(e) => add(`${e.playing ? (e.suspended ? 'hold' : 'run') : 'stop'} · ${e.reason}`)}
        onSlideChange={(e) => add(`slide ${e.index + 1} · ${e.reason}`)}
      >
        {QUOTES.map((x, i) => (
          <Carousel.Slide key={i} id={`quote-${i + 1}`}>
            <blockquote className="quote">
              <p>“{x.q}”</p>
              <footer>{x.who}</footer>
            </blockquote>
          </Carousel.Slide>
        ))}
      </Carousel>
      <ol className="mini-log" aria-label="Autoplay events">
        {log.length === 0 && <li className="muted">Hover the quotes or tab into them…</li>}
        {log.map((l) => (
          <li key={l.k}>{l.text}</li>
        ))}
      </ol>
    </div>
  );
}

function GetStarted() {
  const code = `import { Carousel } from 'carousel-clinic';
import 'carousel-clinic/styles.css';

export function Gallery({ photos }) {
  return (
    <Carousel label="Featured" autoplay loop>
      {photos.map((p) => (
        <Carousel.Slide key={p.id} id={p.id}>
          <img src={p.src} alt={p.alt} />
        </Carousel.Slide>
      ))}
    </Carousel>
  );
}`;
  return (
    <section className="start" aria-labelledby="start-title">
      <div className="section-head">
        <p className="eyebrow">Discharge papers</p>
        <h2 id="start-title">Up and running in a minute.</h2>
      </div>
      <div className="start-grid">
        <ol className="steps">
          <li>
            <b>Install</b>
            <div className="install-pill">
              <span className="prompt">$</span>
              <code>npm i carousel-clinic</code>
              <CopyButton text="npm i carousel-clinic" label="Copy install command" />
            </div>
          </li>
          <li>
            <b>Import the component and its 3 KB stylesheet</b>
          </li>
          <li>
            <b>Wrap your slides</b> and give the carousel a label.
          </li>
          <li>
            <b>Read the guides:</b> <a href={`${REPO}/blob/main/docs/api.md`}>API</a> · <a href={`${REPO}/blob/main/docs/autoplay.md`}>autoplay</a> ·{' '}
            <a href={`${REPO}/blob/main/docs/events.md`}>events</a> · <a href={`${REPO}/blob/main/docs/rtl.md`}>RTL</a> ·{' '}
            <a href={`${REPO}/blob/main/docs/accessibility.md`}>accessibility</a>
          </li>
        </ol>
        <div className="code-wrap">
          <CopyButton text={code} label="Copy example" />
          <pre className="code code-lg">
            <code>{code}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}

export function App() {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="nav">
        <a className="brand" href="#top" aria-label="Carousel Clinic home">
          <span className="brand-mark">
            <Pulse />
          </span>
          Carousel Clinic
        </a>
        <nav aria-label="Primary">
          <a href="#showcase">Showcase</a>
          <a href="#clinic">Clinic</a>
          <a href="./storybook/">Storybook</a>
          <a href={`${REPO}/tree/main/docs`}>Docs</a>
          <a href={NPM}>npm</a>
          <a className="gh" href={REPO}>
            {Icons.github}
            <span>GitHub</span>
          </a>
        </nav>
      </header>
      <main id="main">
        <div id="top" />
        <Hero />
        <Features />
        <div id="showcase">
          <Showcase
            id="rail"
            eyebrow="Several per view"
            title="Card rails that feel native."
            text={
              <p>
                Three cards per view on desktop, one and a peek on phones. Buttons inside slides work, and cards that are scrolled away are made
                inert so Tab never lands somewhere you can't see.
              </p>
            }
            code={`<Carousel label="Prints"
  style={{ '--cc-slide-size':
    'calc((100% - 2 * var(--cc-gap)) / 3)' }}>`}
          >
            <ProductRail />
          </Showcase>
          <Showcase
            id="mixed"
            flip
            eyebrow="Mixed widths"
            title="Every slide can be its own size."
            text={<p>Give any slide a width. Snap points land on each leading edge, and the dots still track the right frame, even at the end of the rail.</p>}
            code={`<Carousel.Slide width="62%">…</Carousel.Slide>
<Carousel.Slide width={320}>…</Carousel.Slide>`}
          >
            <MixedGallery />
          </Showcase>
          <Showcase
            id="custom"
            eyebrow="Bring your own UI"
            title="Hide the chrome, keep the brains."
            text={<p>Turn off the built-in controls and drive the carousel through its ref. Here a thumbnail strip and a counter follow every swipe.</p>}
            code={`const ref = useRef<CarouselHandle>(null);
<Carousel ref={ref} controls={false} pagination={false}
  onSlideChange={(e) => setIndex(e.index)} />
ref.current.goTo('view-3');`}
          >
            <CustomControls />
          </Showcase>
          <Showcase
            id="rtl"
            flip
            eyebrow="Right to left"
            title="Mirrors itself, in every language."
            text={<p>Slide one starts on the right, the arrows flip, swipes and arrow keys reverse, and every label is translatable. Shown here in Persian.</p>}
            code={`<Carousel dir="rtl" label="شهرها"
  labels={{ next: 'اسلاید بعدی', … }} />`}
          >
            <RtlDemo />
          </Showcase>
          <Showcase
            id="autoplay"
            eyebrow="Autoplay"
            title="Moves on its own. Stops when you need it to."
            text={
              <p>
                Rotation holds while you hover or focus, stops for good once you swipe or press a control, and stays off for people who prefer reduced
                motion. The log below shows each decision as it happens.
              </p>
            }
            code={`<Carousel autoplay={{ interval: 3500 }} loop
  onAutoplayChange={(e) => log(e.reason)} />`}
          >
            <AutoplayDemo />
          </Showcase>
        </div>
        <Clinic />
        <GetStarted />
      </main>
      <footer className="footer">
        <span className="brand small">
          <span className="brand-mark">
            <Pulse />
          </span>
          Carousel Clinic
        </span>
        <span>
          MIT © <a href="https://afshin.dev">Afshin Haghighatnia</a> · <a href={REPO}>GitHub</a> · <a href={NPM}>npm</a> · <a href="./storybook/">Storybook</a> · Icons by <a href="https://lucide.dev">Lucide</a>
        </span>
      </footer>
    </>
  );
}
