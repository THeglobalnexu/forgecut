# ForgeCut

> **Open-source video editing for the web.**

[![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE) [![CI](https://github.com/YOUR-GITHUB-ORG/ForgeCut/actions/workflows/ci.yml/badge.svg)](https://github.com/YOUR-GITHUB-ORG/ForgeCut/actions/workflows/ci.yml)

ForgeCut is a browser-based video editor built with modern web technologies. It provides an editable multi-track timeline, preview canvas, media and template workflow, basic effects controls, local project persistence, and browser-based exports. Optional server endpoints provide AI-assisted script, caption, voiceover, and highlight suggestions when configured with a Gemini API key.

## Links

- Official ForgeCut: `https://YOUR-FORGECUT-DOMAIN` *(replace before publishing)*
- [Source code](https://github.com/YOUR-GITHUB-ORG/ForgeCut) *(replace `YOUR-GITHUB-ORG`)*
- [Contributing](CONTRIBUTING.md)
- [Security](SECURITY.md)
- [Discussions](https://github.com/YOUR-GITHUB-ORG/ForgeCut/discussions) *(enable and replace organization)*

## Features

- Multi-track video, audio, text, image, and effect timeline
- Clip trimming, splitting, markers, undo/redo, and keyboard shortcuts
- Canvas preview with transforms, keyframes, text styles, and filter settings
- Project templates and sample media assets
- Browser-based media export using `MediaRecorder`
- Local project persistence in browser storage
- Optional AI-assisted script, captions, voiceover, and highlight endpoints

## Screenshots

Screenshots have not been included yet. Add approved public images under `docs/images/` and link them here. Never add private user media.

## Getting started

Prerequisites: Node.js 22.x and pnpm 11.16.0 (Corepack can provide it).

```bash
git clone https://github.com/YOUR-GITHUB-ORG/ForgeCut.git
cd ForgeCut
corepack enable
pnpm install
copy .env.example .env
pnpm dev
```

The development server listens on port 3000. `GEMINI_API_KEY` is optional unless you use the AI endpoints.

## Production build

```bash
pnpm install --frozen-lockfile
pnpm build
pnpm start
```

`pnpm build` produces browser assets and bundles the Express server in `dist/server.cjs`.

## Self-hosting

Anyone may deploy ForgeCut independently under the Apache-2.0 license. See [self-hosting documentation](docs/self-hosting.md) for environment, deployment, and security notes.

## Community

ForgeCut is built openly and welcomes developers, creators, students, researchers, designers, organizations, and self-hosters. Please read the [contribution guide](CONTRIBUTING.md) and [Code of Conduct](CODE_OF_CONDUCT.md).

## Official service notice

ForgeCut is open source and may be independently created, modified, forked, and self-hosted under the project license. The official ForgeCut website and services are operated by TGN. Independent deployments are not automatically affiliated with or endorsed by TGN.

## License and branding

ForgeCut is licensed under [Apache License 2.0](LICENSE). The software is open source; official ForgeCut and TGN branding are addressed separately in [TRADEMARKS.md](TRADEMARKS.md).
