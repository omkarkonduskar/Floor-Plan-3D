import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig(({ mode }) => ({
  base: "./",
  plugins: [react()],
  build: { outDir: mode === "staging" ? "dist-staging" : "dist" },
  test: { include: ["src/**/*.test.{ts,tsx}"] },
}));
