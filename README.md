# theme-clear

[![CI](https://github.com/NectarScript/theme-clear/actions/workflows/ci.yml/badge.svg)](https://github.com/NectarScript/theme-clear/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/NectarScript/theme-clear)](https://github.com/NectarScript/theme-clear/releases)
[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-blue)](LICENSE)

**Animated wallpapers for the Claude Code desktop app: clear backgrounds, with one theme shared by every chat.**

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

theme-clear puts one of 38 animated scenes behind your Claude Code conversations, such as a pine forest in falling snow, a night reef, halftone dunes, pen-plotter tides or a koi pond. Anthropic's original theme plugin frosts and darkens the scene behind the chat. theme-clear draws it as a true wallpaper, with no blur and no dark veil, and applies your pick to every project and session at once.

It's built on Anthropic's open-source [theme-examples](https://github.com/anthropics/claude-plugins-official) plugin. See [Credits and license](#credits-and-license).

## Preview

Four of the 38 scenes, exported straight from the plugin. They're animated SVGs, so they move here just as they do behind your chat.

<table>
  <tr>
    <td align="center"><img src="docs/previews/snow-pines.svg" width="400" alt="Snow Pines: an ASCII pine forest at dusk with snow drifting down"><br><b>Snow Pines</b> · dark, the default</td>
    <td align="center"><img src="docs/previews/dither-dunes-night.svg" width="400" alt="Dither Dunes Night: pale dotted dunes on umber under an ember sun"><br><b>Dither Dunes Night</b> · dark</td>
  </tr>
  <tr>
    <td align="center"><img src="docs/previews/plotter-tide-night.svg" width="400" alt="Plotter Tide Night: pen-plotter tide lines in pale ink on blue-black paper"><br><b>Plotter Tide, Night</b> · dark</td>
    <td align="center"><img src="docs/previews/paper-garden.svg" width="400" alt="Paper Garden: cut-paper leaves at the edges of a warm white sheet"><br><b>Paper Garden</b> · light</td>
  </tr>
</table>

Run `/custom-theme list` to see all 38.

## Features

- **38 animated scenes** for light and dark windows. 18 of them react to your pointer, and two have optional ambient sound.
- **True wallpaper:** no frosted-glass blur and no tint over the scene.
- **One theme everywhere:** apply a theme once and every project and session uses it. Open chats switch within a few seconds.
- **Clarity setting:** fully clear by default, or a light tint or soft frost behind the chat when text is hard to read over a busy scene.
- **Day/night:** turn it on and themes that come in two versions switch to their night version at 19:00 and back to the day version at 7:00, by your computer's clock.
- **Per-session override:** give a single chat its own theme, or none.
- **Snow Pines by default** until you pick something else.
- **Fireworks** over the theme when Claude says "merged", or on demand with `/fireworks`.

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
| `/custom-theme <name>` | Applies a theme to all chats, e.g. `/custom-theme snow-pines`. |
| `/custom-theme <name> session` | Applies a theme to this chat only. |
| `/custom-theme list` | Lists all 38 theme names. |
| `/custom-theme clarity <level>` | Sets how see-through the chat is, for every chat: `clear` (no glass, the default), `tint` (light tint) or `frosted` (soft blur and tint). The card's **Clarity** row does the same. |
| `/custom-theme daynight on` / `off` | Turns day/night on or off for every chat. On: a theme with a day and a night version (Koi Pond, Dither Dunes, Star Chart and 10 more) shows its night version from 19:00 and its day version from 7:00. Themes with one version stay as they are. The card's **Day/night** row does the same. |
| `/custom-theme off` | Turns themes off everywhere. |
| `/custom-theme off session` | Turns the theme off for this chat only. |
| `/fireworks` | Sets off a short fireworks show. `/fireworks auto off` stops the automatic "merged" show. |

### Performance tip

Scenes vary a lot in weight. Light ones such as `aurora`, `ember`, `deep-water`, `snow-pines`, `blueprint`, `vector-range`, `braille-stars`, `paper-garden` and `plotter-tide` switch quickly and animate smoothly. Heavy ones such as `dither-dunes` and `halftone-dawn` run hundreds of animations and can lag on slower machines.

## Changes from the original

theme-clear is a modified copy of Anthropic's theme-examples v0.6.0. The scenes, sounds, shaders, fireworks and picker are unchanged. What changed:

| Area | theme-examples | theme-clear |
| --- | --- | --- |
| Glass over the scene | Blur 7–22 pt, tint at 30–60% opacity | Blur 0, opacity 0 on every theme and on the fireworks |
| Saved choice | One per project, keyed on the project folder | One global choice for every project and session |
| Default | No theme | Snow Pines |
| `/custom-theme <name>` scope words | `session`, `project` | `session`, plus `all` / `project` for everywhere |
| Project detection | `hooks/project-key.ts`, which walks git worktrees | Removed, since it's not needed with a global choice |
| Plugin name | `theme-examples` | `theme-clear` |

The modified code files, `hooks/register.tsx`, `hooks/themes.ts` and `hooks/fireworks.ts`, carry a notice at the top. `.claude-plugin/plugin.json` and `types/index.d.ts` changed only to rename the plugin.

## Privacy

theme-clear sends nothing anywhere. It stores the name of your chosen theme, the per-session choices of up to 200 recent sessions, and whether automatic fireworks are off, all in Claude Code's local plugin store. It reads one environment variable, the desktop app's session id, so it can tell chats apart. To trigger fireworks, it checks Claude's replies for the word "merged" and keeps nothing from them.

## Development

```
claude plugin validate .
claude plugin test .
```

CI runs both on every push. See [CHANGELOG.md](CHANGELOG.md) for what changed in each release.

The scenes live in `hooks/scenes/`, the theme table (including each theme's glass) in `hooks/themes.ts`, and the commands and choice logic in `hooks/register.tsx`.

## Credits and license

- Original plugin: **theme-examples** by [Anthropic](https://www.anthropic.com), from [anthropics/claude-plugins-official](https://github.com/anthropics/claude-plugins-official). All scenes, sounds and shaders are Anthropic's work.
- Modifications: **NectarScript**.

Licensed under the [Apache License 2.0](LICENSE), the same license as the original.
