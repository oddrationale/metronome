# Metronome

A mechanical metronome for phone and desktop browsers. The walnut case, brass weight, and pendulum are drawn locally. Web Audio synthesizes two alternating escapement clicks and a resonant bell.

## Playing

- Tap the case or Start, or pull the arm sideways and release. Catch the swinging arm to stop it.
- Slide the weight up for slower tempos and down for faster ones. Turn off snapping in Settings to reach every BPM from 40 to 208.
- Type a tempo, use the plus and minus buttons, or use the up and down arrow keys. Space toggles playback when the instrument has focus.
- Use the winding key or bell button to choose accents. Custom patterns support up to 12 beats.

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
