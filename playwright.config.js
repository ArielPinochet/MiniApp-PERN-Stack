import { existsSync, readFileSync } from 'node:fs'
import { parseEnv } from 'node:util'
import { defineConfig } from '@playwright/test'

const localEnv = existsSync('.env') ? parseEnv(readFileSync('.env', 'utf8')) : {}
const apiPort = process.env.PORT ?? localEnv.PORT ?? '3000'
const appUrl = 'http://127.0.0.1:4173'

export default defineConfig({
  testDir: './tests',
  use: { baseURL: appUrl },
  webServer: [
    { command: 'npm run api', url: `http://127.0.0.1:${apiPort}/api/posts` },
    { command: 'npm run dev -- --host 127.0.0.1 --port 4173 --strictPort', url: appUrl }
  ]
})
