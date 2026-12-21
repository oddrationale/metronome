# Metronome

A mechanical metronome for phone and desktop browsers. The walnut case, brass weight, and pendulum are drawn locally. Web Audio repeats a single recorded strike from a wooden Wittner metronome. The sample ships with the app and plays offline. The optional accent bell is off by default.

## Playing

- Tap the case or Start, or pull the arm sideways and release. Catch the swinging arm to stop it.
- Slide the weight up for slower tempos and down for faster ones. Turn off snapping in Settings to reach every BPM from 40 to 208.
- Tap + or − for one BPM, or hold to adjust faster. You can also type a tempo or use the up and down arrow keys. Space toggles playback when the instrument has focus.
- Use the winding key or Settings to choose accents. Custom patterns support up to 12 beats.

Choose System, Light or Dark under Settings → Appearance. Landscape places the tempo beside the instrument.

## Installing

Open the deployed site over HTTPS once and allow the service worker to finish installing. Use Install in Settings when offered, or your browser's install menu. On iPhone, use Safari's Share menu and choose Add to Home Screen. The app can then launch offline. Keep the app in the foreground for reliable timing.

## Development

Install [mise](https://mise.jdx.dev/) to manage Node.js 24, pnpm and Vite+. Local development and GitHub Actions use the same tools and tasks from `mise.toml`.

```sh
mise trust
mise install
mise run setup
mise run dev
```

Run `mise tasks` for the full list. To verify and preview the production app, run

```sh
mise run check
mise run test
mise run build
mise run preview
```

Service worker generation is enabled for production builds. To reproduce project Pages locally, set `PAGES_BASE=/metronome/` for both build and preview.

## Deployment

In GitHub Settings → Pages, set the deployment source to GitHub Actions. The Pages workflow checks pull requests and deploys successful builds from main under the repository name. The expected URL for this repository is https://oddrationale.com/metronome/.

## Sound credit

The tick is excerpted from [Wittner 100 BPM.mp3](https://freesound.org/people/digifishmusic/sounds/49109/) by digifishmusic on Freesound, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). One strike was isolated, converted to mono, trimmed, faded and normalized. The audio retains its CC BY 4.0 license.
