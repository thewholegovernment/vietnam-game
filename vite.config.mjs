import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
export default defineConfig({
  plugins: [
    {
      name: 'hem47-offline',
      apply: 'build',
      generateBundle(_, bundle) {
        const assets = [
          'index.html',
          ...Object.keys(bundle).filter((k) => !k.endsWith('.map')),
          'manifest.webmanifest',
          'icon-192.png',
          'icon-512.png',
        ]
        const source = readFileSync('sw.template', 'utf8')
          .replace('BUILD_ID', String(Date.now()))
          .replace('ASSETS', JSON.stringify(assets))
        this.emitFile({ type: 'asset', fileName: 'sw.js', source })
      },
    },
  ],
  build: {
    rollupOptions: {
      input: { residents: 'residents.html', main: 'index.html', inspection: 'inspection.html' },
    },
  },
})
