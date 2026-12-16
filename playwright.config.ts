import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  forbidOnly: !!process.env.CI,
  reporter: [["list"], ["html", { open: "never" }]],
  use: { trace: "retain-on-failure" },
  projects: [
    { name: "chromium", use: { browserName: "chromium" } },
    { name: "firefox", use: { browserName: "firefox" } },
    { name: "webkit", use: { browserName: "webkit" } },
    ...(process.env.TEST_BRANDED_BROWSERS
      ? [
          { name: "chrome", use: { channel: "chrome" } },
          { name: "edge", use: { channel: "msedge" } },
        ]
      : []),
  ],
  webServer: [
    {
      command: "pnpm preview --host 127.0.0.1 --port 4173 --strictPort",
      url: "http://127.0.0.1:4173/",
    },
    {
      command:
        "pnpm preview --mode staging --base /staging/ --host 127.0.0.1 --port 4174 --strictPort",
      url: "http://127.0.0.1:4174/staging/",
    },
  ],
});
