import { act, fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { renderToString } from 'react-dom/server';
import { Carousel, type CarouselHandle, type SlideChangeEvent } from '../src';

function setup(props: Partial<React.ComponentProps<typeof Carousel>> = {}, count = 4) {
  const ref = createRef<CarouselHandle>();
  const events: SlideChangeEvent[] = [];
  const utils = render(
    <Carousel ref={ref} label="Test" onSlideChange={(e) => events.push(e)} {...props}>
      {Array.from({ length: count }, (_, i) => (
        <Carousel.Slide key={`s${i}`} id={`s${i}`}>
          Slide {i + 1}
        </Carousel.Slide>
      ))}
    </Carousel>,
  );
  return { ...utils, ref, events, viewport: utils.container.querySelector('.cc-viewport') as HTMLElement };
}

const dots = () => screen.getAllByRole('button', { name: /^Slide \d of \d$/ });
const current = () => dots().findIndex((d) => d.getAttribute('aria-current') === 'true');

describe('<Carousel>', () => {
  it('renders the WAI-ARIA carousel pattern', () => {
    setup();
    const region = screen.getByRole('region', { name: 'Test' });
    expect(region).toHaveProperty('ariaRoleDescription', 'carousel');
    expect(region.getAttribute('aria-roledescription')).toBe('carousel');
    const slides = screen.getAllByRole('group', { name: /of 4$/ });
    expect(slides).toHaveLength(4);
    expect(slides[0].getAttribute('aria-roledescription')).toBe('slide');
    expect(screen.getByRole('button', { name: 'Previous slide' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Next slide' })).toBeTruthy();
    expect(dots()).toHaveLength(4);
    expect(current()).toBe(0);
  });

  it('moves with buttons and reports the reason', () => {
    const { events } = setup();
    fireEvent.click(screen.getByRole('button', { name: 'Next slide' }));
    expect(current()).toBe(1);
    fireEvent.click(screen.getByRole('button', { name: 'Previous slide' }));
    expect(current()).toBe(0);
    expect(events.map((e) => [e.previousIndex, e.index, e.reason, e.id])).toEqual([
      [0, 1, 'next', 's1'],
      [1, 0, 'prev', 's0'],
    ]);
  });

  it('marks the ends with aria-disabled unless loop is on', () => {
    setup();
    const prev = screen.getByRole('button', { name: 'Previous slide' });
    expect(prev.getAttribute('aria-disabled')).toBe('true');
    fireEvent.click(prev);
    expect(current()).toBe(0);
  });

  it('wraps when loop is on', () => {
    setup({ loop: true });
    fireEvent.click(screen.getByRole('button', { name: 'Previous slide' }));
    expect(current()).toBe(3);
  });

  it('supports arrow keys, Home and End, mirrored in RTL', () => {
    const { viewport, unmount } = setup();
    fireEvent.keyDown(viewport, { key: 'ArrowRight' });
    expect(current()).toBe(1);
    fireEvent.keyDown(viewport, { key: 'End' });
    expect(current()).toBe(3);
    fireEvent.keyDown(viewport, { key: 'Home' });
    expect(current()).toBe(0);
    unmount();
    const rtl = setup({ dir: 'rtl' });
    fireEvent.keyDown(rtl.viewport, { key: 'ArrowLeft' });
    expect(current()).toBe(1);
    expect(rtl.container.querySelector('.cc-root')?.getAttribute('dir')).toBe('rtl');
  });

  it('jumps via pagination and the imperative API (by index or id)', () => {
    const { ref, events } = setup();
    fireEvent.click(dots()[2]);
    expect(current()).toBe(2);
    act(() => ref.current!.goTo('s3'));
    expect(current()).toBe(3);
    act(() => ref.current!.goTo(0));
    expect(ref.current!.getState()).toMatchObject({ index: 0, id: 's0', count: 4 });
    expect(events.map((e) => e.reason)).toEqual(['pagination', 'api', 'api']);
  });

  it('starts at defaultIndex and follows a controlled index', () => {
    const { rerender } = render(
      <Carousel label="C" index={2}>
        <Carousel.Slide>a</Carousel.Slide>
        <Carousel.Slide>b</Carousel.Slide>
        <Carousel.Slide>c</Carousel.Slide>
      </Carousel>,
    );
    expect(current()).toBe(2);
    rerender(
      <Carousel label="C" index={0}>
        <Carousel.Slide>a</Carousel.Slide>
        <Carousel.Slide>b</Carousel.Slide>
        <Carousel.Slide>c</Carousel.Slide>
      </Carousel>,
    );
    expect(current()).toBe(0);
  });

  it('wraps plain children as slides', () => {
    render(
      <Carousel label="Plain">
        <img alt="one" />
        <img alt="two" />
      </Carousel>,
    );
    expect(screen.getAllByRole('group', { name: /of 2$/ })).toHaveLength(2);
  });

  it('accepts translated labels', () => {
    render(
      <Carousel label="L" labels={{ next: 'Suivant', goTo: (n) => `Diapo ${n}` }}>
        <div>a</div>
        <div>b</div>
      </Carousel>,
    );
    expect(screen.getByRole('button', { name: 'Suivant' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Diapo 2' })).toBeTruthy();
  });

  it('renders on the server without touching window', () => {
    const html = renderToString(
      <Carousel label="SSR" autoplay>
        <Carousel.Slide>a</Carousel.Slide>
        <Carousel.Slide>b</Carousel.Slide>
      </Carousel>,
    );
    expect(html).toContain('aria-roledescription="carousel"');
  });
});

describe('autoplay', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('advances on the interval and wraps at the end', () => {
    const { events } = setup({ autoplay: { interval: 1000 } }, 3);
    act(() => vi.advanceTimersByTime(1000));
    expect(current()).toBe(1);
    act(() => vi.advanceTimersByTime(1000));
    act(() => vi.advanceTimersByTime(1000));
    expect(current()).toBe(0);
    expect(events.every((e) => e.reason === 'autoplay')).toBe(true);
  });

  it('shows a rotation control first and toggles it', () => {
    const onAutoplayChange = vi.fn();
    setup({ autoplay: true, onAutoplayChange });
    const buttons = screen.getAllByRole('button');
    expect(buttons[0].getAttribute('aria-label')).toBe('Stop automatic slide show');
    fireEvent.click(buttons[0]);
    expect(onAutoplayChange).toHaveBeenLastCalledWith({ playing: false, suspended: false, reason: 'user' });
    expect(buttons[0].getAttribute('aria-label')).toBe('Start automatic slide show');
    act(() => vi.advanceTimersByTime(10000));
    expect(current()).toBe(0);
  });

  it('stops after manual interaction', () => {
    const onAutoplayChange = vi.fn();
    setup({ autoplay: { interval: 1000 }, onAutoplayChange });
    fireEvent.click(screen.getByRole('button', { name: 'Next slide' }));
    expect(onAutoplayChange).toHaveBeenCalledWith({ playing: false, suspended: false, reason: 'interaction' });
    act(() => vi.advanceTimersByTime(5000));
    expect(current()).toBe(1);
  });

  it('keeps running after interaction when stopOnInteraction is false', () => {
    setup({ autoplay: { interval: 1000, stopOnInteraction: false, pauseOnFocus: false } });
    fireEvent.click(screen.getByRole('button', { name: 'Next slide' }));
    act(() => vi.advanceTimersByTime(1000));
    expect(current()).toBe(2);
  });

  it('suspends while focus is inside and resumes when it leaves', () => {
    const onAutoplayChange = vi.fn();
    const { viewport } = setup({ autoplay: { interval: 1000 }, onAutoplayChange });
    act(() => viewport.focus());
    expect(onAutoplayChange).toHaveBeenLastCalledWith({ playing: true, suspended: true, reason: 'focus' });
    act(() => vi.advanceTimersByTime(3000));
    expect(current()).toBe(0);
    act(() => viewport.blur());
    act(() => vi.advanceTimersByTime(1000));
    expect(current()).toBe(1);
  });

  it('marks the live region off only while rotating', () => {
    const { viewport } = setup({ autoplay: true });
    expect(viewport.getAttribute('aria-live')).toBe('off');
    fireEvent.click(screen.getAllByRole('button')[0]);
    expect(viewport.getAttribute('aria-live')).toBe('polite');
  });

  it('does not start under reduced motion', () => {
    setup({ autoplay: { interval: 1000 }, reducedMotion: 'always' });
    expect(screen.getAllByRole('button')[0].getAttribute('aria-label')).toBe('Start automatic slide show');
    act(() => vi.advanceTimersByTime(5000));
    expect(current()).toBe(0);
  });

  it('can be started and stopped through the ref', () => {
    const { ref } = setup({ autoplay: { interval: 1000 }, reducedMotion: 'always' });
    act(() => ref.current!.play());
    act(() => vi.advanceTimersByTime(1000));
    expect(current()).toBe(1);
    act(() => ref.current!.pause());
    act(() => vi.advanceTimersByTime(3000));
    expect(current()).toBe(1);
  });
});
