import type { Preview } from '@storybook/react-vite';
import '../src/styles.css';
import '../lab/fonts.css';
import '../stories/stories.css';

const preview: Preview = {
  parameters: {
    layout: 'padded',
    a11y: { test: 'error' },
    controls: { expanded: true },
  },
};
export default preview;
