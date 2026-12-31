import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  workers: 2,
  timeout: 55000,
  use: {
    baseURL: "http://127.0.0.1:4173",
    reducedMotion: "reduce",
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: [
    {
      command: "npm run preview -- --host 127.0.0.1 --strictPort --bypass-lock",
      port: 4173,
    },
    {
      command:
        "npm run dev -- --port 5182 --host 127.0.0.1 --strictPort --bypass-lock",
      port: 5182,
      env: { TMDB_READ_TOKEN: "prueba-local" },
    },
  ],
});
