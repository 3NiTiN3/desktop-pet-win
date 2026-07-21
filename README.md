# Desktop Pet (Windows)

Same pet as the macOS version: wanders around on its own, and runs to
wherever you click anywhere on the desktop -- not just within its own
window.

## 1. Install Node.js (if you don't already have it)

Download from https://nodejs.org (LTS version). This gives you `node` and
`npm` in a regular Command Prompt / PowerShell.

## 2. Install dependencies

```powershell
cd desktop-pet-windows
npm install
```

`uiohook-napi` is a native module. It ships prebuilt binaries for Windows,
so this should install cleanly most of the time. If `npm install` fails
while trying to *build* it (you'll see references to `node-gyp` or MSBuild
errors), you're missing native build tools. Fix with either:

- `npm install --global windows-build-tools` (run as Administrator), or
- Install **Visual Studio Build Tools** with the "Desktop development with
  C++" workload from https://visualstudio.microsoft.com/downloads/

then re-run `npm install`.

## 3. Add your pet GIFs

Drop three files into this folder, next to `pet.html`:

- `pet-idle.gif` -- standing still
- `pet-walk.gif` -- casual wandering
- `pet-run.gif` -- running to a click

(Same three files as the Mac version -- you can reuse the exact same GIFs.)

## 4. Run it

```powershell
npm start
```

## 5. Windows SmartScreen warning (first run only, if you ever package it)

Running via `npm start` like this shouldn't trigger anything, since you're
launching through Node directly rather than a packaged unsigned `.exe`. If
you later package this into a standalone `.exe` (e.g. with
`electron-builder`), Windows Defender SmartScreen will likely show an
"Unknown publisher" warning on first launch -- click **More info** ->
**Run anyway**. This is normal for any unsigned app and isn't specific to
this project.

## Notes on click detection

Windows doesn't require an equivalent of macOS's Accessibility permission
prompt -- the global mouse hook generally just works out of the box once
`npm install` succeeds. If clicks aren't registering:

- Check the terminal for errors when `npm start` runs -- a failed native
  module load will usually print something there.
- Some antivirus/endpoint security software blocks low-level mouse hooks
  by default (they're the same mechanism keyloggers use, so it's a common
  flag). If you're on a work machine with managed security software, this
  is worth checking with IT.

## How it works

Identical architecture to the Mac version:

- `main.js` -- creates a full-screen, transparent, click-through overlay
  window, and starts a global OS-level mouse listener (`uiohook-napi`)
  that reports clicks anywhere on screen.
- `preload.js` -- safely bridges those click events into the renderer.
- `pet.html` -- the pet itself, with idle/walk/run sprite states, wandering
  logic, and click-triggered running -- unchanged from the Mac version,
  since none of that logic is OS-specific.

## Notes

Set up for local personal use via `npm start` -- no code signing needed
unless you package it into a distributable `.exe` later.
# desktop-pet-win
