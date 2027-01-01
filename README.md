# theme-clear

[![CI](https://github.com/NectarScript/theme-clear/actions/workflows/ci.yml/badge.svg)](https://github.com/NectarScript/theme-clear/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/NectarScript/theme-clear)](https://github.com/NectarScript/theme-clear/releases)
[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-blue)](LICENSE)

**Animated wallpapers for the Claude Code desktop app: clear backgrounds, original scenes, your own logo, and one theme shared by every chat.**

<table>
  <tr>
    <td align="center"><img src="docs/previews/monsoon.svg" width="400" alt="Monsoon: a woodblock print of a monsoon shower, long lines of rain over tiled roofs, palms, a temple tower and a figure under an umbrella"><br><b>Monsoon</b> · day</td>
    <td align="center"><img src="docs/previews/monsoon-night.svg" width="400" alt="Monsoon Night: the same print after dark, lit windows and a street lamp glowing through the rain"><br><b>Monsoon Night</b> · night</td>
  </tr>
  <tr>
    <td align="center"><img src="docs/previews/marigold.svg" width="400" alt="Marigold: a marigold and mango-leaf toran along the top, red kolam and clay diyas on a pale floor"><br><b>Marigold</b> · day</td>
    <td align="center"><img src="docs/previews/diya-night.svg" width="400" alt="Diya Night: flickering diyas round white kolam, the toran above and lanterns drifting up"><br><b>Diya Night</b> · night</td>
  </tr>
  <tr>
    <td align="center"><img src="docs/previews/himalaya.svg" width="400" alt="Himalaya: mountain ranges engraved as stacked lines under an engraved sun, prayer flags in the corners"><br><b>Himalaya</b> · day</td>
    <td align="center"><img src="docs/previews/himalaya-night.svg" width="400" alt="Himalaya Night: pale engraved ridgelines under stars and an engraved moon, prayer flags in the corners"><br><b>Himalaya Night</b> · night</td>
  </tr>
</table>

<p align="center"><i>The theme-clear originals, drawn for this plugin. They're animated SVGs, so they move here just as they do behind your chat. With day/night on, each switches to its night version at 19:00.</i></p>

theme-clear puts one of 44 animated scenes behind your Claude Code conversations. Six of them are its own: Monsoon, Diwali and Himalaya, each in a day and a night version. The other 38 come from Anthropic's theme plugin, such as a pine forest in falling snow, a night reef or a koi pond. You can also put your own logo behind the chat, say your company's, in one of three animated styles.

The original plugin frosts and darkens the scene behind the chat. theme-clear draws it as a true wallpaper, with no blur and no dark veil, and applies your pick to every project and session at once.

It's built on Anthropic's open-source [theme-examples](https://github.com/anthropics/claude-plugins-official) plugin. See [Credits and license](#credits-and-license).

## In the app

<table>
  <tr>
    <td><img src="docs/screenshots/snow-pines.png" alt="Claude Code desktop app with the Snow Pines wallpaper: an ASCII pine forest and falling snow, clearly visible behind a TypeScript conversation"></td>
    <td><img src="docs/screenshots/koi-pond.png" alt="Claude Code desktop app with the Koi Pond wallpaper: koi, lily pads and lotus flowers, clearly visible behind a TypeScript conversation"></td>
  </tr>
  <tr>
    <td align="center"><b>Snow Pines</b></td>
    <td align="center"><b>Koi Pond</b> · reacts to your pointer</td>
  </tr>
</table>

## Features

- **Six original scenes,** each in its own medium: Monsoon as a woodblock print, Diwali as kolam and a marigold toran, Himalaya as a ridgeline engraving. Each comes in a day and a night version.
- **Your logo as the wallpaper:** point it at an SVG, pick a style (corner, watermark or pattern) and a background color.
- **True wallpaper:** no frosted-glass blur and no tint over the scene.
- **One theme everywhere:** apply a theme once and every project and session uses it. Open chats switch within a few seconds.
- **Clarity setting:** fully clear by default, or a light tint or soft frost behind the chat when text is hard to read over a busy scene.
- **Day/night:** 16 scenes come as a day and night pair. Turn day/night on and they switch to night at 19:00 and back at 7:00, by your computer's clock.
- **44 animated scenes** for light and dark windows. 18 of them react to your pointer, and two have optional ambient sound.
- **Per-session override:** give a single chat its own theme, or none.
- **Fireworks** over the theme when Claude says "merged", or on demand with `/fireworks`.

## Your logo

Many people use Claude Code through an account their company gives them. theme-clear can put that company's logo, or any logo of yours, behind the chat:

```
/custom-theme logo C:\Brand\logo.svg
/custom-theme logo C:\Brand\logo.svg watermark #1e293b
/custom-theme logo pattern
```

<table>
  <tr>
    <td align="center"><img src="docs/previews/logo-corner.svg" width="400" alt="A sample logo floating gently in the bottom-right corner of a dark slate wallpaper"><br><b>corner</b> · floats in the bottom-right corner (default)</td>
    <td align="center"><img src="docs/previews/logo-pattern.svg" width="400" alt="A sample logo tiled at a slant across a dark slate wallpaper, faint and drifting"><br><b>pattern</b> · faint tiles drifting at a slant</td>
  </tr>
</table>

- **Styles:** `corner` floats the logo in the bottom-right corner, `watermark` shows it large and faint in the middle, breathing slowly, and `pattern` tiles it faintly at a slant and drifts.
- **Background:** any color as `#rrggbb` or `#rgb`, dark slate by default. Light colors make a theme for light windows, dark ones for dark windows.
- **The file must be an SVG.** The app draws only pure vector graphics behind the chat, with no pictures, so a PNG or JPG can't be used. Most companies have an SVG logo, and design tools export one. theme-clear cleans the usual export leftovers, and tells you in plain words if the logo embeds a picture or links to other files.
- A style or color on its own changes the logo you already set. `/custom-theme logo off` removes it.

## Requirements

- The **Claude desktop app** (Code tab). Backdrops are drawn by the desktop and mobile apps; a terminal session loads the plugin but shows no scene.
- A recent version of Claude Code that supports hooks-module plugins.

## Install

**In the desktop app:** click **+** next to the message box, then **Plugins** → **Add marketplace**, enter `NectarScript/theme-clear`, then **Add plugin**.

**From a terminal session:**

```
/plugin install theme-clear --marketplace NectarScript/theme-clear
```

Answer `y` to *Add marketplace?*, then press Enter to install for your user, which covers all sessions.

**From a shell:**

```
claude plugin install theme-clear --marketplace NectarScript/theme-clear
```

> If Anthropic's **theme-examples** plugin is installed, remove it first: both plugins use the `/custom-theme` and `/fireworks` commands.

## Usage

A theme appears once a session is running, so send a message in a new chat first.

| Command | What it does |
| --- | --- |
| `/custom-theme` | Opens the picker card. **Apply** sets the theme for all chats, **This session** for this chat only, **Preview** shows it for 20 seconds. |
| `/custom-theme <name>` | Applies a theme to all chats, e.g. `/custom-theme himalaya`. |
| `/custom-theme <name> session` | Applies a theme to this chat only. |
| `/custom-theme list` | Lists all 44 theme names. |
| `/custom-theme logo <path> [style] [#color]` | Uses your own SVG logo as the wallpaper in every chat. Styles: `corner`, `watermark`, `pattern`. See [Your logo](#your-logo). |
| `/custom-theme logo off` | Removes your logo and goes back to the default theme. |
| `/custom-theme clarity <level>` | Sets how see-through the chat is, for every chat: `clear` (no glass, the default), `tint` (light tint) or `frosted` (soft blur and tint). The card's **Clarity** row does the same. |
| `/custom-theme daynight on` / `off` | Turns day/night on or off for every chat. On: a theme with a day and a night version shows its night version from 19:00 and its day version from 7:00. Themes with one version stay as they are. The card's **Day/night** row does the same. |
| `/custom-theme off` | Turns themes off everywhere. |
| `/custom-theme off session` | Turns the theme off for this chat only. |
| `/fireworks` | Sets off a short fireworks show. `/fireworks auto off` stops the automatic "merged" show. |

### Performance tip

Scenes vary a lot in weight. Light ones such as the theme-clear originals, `aurora`, `ember`, `deep-water`, `snow-pines`, `blueprint`, `vector-range`, `braille-stars`, `paper-garden` and `plotter-tide` switch quickly and animate smoothly. Heavy ones such as `dither-dunes` and `halftone-dawn` run hundreds of animations and can lag on slower machines.

## What theme-clear adds

theme-clear started as a modified copy of Anthropic's theme-examples v0.6.0. Made for theme-clear:

- **Original scenes:** Monsoon, Marigold and Diya Night, Himalaya and Himalaya Night (`hooks/scenes/originals.ts`).
- **Your logo as a wallpaper,** in three animated styles (`hooks/logo.ts`).
- **Clarity** and **day/night** settings, shared by every chat.
- **Live switching:** open chats follow a change within a few seconds.
- **A fresh picker card** at the end of the chat on every `/custom-theme`.
- **Tests and CI** (`tests/card.test.tsx`, `.github/workflows/ci.yml`).

Changed from the original:

| Area | theme-examples | theme-clear |
| --- | --- | --- |
| Glass over the scene | Blur 7–22 pt, tint at 30–60% opacity | Blur 0, opacity 0 on every theme and on the fireworks, unless you pick a clarity level |
| Saved choice | One per project, keyed on the project folder | One global choice for every project and session |
| Default | No theme | Snow Pines |
| `/custom-theme <name>` scope words | `session`, `project` | `session`, plus `all` / `project` for everywhere |
| Project detection | `hooks/project-key.ts`, which walks git worktrees | Removed, since it's not needed with a global choice |
| Plugin name | `theme-examples` | `theme-clear` |

The modified code files, `hooks/register.tsx`, `hooks/themes.ts` and `hooks/fireworks.ts`, carry a notice at the top. The original scenes, sounds, shaders and fireworks are otherwise unchanged.

## Privacy

theme-clear sends nothing anywhere. It stores these in Claude Code's local plugin store:

- the name of your chosen theme;
- your clarity and day/night settings;
- if you set a logo, its file path, style and background color;
- the per-session choices of up to 200 recent sessions;
- whether automatic fireworks are off.

It reads your logo file from your computer each time the logo setting changes, and keeps it only in memory. It reads one environment variable, the desktop app's session id, so it can tell chats apart. To trigger fireworks, it checks Claude's replies for the word "merged" and keeps nothing from them.

## Development

```
claude plugin validate .
claude plugin test .
```

CI runs both on every push. See [CHANGELOG.md](CHANGELOG.md) for what changed in each release.

Where things are:

- `hooks/scenes/` holds the scenes, with theme-clear's own in `originals.ts`.
- `hooks/logo.ts` builds the logo wallpaper.
- `hooks/themes.ts` is the theme table, including each theme's glass and day/night twin.
- `hooks/register.tsx` has the commands and the choice logic.

## Credits and license

- Original plugin: **theme-examples** by [Anthropic](https://www.anthropic.com), from [anthropics/claude-plugins-official](https://github.com/anthropics/claude-plugins-official). All scenes other than the six theme-clear originals, and all sounds and shaders, are Anthropic's work.
- The six original scenes, the logo wallpaper, and all other modifications are by **NectarScript**.

Licensed under the [Apache License 2.0](LICENSE), the same license as the original.
