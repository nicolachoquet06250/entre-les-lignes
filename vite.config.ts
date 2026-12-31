import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  root: 'src',
  base: './',
  publicDir: '../node_modules/@webxr-input-profiles/assets/dist',
  plugins: [vue()],
  build: {
    outDir: '../dist',
    target: 'es2022',
    cssCodeSplit: false,
    assetsInlineLimit: () => true,
    rollupOptions: { output: { inlineDynamicImports: true } }
  }
})
