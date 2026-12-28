import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  plugins: [vue()],
  resolve: {
    alias: { muscleframes: fileURLToPath(new URL('../packages/muscleframes/src/index.ts', import.meta.url)) },
  },
})
