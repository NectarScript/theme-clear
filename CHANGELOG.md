# Changelog

All notable changes to theme-clear are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- **Original scene pack:** Monsoon, Marigold / Diya Night and Himalaya / Himalaya Night, each a day/night pair listed first on the card. Each keeps to one medium: Monsoon is a woodblock print (cut-line rain, tiled roofs, a temple tower), Diwali is traced kolam (a real mirror-curve round a dot grid) under a marigold and mango-leaf toran with clay diyas, and Himalaya is a ridgeline engraving.
- **Your logo as the wallpaper:** `/custom-theme logo <path to an SVG> [corner | watermark | pattern] [#background]`, shared by every chat. The SVG is cleaned of export leftovers and checked against what the app draws; a style or color alone restyles it, and `logo off` removes it.
- A test that builds every scene and checks every day/night twin, plus tests for the logo parser and command.

### Changed

- New plugin icon and README previews made from the original scenes, and a social preview image in `docs/social-preview.png`.

## [0.3.0] - 2027-01-01

### Added

- **Day/night:** `/custom-theme daynight on | off` and a **Day/night** row on the card. One setting shared by every chat, off by default. When on, the 13 themes that come in a day and a night version switch to the night version at 19:00 and back at 7:00 local time; other themes are unchanged. Open chats follow within a few seconds.

## [0.2.0] - 2027-01-01

### Added

- **Clarity setting:** `/custom-theme clarity clear | tint | frosted` and a **Clarity** row on the card. One level shared by every chat; `clear` stays the default. `tint` adds a light tint for readability, `frosted` a soft blur and tint.

## [0.1.0] - 2027-01-01

First release. theme-clear is a modified copy of Anthropic's [theme-examples](https://github.com/anthropics/claude-plugins-official) v0.6.0.

### Added

- **One global theme:** a single choice shared by every project and session, stored under one key instead of one per project.
- **Snow Pines by default** when no theme has been chosen yet.
- **Live switching:** open chats re-check the shared choice every 3 seconds and switch within a few seconds, without waiting for their next message.
- `/custom-theme <name> all` as an explicit way to apply a theme everywhere (`project` still works too).
- A fresh picker card at the end of the chat on every `/custom-theme` run. Only the newest card draws.
- `tests/card.test.tsx`, run with `claude plugin test .`.
- CI that runs `claude plugin validate` and `claude plugin test` on every push.
- A plugin icon, a marketplace file for one-line install, app screenshots and animated scene previews in the README.

### Changed

- **Clear wallpaper:** the glass over every scene and the fireworks is now `blur: 0` and `opacity: 0`. Each theme's tint value is kept.
- Renamed the plugin from `theme-examples` to `theme-clear`.
- Apply and clear messages now say other open chats switch "within a few seconds".

### Removed

- `hooks/project-key.ts` (per-project detection through git worktrees), which a global choice doesn't need.

### Fixed

- `/custom-theme` now shows its card again after the first run. Before, the card reused its old position far up the chat, or in a rewound part of it.

[0.3.0]: https://github.com/NectarScript/theme-clear/releases/tag/v0.3.0
[0.2.0]: https://github.com/NectarScript/theme-clear/releases/tag/v0.2.0
[0.1.0]: https://github.com/NectarScript/theme-clear/releases/tag/v0.1.0
