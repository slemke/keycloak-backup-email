import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  // starts Keycloak in a container; tests read its address from KEYCLOAK_URL
  globalSetup: './global-setup.ts',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  use: {
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
