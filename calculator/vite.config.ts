import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import wasm from 'vite-plugin-wasm'

// https://vite.dev/config/
export default defineConfig({
  // mj.umjo.me/calc/ 아래에서 열린다(점봉판 Next 앱의 public/calc 로 복사)
  base: '/calc/',
  plugins: [react(), tailwindcss(), wasm()],
})
