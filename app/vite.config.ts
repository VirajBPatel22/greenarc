import path from "path"
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
  // The backend on :8000. Proxied so the client never needs CORS and the
  // SSE stream rides the same origin. docs/FRONTEND-WIRING.md § 2.3.
  server: { proxy: { "/api": { target: "http://127.0.0.1:8000", changeOrigin: true } } },
})
