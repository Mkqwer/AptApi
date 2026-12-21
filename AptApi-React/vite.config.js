import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],

  // 개발 서버 설정
  server: {
    // /api 로 시작하는 요청은 Vite가 대신 Spring Boot(8100)에 전달
    proxy: {
      '/api': 'http://localhost:8100',
    },
  },
})

