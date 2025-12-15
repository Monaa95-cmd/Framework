import { defineConfig } from '@playwright/test';


export default defineConfig({
  testDir: './tests',
  timeout: 30000,
  use: {
    headless: false,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure'
  },
  reporter: [
    ['list'],
    ['allure-playwright', { outputFolder: 'allure-results' }]
  ]
});

