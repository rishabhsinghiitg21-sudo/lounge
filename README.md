# Lounge

![Lounge by day: a large clock on the left over a black and red line wallpaper, Console, Samsung Home and Settings chips, and Netflix, Prime Video, YouTube, Spotify and All apps in a frosted glass dock](docs/images/home-day.png)

My own home screen for my Samsung TV. A calm, Apple TV like launcher that takes over from Samsung's slow, ad filled Smart Hub as the screen I land on.

Samsung's 2021 Tizen TVs don't let anything replace the Home button or remove the bloat. So Lounge is a Tizen web app, installed through developer mode, that opens at power on and gets me into what I watch in one or two presses.

## What it does

- **A clock and my four apps.** A big clock with a greeting, and Netflix, Prime Video, YouTube and Spotify in a frosted glass dock. All apps opens a glass panel with everything else on the TV.
- **The console, inside Lounge.** The Console chip switches to the HDMI input and shows it full screen. Back returns to Lounge.
- **Samsung one press away.** Samsung Home and Settings sit as chips above the dock.
- **Light by day, dark by night.** The theme switches with the clock, at about 06:15 and 18:40, with a short fade. Tiles are white by day and black by night; the brand marks keep their colours.
- **Back to Lounge after an app.** A small helper service watches the app I opened from Lounge and brings Lounge back when I exit it. Only an explicit Home goes to Samsung's bar.
- **Remote first.** D-pad only, every element has a focus state readable from the sofa, and the motion is cheap enough for the TV's old browser (Chromium about 76).

| By day | By night |
|---|---|
| ![Lounge by day](docs/images/focus-day.png) | ![Lounge by night: the same layout inverted, grey lines on near black, black tiles](docs/images/home-night.png) |

## What's in the repo

- `app/`: the Tizen web app. `config.xml`, `index.html`, `css/`, `js/` and `service/` (the helper that brings Lounge back). Plain HTML, CSS and JavaScript, no build step, public privileges only.
- `sandbox/`: the design sandbox with the three art directions I chose between (Glass, Top Shelf, Sky) and a time of day preview. The wallpaper pictures it can use are not in the repo.
- `tools/`:
  - `deploy.sh` packages, signs, installs and opens the app with the Tizen CLI.
  - `tv.mjs` talks to the TV over Samsung's LAN remote API.
  - `trace-lines.sh` turns the wallpaper into vector paths with potrace.
  - `logserver.py` collects test logs from the TV while I tune the helper.

## Run it

- **In a browser:** serve `app/` and open `index.html`. A mocked `tizen` object stands in for the TV. Add `?t=2100` to see any time of day.
- **On a TV:** turn on developer mode, install the Tizen CLI, make your own author certificate, then run `sh tools/deploy.sh` with `TV=<tv ip>:26101`.

## Credits

The line wallpaper is a vector trace of the nkhDigiDesk HUD line graphic. App names and marks belong to their owners. Not affiliated with Samsung.
