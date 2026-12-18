// Build independently so the neighborhood bundles and URLs stay untouched.
import { defineConfig } from 'vite'
export default defineConfig({
  base: './',
  build: { outDir: 'docs/study', rollupOptions: { input: ['lab.html', 'crowd.html'] } },
})
