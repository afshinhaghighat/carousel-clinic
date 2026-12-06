import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef, useState } from 'react';
import { Carousel, type CarouselHandle } from '../src';

const COLORS = ['#2f6feb', '#c2364a', '#0b7a5c', '#7239e0', '#be123c', '#155f75', '#a12d6c', '#4a5568'];
const NAMES = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo', 'Foxtrot', 'Golf', 'Hotel'];
const NAMES_FA = ['یک', 'دو', 'سه', 'چهار', 'پنج', 'شش', 'هفت', 'هشت'];

function Card({ i, fa }: { i: number; fa?: boolean }) {
  return (
    <div className="story-card" style={{ background: COLORS[i % COLORS.length] }}>
      <b>{i + 1}</b>
      <span>{(fa ? NAMES_FA : NAMES)[i % 8]}</span>
    </div>
  );
}

const slides = (n: number, fa = false, widths?: string[]) =>
  Array.from({ length: n }, (_, i) => (
    <Carousel.Slide key={`s${i + 1}`} id={`s${i + 1}`} width={widths?.[i % widths.length]}>
      <Card i={i} fa={fa} />
    </Carousel.Slide>
  ));

const meta = {
  title: 'Carousel',
  component: Carousel,
  args: { label: 'Example slides', loop: false, controls: true, pagination: true, reducedMotion: 'system' },
  argTypes: {
    dir: { control: 'inline-radio', options: [undefined, 'ltr', 'rtl'] },
    reducedMotion: { control: 'inline-radio', options: ['system', 'always', 'never'] },
    children: { control: false },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Accessible scroll-snap carousel. Swipe, use the buttons, click a dot or focus the slides and use the arrow keys. Every story is also a manual test case for the acceptance checks.',
      },
    },
  },
} satisfies Meta<typeof Carousel>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Basic: Story = { render: (args) => <Carousel {...args}>{slides(5)}</Carousel> };

export const Autoplay: Story = {
  args: { autoplay: { interval: 2500 }, loop: true },
  render: (args) => <Carousel {...args}>{slides(5)}</Carousel>,
  parameters: {
    docs: {
      description: {
        story: 'Rotation holds while hovered or focused and stops for good after a swipe, button or key press. The rotation control is the first button.',
      },
    },
  },
};

export const RightToLeft: Story = {
  args: { dir: 'rtl', label: 'اسلایدها', labels: { previous: 'اسلاید قبلی', next: 'اسلاید بعدی', goTo: (n, c) => `اسلاید ${n} از ${c}`, slide: (n, c) => `${n} از ${c}`, pagination: 'انتخاب اسلاید' } },
  render: (args) => (
    <div dir="rtl" lang="fa">
      <Carousel {...args}>{slides(5, true)}</Carousel>
    </div>
  ),
};

export const MixedWidths: Story = {
  args: { style: { '--cc-gap': '14px' } as React.CSSProperties },
  render: (args) => <Carousel {...args}>{slides(8, false, ['70%', '45%', '85%', '55%', '40%', '65%'])}</Carousel>,
  parameters: {
    docs: { description: { story: 'Slides of different widths. Near the end, slides that cannot reach the leading edge share the final snap point.' } },
  },
};

export const MixedWidthsRtl: Story = {
  args: { dir: 'rtl', style: { '--cc-gap': '14px' } as React.CSSProperties },
  render: (args) => <Carousel {...args}>{slides(8, true, ['70%', '45%', '85%', '55%', '40%', '65%'])}</Carousel>,
};

function InteractiveSlide({ i }: { i: number }) {
  const [count, setCount] = useState(0);
  return (
    <div className="story-interactive">
      <strong>Slide {i + 1} with controls</strong>
      <div>
        <button type="button" onClick={() => setCount((c) => c + 1)}>
          Pressed {count}×
        </button>
        <input aria-label={`Comment on slide ${i + 1}`} placeholder="Type…" />
        <a href="#top">A link</a>
      </div>
    </div>
  );
}

export const InteractiveContent: Story = {
  args: { autoplay: true },
  render: (args) => (
    <Carousel {...args}>
      {Array.from({ length: 4 }, (_, i) => (
        <Carousel.Slide key={i} id={`s${i + 1}`}>
          <InteractiveSlide i={i} />
        </Carousel.Slide>
      ))}
    </Carousel>
  ),
  parameters: {
    docs: {
      description: { story: 'Off-screen slides are inert, so Tab only reaches controls on the visible slide. Focusing inside holds autoplay.' },
    },
  },
};

export const PeekAndLoop: Story = {
  args: { loop: true, style: { '--cc-gap': '12px' } as React.CSSProperties },
  render: (args) => <Carousel {...args}>{slides(6, false, ['82%'])}</Carousel>,
};

export const ReducedMotion: Story = {
  args: { autoplay: true, reducedMotion: 'always' },
  render: (args) => <Carousel {...args}>{slides(4)}</Carousel>,
  parameters: { docs: { description: { story: 'Autoplay does not start and moves jump instead of animating. The user can still start rotation.' } } },
};

export const ControlledWithEvents: Story = {
  render: function Render(args) {
    const [index, setIndex] = useState(0);
    const [log, setLog] = useState<string[]>([]);
    const ref = useRef<CarouselHandle>(null);
    return (
      <div>
        <Carousel
          {...args}
          ref={ref}
          index={index}
          onIndexChange={setIndex}
          onSlideChange={(e) => setLog((l) => [`slidechange → ${e.index} (${e.id}) · ${e.reason}`, ...l])}
          onSettle={(e) => setLog((l) => [`settle at ${e.index}`, ...l])}
        >
          {slides(5)}
        </Carousel>
        <p>
          Controlled index: <b>{index}</b>{' '}
          <button type="button" onClick={() => setIndex(4)}>
            setIndex(4)
          </button>{' '}
          <button type="button" onClick={() => ref.current?.goTo('s2')}>
            ref.goTo('s2')
          </button>
        </p>
        <div className="story-log" aria-label="Event log">
          {log.map((l, i) => (
            <div key={log.length - i}>{l}</div>
          ))}
        </div>
      </div>
    );
  },
};
