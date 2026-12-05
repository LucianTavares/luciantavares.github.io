import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { previewNotFound } from './scripts/preview-not-found.ts';

export default defineConfig(({ isPreview }) => ({
  // Development falls back to the template and resolves the route in the browser. Preview must
  // not answer the Home page on unknown addresses (ADR 001).
  appType: isPreview ? 'mpa' : 'spa',
  plugins: [react(), previewNotFound()],
  // Images and fonts are always files: base64 inlining is forbidden (ADR 004).
  build: { assetsInlineLimit: 0 },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.ts'],
    setupFiles: ['./src/test/setup.ts'],
  },
}));
