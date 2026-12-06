import {
  Children,
  forwardRef,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
} from 'react';
import { Slide } from './Slide';
import { edgeDelta, nearestIndex, stepIndex, visibleRatio } from './geometry';
import type {
  AutoplayChangeReason,
  AutoplayOptions,
  CarouselHandle,
  CarouselLabels,
  CarouselProps,
  CarouselState,
  SlideChangeReason,
  SlideProps,
} from './types';

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export const defaultLabels: CarouselLabels = {
  previous: 'Previous slide',
  next: 'Next slide',
  play: 'Start automatic slide show',
  pause: 'Stop automatic slide show',
  pagination: 'Choose slide to display',
  goTo: (n, count) => `Slide ${n} of ${count}`,
  slide: (n, count) => `${n} of ${count}`,
};

const DEFAULT_AUTOPLAY: Required<AutoplayOptions> = {
  interval: 5000,
  pauseOnHover: true,
  pauseOnFocus: true,
  stopOnInteraction: true,
};

/** Programmatic scrolls that never fire a scroll event must not leave a stale target behind. */
const TARGET_TIMEOUT_MS = 1200;
const SETTLE_FALLBACK_MS = 150;
const FULLY_VISIBLE = 0.98;
const HIDDEN_BELOW = 0.5;

interface NormalizedSlide {
  id: string;
  props: SlideProps;
  key: string;
}

function normalizeSlides(children: ReactNode): NormalizedSlide[] {
  const out: NormalizedSlide[] = [];
  Children.toArray(children).forEach((child, i) => {
    if (child === null || child === undefined || typeof child === 'boolean') return;
    if (isValidElement(child) && child.type === Slide) {
      const el = child as ReactElement<SlideProps>;
      const key = el.key != null ? String(el.key).replace(/^\.\$/, '') : '';
      const id = el.props.id ?? (key && !key.startsWith('.') ? key : `slide-${i + 1}`);
      out.push({ id, props: el.props, key: el.key != null ? String(el.key) : `i${i}` });
    } else {
      const key = isValidElement(child) && child.key != null ? String(child.key) : `i${i}`;
      out.push({ id: `slide-${i + 1}`, props: { children: child }, key });
    }
  });
  return out;
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);
  return reduced;
}

// Icons below are Lucide (https://lucide.dev, ISC), inlined so the package stays dependency-free.
const ICON_STROKE = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

