import type { SlideProps } from './types';

/**
 * Marks one slide of a `<Carousel>`. The carousel renders the wrapper element
 * itself, so `Slide` only carries props and never renders on its own.
 */
export function Slide(_props: SlideProps): null {
  return null;
}
Slide.displayName = 'Carousel.Slide';
