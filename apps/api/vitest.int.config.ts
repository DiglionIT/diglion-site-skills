import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    name: 'int',
    environment: 'node',
    include: ['test/**/*.int.test.ts'],
    passWithNoTests: true,
  },
});
