import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // REPLACE 'YOUR_REPO_NAME' WITH YOUR ACTUAL GITHUB REPOSITORY NAME
  // Example: base: '/healing-app/',
  base: '/tech-spirit-care-demo/',
})