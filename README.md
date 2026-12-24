<div align="center">

# CMF Watch Faces

**Six free faces for the CMF Watch Pro 2, with matching always-on screens.**

<table>
<tr>
<td align="center"><a href="#aura"><img src="media/aura.webp" width="240" alt="Aura: large glass numerals over a turning orb of colour"></a><br><b>Aura</b></td>
<td align="center"><a href="#halo"><img src="media/halo.webp" width="240" alt="Halo: three segmented activity rings around the time"></a><br><b>Halo</b></td>
<td align="center"><a href="#meridian"><img src="media/meridian.webp" width="240" alt="Meridian: white analog dial with an orange second hand"></a><br><b>Meridian</b></td>
</tr>
<tr>
<td align="center"><a href="#edge-glow"><img src="media/edge-glow.webp" width="240" alt="Edge Glow: a band of colour turning around a black digital face"></a><br><b>Edge Glow</b></td>
<td align="center"><a href="#solstice"><img src="media/solstice.webp" width="240" alt="Solstice: the sun and moon crossing the sky above dark hills"></a><br><b>Solstice</b></td>
<td align="center"><a href="#reactor-hud"><img src="media/reactor-hud.webp" width="240" alt="Reactor HUD: a sci-fi digital display with a glowing core"></a><br><b>Reactor HUD</b></td>
</tr>
</table>

[Install](#install) · [Faces](#faces) · [Build your own](#build-your-own)

</div>

The animations are rendered from the `.bin` files in this repo and sped up: one turn of the seconds takes a full minute on the watch, and Solstice shows a whole day in 12 seconds.

## Install

You need a CMF Watch Pro 2 and Chrome or Edge on a computer, or Chrome on Android. On an iPhone, use the [Bluefy](https://apps.apple.com/app/bluefy-web-ble-browser/id1492822055) browser.

**From the FMC store (easiest)**

1. Close the Nothing X app. The watch talks to one app at a time.
2. Open a face from the table below and press **Connect watch to install**.
3. Pick your watch and wait for the install to finish.

**From a file in this repo**

1. Download a `.bin` from the table below.
2. Go to the [FMC editor](https://fmc.tools/editor), choose **Open a file** and select it.
3. Change anything you like, then connect your watch and install it from there.

The watch holds six faces. To remove one, long-press the current face, swipe to the one you want gone and swipe up. To update a face, delete the old copy first. If anything goes wrong, see the [FMC help page](https://fmc.tools/help).

## Faces

| Face | Store | File | Tried on a real watch |
| --- | --- | --- | --- |
| Aura | [Open in FMC](https://fmc.tools/market/kfmpwdxze8hdelh) | [aura.bin](https://github.com/mehadi/cmf-watch-faces/raw/main/bin/aura.bin) | Yes |
| Halo | [Open in FMC](https://fmc.tools/market/2rqs5g85b45gh0j) | [halo.bin](https://github.com/mehadi/cmf-watch-faces/raw/main/bin/halo.bin) | Current version not yet |
| Meridian | [Open in FMC](https://fmc.tools/market/0nwk39pv6tb4ff1) | [meridian.bin](https://github.com/mehadi/cmf-watch-faces/raw/main/bin/meridian.bin) | Current version not yet |
| Edge Glow | [Open in FMC](https://fmc.tools/market/valqapkp0w6xypo) | [edge-glow.bin](https://github.com/mehadi/cmf-watch-faces/raw/main/bin/edge-glow.bin) | Current version not yet |
| Solstice | [Open in FMC](https://fmc.tools/market/6ncn2e1tyme86ob) | [solstice.bin](https://github.com/mehadi/cmf-watch-faces/raw/main/bin/solstice.bin) | Current version not yet |
| Reactor HUD | [Open in FMC](https://fmc.tools/market/ootx60tc5jwualp) | [reactor-hud.bin](https://github.com/mehadi/cmf-watch-faces/raw/main/bin/reactor-hud.bin) | Yes |

### Aura

<img src="media/aura.webp" width="220" alt="Aura main screen"> <img src="media/aura-aod.png" width="220" alt="Aura always-on screen">

Large glass-style numerals over an orb of colour. The orb and the light at the rim turn once a minute, so they double as the seconds. Shows weekday, date and steps.

### Halo

<img src="media/halo.webp" width="220" alt="Halo main screen"> <img src="media/halo-aod.png" width="220" alt="Halo always-on screen">

Three segmented rings fill with steps (outer), calories (middle) and exercise (inner). A small comet sweeps the seconds between the rings and the time. Shows date and heart rate.

### Meridian

<img src="media/meridian.webp" width="220" alt="Meridian main screen"> <img src="media/meridian-aod.png" width="220" alt="Meridian always-on screen">

A porcelain-white analog dial with a sweeping orange second hand and three subdials: battery, date and steps. The light dial uses more battery than a dark face; the always-on screen is black.

### Edge Glow

<img src="media/edge-glow.webp" width="220" alt="Edge Glow main screen"> <img src="media/edge-glow-aod.png" width="220" alt="Edge Glow always-on screen">

A band of colour turns slowly around the edge of a black screen. Large time, date, and glass-style cards for heart rate, steps and battery.

### Solstice

<img src="media/solstice.webp" width="220" alt="Solstice main screen"> <img src="media/solstice-aod.png" width="220" alt="Solstice always-on screen">

The sun crosses its arc in 12 steps between sunrise and sunset, then the stars come out and the moon takes over. Shows temperature and sunrise and sunset times, so it needs weather data synced to the watch.

### Reactor HUD

<img src="media/reactor-hud.webp" width="220" alt="Reactor HUD main screen"> <img src="media/reactor-hud-aod.png" width="220" alt="Reactor HUD always-on screen">

A sci-fi display with a glowing core, battery and step rings, heart rate, and a seconds marker that ticks around the bezel.

## Build your own

| Path | What it holds |
| --- | --- |
| `bin/` | The finished faces, as published on FMC |
| `ios-face/faces/<face>/` | Drawing code (`assets.js`) and the exported images for the five newer faces |
| `ios-face/BUILD.md` | How the layers go together in the FMC editor |
| `reactor-hud/` | The same for Reactor HUD, drawn in Swift |
| `media/`, `tools/` | The images on this page and the script that renders them |

Redraw a face's images after editing its `assets.js` (needs Node 22+ and Google Chrome on macOS):

```bash
node ios-face/export.mjs aura
```

One thing worth knowing: for a smooth second hand, use source `0x12` in the FMC editor. `0x0f` sweeps in the preview, but it stood still on a real Watch Pro 2.

## Credits

- Built with [FMC](https://fmc.tools), the community editor for CMF watches ([source](https://github.com/fmctools/fmc)).
- Numerals in the five newer faces are [Google Sans Flex](https://github.com/googlefonts/googlesans-flex), under the [SIL Open Font License](ios-face/fonts/OFL.txt).

This is an unofficial fan project, not affiliated with CMF or Nothing.
