import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  // A dedicated port, so another app on :3000 is never mistaken for this one and reused.
  use: { baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3100" },
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : { command: "npx next dev -p 3100", url: "http://localhost:3100/en", reuseExistingServer: true, timeout: 120_000 },
  projects: [{ name: "mobile", use: { ...devices["Pixel 7"] } }],
});
