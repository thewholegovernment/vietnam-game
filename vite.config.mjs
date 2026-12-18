import { defineConfig } from 'vite'
export default defineConfig({
  build: {
    rollupOptions: {
      input: { residents: 'residents.html', main: 'index.html', inspection: 'inspection.html' },
    },
  },
})
