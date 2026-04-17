/**
 * Settings Panel Component
 * Slide-out panel for configuring metronome options
 */

import { metronomeStore } from "../state/metronome-store.js";

class MetronomeSettings extends HTMLElement {
  /** @type {boolean} */
  #isOpen = false;

  /** @type {() => void} */
  #boundOnSettingsChange;

  constructor() {
    super();
    this.#boundOnSettingsChange = this.#onSettingsChange.bind(this);
  }

  connectedCallback() {
    if (this.querySelector(".settings-overlay")) return;
    this.render();
    this.#bindEvents();
    metronomeStore.addEventListener(
      "settingsChange",
      this.#boundOnSettingsChange
    );
  }

  disconnectedCallback() {
    metronomeStore.removeEventListener(
      "settingsChange",
      this.#boundOnSettingsChange
    );
  }

  render() {
    const settings = metronomeStore.settings;

    this.innerHTML = `
      <div class="settings-overlay" role="dialog" aria-label="Settings" aria-hidden="true">
        <div class="settings-panel">
          <header class="settings-header">
            <h2 class="settings-title">Settings</h2>
            <button class="settings-close" aria-label="Close settings" type="button">×</button>
          </header>
          
          <div class="settings-content">
            <!-- Theme -->
            <div class="setting-group">
              <label class="setting-label">Theme</label>
              <div class="setting-options" role="radiogroup" aria-label="Theme selection">
                <button class="setting-option ${
                  settings.theme === "light" ? "selected" : ""
                }" 
                        data-setting="theme" data-value="light" role="radio" 
                        aria-checked="${
                          settings.theme === "light"
                        }">Light</button>
                <button class="setting-option ${
                  settings.theme === "dark" ? "selected" : ""
                }" 
                        data-setting="theme" data-value="dark" role="radio"
                        aria-checked="${
                          settings.theme === "dark"
                        }">Dark</button>
                <button class="setting-option ${
                  settings.theme === "classic-wood" ? "selected" : ""
                }" 
                        data-setting="theme" data-value="classic-wood" role="radio"
                        aria-checked="${
                          settings.theme === "classic-wood"
                        }">Classic Wood</button>
              </div>
            </div>
            
            <!-- Weight Mode -->
            <div class="setting-group">
              <label class="setting-label">Weight Mode</label>
              <div class="setting-options" role="radiogroup" aria-label="Weight mode selection">
                <button class="setting-option ${
                  settings.weightMode === "discrete" ? "selected" : ""
                }" 
                        data-setting="weightMode" data-value="discrete" role="radio"
                        aria-checked="${
                          settings.weightMode === "discrete"
                        }">Discrete (Realistic)</button>
                <button class="setting-option ${
                  settings.weightMode === "continuous" ? "selected" : ""
                }" 
                        data-setting="weightMode" data-value="continuous" role="radio"
                        aria-checked="${
                          settings.weightMode === "continuous"
                        }">Continuous</button>
              </div>
            </div>
            
            <!-- Beat Pattern -->
            <div class="setting-group">
              <label class="setting-label">Beat Pattern</label>
              <div class="setting-options" role="radiogroup" aria-label="Beat pattern selection">
                <button class="setting-option ${
                  settings.beatPattern === "simple" ? "selected" : ""
                }" 
                        data-setting="beatPattern" data-value="simple" role="radio"
                        aria-checked="${
                          settings.beatPattern === "simple"
                        }">Simple</button>
                <button class="setting-option ${
                  settings.beatPattern === "2/4" ? "selected" : ""
                }" 
                        data-setting="beatPattern" data-value="2/4" role="radio"
                        aria-checked="${
                          settings.beatPattern === "2/4"
                        }">2/4</button>
                <button class="setting-option ${
                  settings.beatPattern === "3/4" ? "selected" : ""
                }" 
                        data-setting="beatPattern" data-value="3/4" role="radio"
                        aria-checked="${
                          settings.beatPattern === "3/4"
                        }">3/4</button>
                <button class="setting-option ${
                  settings.beatPattern === "4/4" ? "selected" : ""
                }" 
                        data-setting="beatPattern" data-value="4/4" role="radio"
                        aria-checked="${
                          settings.beatPattern === "4/4"
                        }">4/4</button>
                <button class="setting-option ${
                  settings.beatPattern === "6/8" ? "selected" : ""
                }" 
                        data-setting="beatPattern" data-value="6/8" role="radio"
                        aria-checked="${
                          settings.beatPattern === "6/8"
                        }">6/8</button>
              </div>
            </div>
            
            <!-- Visual Cue -->
            <div class="setting-group">
              <label class="setting-label">Visual Cue</label>
              <div class="setting-options" role="radiogroup" aria-label="Visual cue selection">
                <button class="setting-option ${
                  settings.visualCue === "off" ? "selected" : ""
                }" 
                        data-setting="visualCue" data-value="off" role="radio"
                        aria-checked="${
                          settings.visualCue === "off"
                        }">Off</button>
                <button class="setting-option ${
                  settings.visualCue === "flash" ? "selected" : ""
                }" 
                        data-setting="visualCue" data-value="flash" role="radio"
                        aria-checked="${
                          settings.visualCue === "flash"
                        }">Flash</button>
                <button class="setting-option ${
                  settings.visualCue === "pulse" ? "selected" : ""
                }" 
                        data-setting="visualCue" data-value="pulse" role="radio"
                        aria-checked="${
                          settings.visualCue === "pulse"
                        }">Pulse</button>
              </div>
            </div>
            
            <!-- Tempo Markings Toggle -->
            <div class="setting-group">
              <div class="setting-toggle">
                <label class="setting-label" id="tempo-label">Show Tempo Markings</label>
                <button class="toggle-switch ${
                  settings.showTempoMarkings ? "active" : ""
                }" 
                        data-setting="showTempoMarkings" 
                        role="switch" 
                        aria-checked="${settings.showTempoMarkings}"
                        aria-labelledby="tempo-label"></button>
              </div>
            </div>
            
            <!-- Volume -->
            <div class="setting-group">
              <label class="setting-label" id="volume-label">Volume</label>
              <input type="range" 
                     class="volume-slider" 
                     min="0" 
                     max="100" 
                     value="${settings.volume}"
                     aria-labelledby="volume-label"
                     data-setting="volume" />
              <span class="volume-value">${settings.volume}%</span>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  #bindEvents() {
    const overlay = /** @type {HTMLElement | null} */ (
      this.querySelector(".settings-overlay")
    );
    const panel = this.querySelector(".settings-panel");
    const closeBtn = this.querySelector(".settings-close");

    // Close button
    closeBtn?.addEventListener("click", () => this.close());

    // Click outside to close
    overlay?.addEventListener("click", (e) => {
      if (e.target === overlay) {
        this.close();
      }
    });

    // Keyboard navigation
    overlay?.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        this.close();
      }
    });

    // Setting options (buttons)
    this.querySelectorAll(".setting-option").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const target = /** @type {HTMLButtonElement} */ (e.currentTarget);
        const setting = target.dataset.setting;
        const value = target.dataset.value;

        if (setting && value) {
          metronomeStore.updateSettings({ [setting]: value });
        }
      });
    });

    // Toggle switches
    this.querySelectorAll(".toggle-switch").forEach((toggle) => {
      toggle.addEventListener("click", (e) => {
        const target = /** @type {HTMLButtonElement} */ (e.currentTarget);
        const setting = target.dataset.setting;

        if (setting === "showTempoMarkings") {
          metronomeStore.updateSettings({
            showTempoMarkings: !metronomeStore.showTempoMarkings,
          });
        }
      });
    });

    // Volume slider
    const volumeSlider = this.querySelector(".volume-slider");
    volumeSlider?.addEventListener("input", (e) => {
      const target = /** @type {HTMLInputElement} */ (e.target);
      const volume = parseInt(target.value, 10);
      metronomeStore.setVolume(volume);

      const volumeValue = this.querySelector(".volume-value");
      if (volumeValue) {
        volumeValue.textContent = `${volume}%`;
      }
    });
  }

  /**
   * Open the settings panel
   */
  open() {
    this.#isOpen = true;
    const overlay = this.querySelector(".settings-overlay");
    overlay?.classList.add("open");
    overlay?.setAttribute("aria-hidden", "false");

    // Focus first focusable element
    const closeBtn = /** @type {HTMLElement | null} */ (
      this.querySelector(".settings-close")
    );
    closeBtn?.focus();

    this.dispatchEvent(new CustomEvent("open", { bubbles: true }));
  }

  /**
   * Close the settings panel
   */
  close() {
    this.#isOpen = false;
    const overlay = this.querySelector(".settings-overlay");
    overlay?.classList.remove("open");
    overlay?.setAttribute("aria-hidden", "true");

    this.dispatchEvent(new CustomEvent("close", { bubbles: true }));
  }

  /**
   * Toggle the settings panel
   */
  toggle() {
    if (this.#isOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  #onSettingsChange() {
    this.#updateSelections();
  }

  #updateSelections() {
    const settings = metronomeStore.settings;

    // Update option buttons
    this.querySelectorAll(".setting-option").forEach((el) => {
      const btn = /** @type {HTMLElement} */ (el);
      const setting = btn.dataset.setting;
      const value = btn.dataset.value;

      if (setting && value && setting in settings) {
        const isSelected =
          settings[/** @type {keyof typeof settings} */ (setting)] === value;
        btn.classList.toggle("selected", isSelected);
        btn.setAttribute("aria-checked", String(isSelected));
      }
    });

    // Update toggle switches
    const tempoToggle = this.querySelector(
      '[data-setting="showTempoMarkings"]'
    );
    if (tempoToggle) {
      tempoToggle.classList.toggle("active", settings.showTempoMarkings);
      tempoToggle.setAttribute(
        "aria-checked",
        String(settings.showTempoMarkings)
      );
    }

    // Update volume slider
    const volumeSlider = /** @type {HTMLInputElement | null} */ (
      this.querySelector(".volume-slider")
    );
    if (volumeSlider) {
      volumeSlider.value = String(settings.volume);
    }

    const volumeValue = this.querySelector(".volume-value");
    if (volumeValue) {
      volumeValue.textContent = `${settings.volume}%`;
    }
  }
}

export const registerMetronomeSettings = () =>
  customElements.define("metronome-settings", MetronomeSettings);
