import { defineConfig } from "vite-plus";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  test: {
    coverage: {
      provider: "v8",
      include: ["src/**/*.js"],
      reporter: ["text", "html", "json"],
      thresholds: { perFile: true, 100: true },
    },
  },
  base: process.env.PAGES_BASE || "/",
  plugins: [
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "Metronome",
        short_name: "Metronome",
        display: "standalone",
        theme_color: "#f4f2ee",
        background_color: "#f4f2ee",
        icons: [192, 512].map((size) => ({
          src: "icons/" + size + ".png",
          sizes: size + "x" + size,
          type: "image/png",
          purpose: "any maskable",
        })),
      },
      workbox: {
        globPatterns: ["**/*.{html,js,css,svg,png,webp,webmanifest}"],
        navigateFallback: "index.html",
      },
    }),
  ],
});
