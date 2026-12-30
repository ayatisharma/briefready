import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import devApi from './server/devApi.js'

// `SINGLE=1 npm run build` makes one self-contained index.html you can open directly.
export default defineConfig(({ mode }) => {
  // Give the local API the server settings from .env.local. They are not sent to the browser.
  const env = loadEnv(mode, process.cwd(), 'GEMINI_')
  for (const [key, value] of Object.entries(env)) process.env[key] ||= value
  return {
    plugins: [react(), tailwindcss(), devApi(), process.env.SINGLE && viteSingleFile()],
  }
})
