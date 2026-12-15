import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// IMPORTANT: change this to the exact name of your GitHub repository.
const REPOSITORY_NAME = 'Library-Book-Lending';

export default defineConfig({
  // GitHub Pages serves the site from https://<user>.github.io/<repository>/
  base: `/${REPOSITORY_NAME}/`,
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    css: false,
  },
});
