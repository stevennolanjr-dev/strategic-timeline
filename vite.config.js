import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // IMPORTANT: Change this to match your GitHub repo name.
  // If your repo is "strategic-timeline", this stays as-is.
  // If your repo is something else, update accordingly.
  base: '/strategic-timeline/',
})
