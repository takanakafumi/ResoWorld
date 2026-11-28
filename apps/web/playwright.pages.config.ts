import { existsSync } from "node:fs";

import { defineConfig } from "@playwright/test";

const PORT = Number(process.env.PAGES_SMOKE_PORT ?? 4173);
const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? "/ResoWorld").replace(/\/+$/, "");

function resolveChromeExecutable(): string | undefined {
  const candidates = [
    process.env.PLAYWRIGHT_CHROME_PATH,
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  ].filter((p): p is string => Boolean(p));

  return candidates.find((p) => existsSync(p));
}

const executablePath = resolveChromeExecutable();

export default defineConfig({
  testDir: "./e2e",
  testMatch: /pages-tri-mode-smoke\.spec\.ts/,
  timeout: 45_000,
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: `http://127.0.0.1:${PORT}${BASE_PATH}/`,
    viewport: { width: 1440, height: 1000 },
    launchOptions: executablePath ? { executablePath } : undefined,
    screenshot: "only-on-failure",
  },
  webServer: {
    command: "pnpm exec tsx scripts/serve-static-out.ts",
    url: `http://127.0.0.1:${PORT}${BASE_PATH}/review`,
    reuseExistingServer: false,
    timeout: 30_000,
    env: {
      PAGES_SMOKE_PORT: String(PORT),
      NEXT_PUBLIC_BASE_PATH: BASE_PATH,
    },
  },
});
