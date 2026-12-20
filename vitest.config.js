import { pythonLessonOrder } from './pythonLessonOrder.js';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [pythonLessonOrder()],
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
