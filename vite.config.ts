import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
  preview: { port: 4173 },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/setupTests.ts'],
    include: ['tests/**/*.test.{ts,tsx}'],
    reporters: [
      'default',
      ['json', { outputFile: 'docs/checks/vitest-results.json' }],
    ],
  },
});
