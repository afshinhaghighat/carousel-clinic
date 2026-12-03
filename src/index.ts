import { Carousel as CarouselBase, defaultLabels } from './Carousel';
import { Slide } from './Slide';

type CarouselComponent = typeof CarouselBase & { Slide: typeof Slide };

/** Accessible scroll-snap carousel. Use `<Carousel.Slide>` (or `<Slide>`) for each slide. */
export const Carousel = CarouselBase as CarouselComponent;
Carousel.Slide = Slide;

export { Slide, defaultLabels };
export { stepIndex, nearestIndex, visibleRatio } from './geometry';
export type {
  AutoplayChangeEvent,
  AutoplayChangeReason,
  AutoplayOptions,
  CarouselHandle,
  CarouselLabels,
  CarouselProps,
  CarouselState,
  ReducedMotionSetting,
  SettleEvent,
  SlideChangeEvent,
  SlideChangeReason,
  SlideProps,
} from './types';
