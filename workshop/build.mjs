import { build } from 'vite'
await build({
  configFile: false,
  root: 'workshop',
  base: './',
  build: { outDir: '../docs/workshop', emptyOutDir: true },
})