/** Lucide `chevron-left`; mirrored with CSS for the next button and in RTL. */
function ArrowIcon() {
  return (
    <svg className="cc-icon cc-icon-arrow" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false" {...ICON_STROKE} strokeWidth={2.25}>
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

/** Lucide `pause` / `play`, filled. */
function RotationIcon({ playing }: { playing: boolean }) {
  return (
    <svg className="cc-icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false" {...ICON_STROKE} fill="currentColor">
      {playing ? (
        <>
          <rect x="14" y="3" width="5" height="18" rx="1" />
          <rect x="5" y="3" width="5" height="18" rx="1" />
        </>
      ) : (
        <path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" />
      )}
    </svg>
  );
}

/**
 * An accessible, scroll-snap based carousel.
 *
 * Native scrolling drives the position; the active slide is derived from the
 * scroll offset, so swipes, trackpads, buttons, pagination and keyboard all
 * stay in sync.
 */
export const Carousel = forwardRef<CarouselHandle, CarouselProps>(function Carousel(props, ref) {
  const {
    label,
    'aria-labelledby': labelledBy,
    children,
    defaultIndex = 0,
    index: controlledIndex,
    autoplay,
    loop = false,
    dir: dirProp,
    reducedMotion: reducedMotionSetting = 'system',
    controls = true,
    pagination = true,
    labels: labelOverrides,
    id: idProp,
    className,
    style,
  } = props;

  const slides = useMemo(() => normalizeSlides(children), [children]);
  const count = slides.length;
  const labels = useMemo(() => ({ ...defaultLabels, ...labelOverrides }), [labelOverrides]);
  const autoId = useId();
  const baseId = idProp ?? `cc${autoId.replace(/:/g, '')}`;

  const autoplayEnabled = !!autoplay;
  const autoplayOpts = useMemo<Required<AutoplayOptions>>(
    () => ({ ...DEFAULT_AUTOPLAY, ...(typeof autoplay === 'object' ? autoplay : {}) }),
    [autoplay],
  );

  const systemReduced = usePrefersReducedMotion();
  const reducedMotion =
    reducedMotionSetting === 'always' || (reducedMotionSetting === 'system' && systemReduced);

  const clamp = (i: number) => Math.max(0, Math.min(Math.max(0, count - 1), i));
  const [index, setIndex] = useState(() => clamp(controlledIndex ?? defaultIndex));
  const [playing, setPlayingState] = useState(autoplayEnabled && !reducedMotion);
  const [hover, setHover] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const [pageHidden, setPageHidden] = useState(false);
  const [computedDir, setComputedDir] = useState<'ltr' | 'rtl'>(dirProp ?? 'ltr');
  const [hiddenSlides, setHiddenSlides] = useState<ReadonlySet<number>>(() => new Set());

  const dir = dirProp ?? computedDir;
  const rtl = dir === 'rtl';
  const suspended =
    playing &&
    ((autoplayOpts.pauseOnHover && hover) || (autoplayOpts.pauseOnFocus && focusWithin) || pageHidden);

  const rootRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const rotationRef = useRef<HTMLButtonElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const indexRef = useRef(index);
  const targetRef = useRef<number | null>(null);
  const targetTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const settleTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const rafRef = useRef(0);
  const propsRef = useRef(props);
  propsRef.current = props;
  const live = useRef({ count, loop, rtl, reducedMotion, slides, playing, suspended, autoplayOpts });
  live.current = { count, loop, rtl, reducedMotion, slides, playing, suspended, autoplayOpts };

  // ---------- geometry ----------
  const measure = useCallback(() => {
    const vp = viewportRef.current;
    if (!vp) return null;
    const r = vp.getBoundingClientRect();
    const cs = getComputedStyle(vp);
    const rtlNow = live.current.rtl;
    const spStart = parseFloat(rtlNow ? cs.scrollPaddingRight : cs.scrollPaddingLeft) || 0;
    const border = rtlNow ? vp.offsetWidth - vp.clientWidth - vp.clientLeft : vp.clientLeft;
    return { vp, port: { left: r.left, right: r.right, padStart: spStart + Math.max(0, border) } };
  }, []);

  const deltas = useCallback((): number[] | null => {
    const m = measure();
    if (!m) return null;
    return slideRefs.current.slice(0, live.current.count).map((el) => {
      if (!el) return Infinity;
      const b = el.getBoundingClientRect();
      return edgeDelta({ left: b.left, right: b.right }, m.port, live.current.rtl);
    });
  }, [measure]);

  const computeNearest = useCallback((): number => {
    const m = measure();
    const d = deltas();
    if (!m || !d || d.length === 0) return indexRef.current;
    const { vp } = m;
    const max = vp.scrollWidth - vp.clientWidth;
    if (max > 1 && Math.abs(vp.scrollLeft) >= max - 1) {
      // At the far end, slides that can never reach the leading edge share the last snap point.
      return d.length - 1;
    }
    return nearestIndex(d);
  }, [deltas, measure]);

  const ratioOf = useCallback((i: number): number => {
    const vp = viewportRef.current;
    const el = slideRefs.current[i];
    if (!vp || !el) return 0;
    const a = el.getBoundingClientRect();
    const b = vp.getBoundingClientRect();
    return visibleRatio({ left: a.left, right: a.right }, { left: b.left, right: b.right });
  }, []);

  const scrollToIndex = useCallback(
    (i: number, behavior: ScrollBehavior) => {
      const m = measure();
      const el = slideRefs.current[i];
      if (!m || !el) return;
      const b = el.getBoundingClientRect();
      const delta = edgeDelta({ left: b.left, right: b.right }, m.port, live.current.rtl);
      targetRef.current = i;
      clearTimeout(targetTimer.current);
      targetTimer.current = setTimeout(() => {
        targetRef.current = null;
      }, TARGET_TIMEOUT_MS);
      const signed = live.current.rtl ? -delta : delta;
      if (Math.abs(delta) < 0.5) return;
      if (typeof m.vp.scrollTo === 'function') m.vp.scrollTo({ left: m.vp.scrollLeft + signed, behavior });
      else m.vp.scrollLeft += signed;
    },
    [measure],
  );

  // ---------- state transitions ----------
  const commitIndex = useCallback((next: number, reason: SlideChangeReason) => {
    const previousIndex = indexRef.current;
    if (next === previousIndex) return;
    indexRef.current = next;
    setIndex(next);
    const p = propsRef.current;
    const id = live.current.slides[next]?.id ?? `slide-${next + 1}`;
    p.onSlideChange?.({ index: next, previousIndex, id, reason });
    p.onIndexChange?.(next);
  }, []);

  const emitAutoplay = useCallback((playingNext: boolean, suspendedNext: boolean, reason: AutoplayChangeReason) => {
    propsRef.current.onAutoplayChange?.({ playing: playingNext, suspended: suspendedNext, reason });
  }, []);

  const setPlaying = useCallback(
    (next: boolean, reason: AutoplayChangeReason) => {
      if (live.current.playing === next) return;
      live.current.playing = next;
      setPlayingState(next);
      emitAutoplay(next, false, reason);
    },
    [emitAutoplay],
  );

  const stopForInteraction = useCallback(() => {
    if (live.current.playing && live.current.autoplayOpts.stopOnInteraction) setPlaying(false, 'interaction');
  }, [setPlaying]);

  const goTo = useCallback(
    (target: number, reason: SlideChangeReason) => {
      const n = live.current.count;
      if (n === 0) return;
      const i = Math.max(0, Math.min(n - 1, target));
      commitIndex(i, reason);
      scrollToIndex(i, live.current.reducedMotion ? 'auto' : 'smooth');
    },
    [commitIndex, scrollToIndex],
  );

  const step = useCallback(
    (s: 1 | -1, reason: SlideChangeReason, forceLoop = false) => {
      const { count: n, loop: l } = live.current;
      goTo(stepIndex(indexRef.current, s, n, l || forceLoop), reason);
    },
    [goTo],
  );

  // ---------- imperative API ----------
  useImperativeHandle(
    ref,
    (): CarouselHandle => ({
      next: () => step(1, 'api'),
      prev: () => step(-1, 'api'),
      goTo: (t) => {
        const i = typeof t === 'string' ? live.current.slides.findIndex((s) => s.id === t) : t;
        if (i >= 0) goTo(i, 'api');
      },
      play: () => setPlaying(true, 'api'),
      pause: () => setPlaying(false, 'api'),
      getState: (): CarouselState => ({
        index: indexRef.current,
        id: live.current.slides[indexRef.current]?.id ?? '',
        count: live.current.count,
        playing: live.current.playing,
        suspended: live.current.suspended,
        reducedMotion: live.current.reducedMotion,
        dir: live.current.rtl ? 'rtl' : 'ltr',
      }),
      get viewport() {
        return viewportRef.current;
      },
    }),
    [goTo, setPlaying, step],
  );

  // ---------- effects ----------
  // Resolve inherited direction.
  useIsoLayoutEffect(() => {
    if (dirProp) return;
    const el = rootRef.current;
    if (el) setComputedDir(getComputedStyle(el).direction === 'rtl' ? 'rtl' : 'ltr');
  }, [dirProp]);

  // Jump (without animation) to the initial slide on mount, and re-align when direction changes.
  useIsoLayoutEffect(() => {
    if (indexRef.current > 0 || rtl) scrollToIndex(indexRef.current, 'auto');
  }, [rtl, scrollToIndex]);

  // Keep index in range when slides are removed.
  useEffect(() => {
    if (count > 0 && indexRef.current > count - 1) goTo(count - 1, 'api');
  }, [count, goTo]);

  // Controlled index.
  useEffect(() => {
    if (controlledIndex === undefined) return;
    if (controlledIndex !== indexRef.current) goTo(controlledIndex, 'api');
  }, [controlledIndex, goTo]);

  // Autoplay prop toggled / reduced motion switched on.
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    setPlaying(autoplayEnabled && !reducedMotion, autoplayEnabled && reducedMotion ? 'reduced-motion' : 'prop');
  }, [autoplayEnabled, reducedMotion, setPlaying]);

  // Report suspend/resume transitions.
  const prevSuspended = useRef(suspended);
  useEffect(() => {
    if (prevSuspended.current === suspended) return;
    prevSuspended.current = suspended;
    if (!playing) return;
    const reason: AutoplayChangeReason = pageHidden ? 'visibility' : focusWithin && autoplayOpts.pauseOnFocus ? 'focus' : 'hover';
    emitAutoplay(true, suspended, reason);
  }, [suspended, playing, pageHidden, focusWithin, autoplayOpts.pauseOnFocus, emitAutoplay]);

  // Rotation timer: every slide gets a full interval, including after manual moves.
  useEffect(() => {
    if (!playing || suspended || count < 2) return;
    const t = setTimeout(() => step(1, 'autoplay', true), autoplayOpts.interval);
    return () => clearTimeout(t);
  }, [playing, suspended, count, index, autoplayOpts.interval, step]);

  // Page visibility.
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onVis = () => setPageHidden(document.visibilityState === 'hidden');
    onVis();
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Scroll tracking.
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;
    const supportsScrollEnd = 'onscrollend' in window;

    const settle = () => {
      clearTimeout(settleTimer.current);
      const t = targetRef.current;
      targetRef.current = null;
      clearTimeout(targetTimer.current);
      if (t === null || ratioOf(t) < FULLY_VISIBLE) {
        const n = computeNearest();
        if (n !== indexRef.current) commitIndex(n, 'scroll');
      }
      const i = indexRef.current;
      propsRef.current.onSettle?.({ index: i, id: live.current.slides[i]?.id ?? '' });
    };

    const onScroll = () => {
      if (!supportsScrollEnd) {
        clearTimeout(settleTimer.current);
        settleTimer.current = setTimeout(settle, SETTLE_FALLBACK_MS);
      }
      if (targetRef.current !== null) return; // programmatic scroll in flight: ignore intermediate slides
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        if (targetRef.current !== null) return;
        const n = computeNearest();
        if (n !== indexRef.current) commitIndex(n, 'scroll');
      });
    };

    vp.addEventListener('scroll', onScroll, { passive: true });
    if (supportsScrollEnd) vp.addEventListener('scrollend', settle);
    return () => {
      vp.removeEventListener('scroll', onScroll);
      if (supportsScrollEnd) vp.removeEventListener('scrollend', settle);
      cancelAnimationFrame(rafRef.current);
      clearTimeout(settleTimer.current);
    };
  }, [commitIndex, computeNearest, ratioOf]);

  // Resize: keep the active slide in place.
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp || typeof ResizeObserver === 'undefined') return;
    let lastWidth = vp.clientWidth;
    const ro = new ResizeObserver(() => {
      const w = vp.clientWidth;
      if (Math.abs(w - lastWidth) < 1) return;
      lastWidth = w;
      scrollToIndex(indexRef.current, 'auto');
    });
    ro.observe(vp);
    return () => ro.disconnect();
  }, [scrollToIndex]);

  // Mark mostly off-screen slides inert so Tab and screen readers stay on what is visible.
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        setHiddenSlides((prev) => {
          const next = new Set(prev);
          for (const e of entries) {
            const i = Number((e.target as HTMLElement).dataset.ccIndex);
            if (e.intersectionRatio < HIDDEN_BELOW) next.add(i);
            else next.delete(i);
          }
          if (next.size === prev.size && [...next].every((x) => prev.has(x))) return prev;
          return next;
        });
      },
      { root: vp, threshold: [0, HIDDEN_BELOW, 1] },
    );
    slideRefs.current.slice(0, count).forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [count]);

  useEffect(() => {
    slideRefs.current.slice(0, count).forEach((el, i) => {
      if (!el) return;
      const hide = hiddenSlides.has(i);
      el.toggleAttribute('inert', hide);
      if (hide) el.setAttribute('aria-hidden', 'true');
      else el.removeAttribute('aria-hidden');
    });
  }, [hiddenSlides, count]);

  // ---------- event handlers ----------
  const onViewportKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
    const backward = rtl ? 'ArrowRight' : 'ArrowLeft';
    let handled = true;
    if (e.key === forward) step(1, 'keyboard');
    else if (e.key === backward) step(-1, 'keyboard');
    else if (e.key === 'Home') goTo(0, 'keyboard');
    else if (e.key === 'End') goTo(count - 1, 'keyboard');
    else handled = false;
    if (handled) {
      e.preventDefault();
      stopForInteraction();
    }
  };

  const onUserScrollIntent = () => {
    targetRef.current = null;
    stopForInteraction();
  };

  const onFocus = (e: FocusEvent<HTMLElement>) => {
    setFocusWithin(e.target !== rotationRef.current);
  };
  const onBlur = (e: FocusEvent<HTMLElement>) => {
    const next = e.relatedTarget as Node | null;
    if (!next || !rootRef.current?.contains(next)) setFocusWithin(false);
  };
  const onPointerEnter = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'mouse') setHover(true);
  };
  const onPointerLeave = () => setHover(false);

  const atStart = !loop && index === 0;
  const atEnd = !loop && index >= count - 1;
  const showRotation = controls && autoplayEnabled && count > 1;
  const rotating = playing && !suspended;

  return (
    <section
      ref={rootRef}
      id={baseId}
      className={['cc-root', className].filter(Boolean).join(' ')}
      style={style}
      dir={dirProp}
      data-dir={dir}
      data-playing={playing || undefined}
      data-reduced-motion={reducedMotion || undefined}
      role="region"
      aria-roledescription="carousel"
      aria-label={labelledBy ? undefined : label}
      aria-labelledby={labelledBy}
      onFocus={onFocus}
      onBlur={onBlur}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
    >
      {controls && count > 1 && (
        <div className="cc-controls">
          {showRotation && (
            <button
              ref={rotationRef}
              type="button"
              className="cc-button cc-rotation"
              aria-label={playing ? labels.pause : labels.play}
              onClick={() => setPlaying(!playing, 'user')}
            >
              <RotationIcon playing={playing} />
            </button>
          )}
          <button
            type="button"
            className="cc-button cc-prev"
            aria-label={labels.previous}
            aria-controls={`${baseId}-viewport`}
            aria-disabled={atStart || undefined}
            onClick={() => {
              stopForInteraction();
              if (!atStart) step(-1, 'prev');
            }}
          >
            <ArrowIcon />
          </button>
          <button
            type="button"
            className="cc-button cc-next"
            aria-label={labels.next}
            aria-controls={`${baseId}-viewport`}
            aria-disabled={atEnd || undefined}
            onClick={() => {
              stopForInteraction();
              if (!atEnd) step(1, 'next');
            }}
          >
            <ArrowIcon />
          </button>
        </div>
      )}

      <div
        ref={viewportRef}
        id={`${baseId}-viewport`}
        className="cc-viewport"
        tabIndex={0}
        aria-live={rotating ? 'off' : 'polite'}
        aria-atomic="false"
        onKeyDown={onViewportKeyDown}
        onPointerDown={onUserScrollIntent}
        onTouchStart={onUserScrollIntent}
        onWheel={(e) => {
          if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) onUserScrollIntent();
        }}
      >
        {slides.map((s, i) => {
          const { width, className: slideClass, style: slideStyle, label: slideLabel, children: content } = s.props;
          const sizeStyle: CSSProperties | undefined =
            width !== undefined
              ? ({ '--cc-slide-size': typeof width === 'number' ? `${width}px` : width } as CSSProperties)
              : undefined;
          return (
            <div
              key={s.key}
              ref={(el) => {
                slideRefs.current[i] = el;
              }}
              id={`${baseId}-slide-${i + 1}`}
              className={['cc-slide', slideClass].filter(Boolean).join(' ')}
              style={sizeStyle || slideStyle ? { ...sizeStyle, ...slideStyle } : undefined}
              role="group"
              aria-roledescription="slide"
              aria-label={slideLabel ?? labels.slide(i + 1, count)}
              data-cc-index={i}
              data-cc-id={s.id}
              data-active={i === index || undefined}
            >
              {content}
            </div>
          );
        })}
      </div>

      {pagination && count > 1 && (
        <div className="cc-pagination" role="group" aria-label={labels.pagination}>
          {slides.map((s, i) => (
            <button
              key={s.key}
              type="button"
              className="cc-dot"
              aria-label={labels.goTo(i + 1, count)}
              aria-controls={`${baseId}-slide-${i + 1}`}
              aria-current={i === index ? 'true' : undefined}
              onClick={() => {
                stopForInteraction();
                goTo(i, 'pagination');
              }}
            />
          ))}
        </div>
      )}
    </section>
  );
});

Carousel.displayName = 'Carousel';
