import { defineConfig } from "@playwright/test";
import { productionUrl, stagingUrl } from "./tests/e2e/urls";

export default defineConfig({
  testDir: "./tests/e2e",
  forbidOnly: !!process.env.CI,
  reporter: [["list"], ["html", { open: "never" }]],
  use: { trace: "retain-on-failure" },
  projects: [
    {
      name: "chromium",
      use: {
        browserName: "chromium",
        launchOptions: { args: ["--enable-unsafe-swiftshader"] },
      },
    },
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
      command: `pnpm preview --host 127.0.0.1 --port ${new URL(productionUrl).port} --strictPort --bypass-lock`,
      url: productionUrl,
    },
    {
      command: `pnpm preview --mode staging --base /staging/ --host 127.0.0.1 --port ${new URL(stagingUrl).port} --strictPort --bypass-lock`,
      url: stagingUrl,
    },
  ],
});
