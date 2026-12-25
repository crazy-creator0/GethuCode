import { lessonOrder } from './lessonOrder.js';
import { exerciseFiles } from './exerciseFiles.js';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [lessonOrder(), exerciseFiles({ whole: true })],
  test: {
    include: ['tests/**/*.test.js'],
    environment: 'node',
    globals: true,
    setupFiles: ['tests/setup.js'],
    coverage: {
      provider: 'v8',
      include: ['js/**/*.js'],
      exclude: ['js/data/**', 'js/render/**/*.js'],
      reporter: ['text', 'lcov'],
    },
  },
});
