import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  stories: ['../stories/**/*.stories.@(ts|tsx)', '../stories/**/*.mdx'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  framework: { name: '@storybook/react-vite', options: {} },
  // The lab's vite.config.ts sets root: 'lab'; Storybook needs the project root.
  viteFinal: async (cfg) => ({ ...cfg, root: process.cwd(), base: './' }),
};
export default config;
