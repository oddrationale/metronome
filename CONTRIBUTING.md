# Contributing to Metronome

For playback issues, please include the device, browser, tempo, bell pattern and whether you installed the app. A short sequence that reproduces the problem is especially helpful.

## Run locally

Install [mise](https://mise.jdx.dev/), review [mise.toml](mise.toml), then run the following from the checkout.

```sh
mise trust
mise install
mise run setup
mise run dev
```

Mise supplies Node.js, pnpm and Vite+. The setup task installs the locked dependencies. Run `mise tasks` to see all commands.

## Test a change

```sh
mise run check
mise run coverage
mise run build
```

Use `mise run test` for a quick run without instrumentation. The coverage task creates a local HTML report in `coverage/index.html`. CI requires full line, statement, function and branch coverage for each JavaScript file under `src/`.

- [Timing and scale tests](tests/mechanics.test.js) advance the audio clock directly. Assert scheduled times and audible behavior without waiting for wall-clock time.
- [Interaction tests](tests/app.test.js) use the real HTML and app event handlers with a fresh DOM and fake timers. The [browser fixture](tests/browser.js) supplies local substitutes for audio, animation and pointer APIs.
- For UI or audio changes, also try the production preview on a device. Check the sound, portrait and landscape layouts, both themes and a reload with networking disabled. Automated tests do not verify speaker output or visual quality.

## Preview the GitHub Pages build

```sh
PAGES_BASE=/metronome/ mise run build
PAGES_BASE=/metronome/ mise run preview
```

The service worker is generated only for production builds. Open the URL printed by Vite+ with the `/metronome/` path. Pull requests run the checks and build. Successful pushes to `main` deploy through [GitHub Actions](.github/workflows/pages.yml).

## Check installation and offline playback

Use a regular Chrome profile with the production preview. In DevTools, open **Application → Manifest** and check for installability errors. Under **Service workers**, confirm the page is controlled, select **Offline**, and reload. Check that the case texture loads, change the tempo and start playback. Clear the Offline checkbox when done.

For a separate mobile quality report, run Lighthouse in DevTools on the same preview. Its performance score varies with the machine and load, so it is not a CI gate.
