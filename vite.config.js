import { defineConfig } from "vite-plus";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  fmt: { ignorePatterns: [".github/instructions/**", ".github/copilot-instructions.md"] },
  base: process.env.PAGES_BASE || "/",
  plugins: [
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "Metronome",
        short_name: "Metronome",
        display: "standalone",
        theme_color: "#f5f1e9",
        background_color: "#f5f1e9",
        icons: [192, 512].map((size) => ({
          src: "icons/" + size + ".png",
          sizes: size + "x" + size,
          type: "image/png",
          purpose: "any maskable",
        })),
      },
      workbox: {
        globPatterns: ["**/*.{html,js,css,svg,png,webmanifest}"],
        navigateFallback: "index.html",
      },
    }),
  ],
});
