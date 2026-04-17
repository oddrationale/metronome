/**
 * Main Entry Point
 * Registers all components and initializes the app
 */

// Import component registrations
import { registerMetronomeApp } from "./components/MetronomeApp.js";
import { registerMetronomePendulum } from "./components/Pendulum.js";
import { registerBpmDisplay } from "./components/BpmDisplay.js";
import { registerTempoMarkings } from "./components/TempoMarkings.js";
import { registerMetronomeSettings } from "./components/Settings.js";
import { registerBeatIndicator } from "./components/BeatIndicator.js";

// Register service worker for PWA
async function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    try {
      const registration = await navigator.serviceWorker.register("./sw.js", {
        scope: "./",
      });

      // Check for updates
      registration.addEventListener("updatefound", () => {
        const newWorker = registration.installing;
        newWorker?.addEventListener("statechange", () => {
          if (
            newWorker.state === "installed" &&
            navigator.serviceWorker.controller
          ) {
            // New version available
            console.log("New version available. Refresh to update.");
          }
        });
      });

      console.log("Service Worker registered successfully");
    } catch (error) {
      console.warn("Service Worker registration failed:", error);
    }
  }
}

// Initialize the application
function init() {
  // Register all custom elements
  registerBpmDisplay();
  registerTempoMarkings();
  registerMetronomePendulum();
  registerMetronomeSettings();
  registerBeatIndicator();
  registerMetronomeApp();

  // Add the app component to the body
  const app = document.createElement("metronome-app");
  document.body.appendChild(app);

  // Register service worker
  registerServiceWorker();
}

// Wait for DOM to be ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
