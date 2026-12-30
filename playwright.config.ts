import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4349';

export default defineConfig({
  testDir: './tests',
  workers: 2,
  reporter: 'list',
  use: {
    baseURL,
    launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined },
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'node dist/server.js',
    url: baseURL + '/api/inquiries/status',
    env: {
      NODE_ENV: 'production',
      PORT: '4349',
      FYTER_RELEASE_MODE: 'review',
      FYTER_LOOPBACK: 'true',
      FYTER_ALLOW_INDEXING: 'false',
      FYTER_INTAKE_ENABLED: 'false',
    },
  },
});
