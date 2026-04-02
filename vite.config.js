import { defineConfig } from 'vite'

export default defineConfig({
  // ทำให้ asset ใน public/ หาเจอง่าย
  publicDir: 'public',
  server: {
    port: 3000,
    open: true   // เปิด browser อัตโนมัติเมื่อรัน npm run dev
  }
})
