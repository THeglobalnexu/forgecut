# Architecture

ForgeCut is a React 19 single-page application built by Vite and styled with Tailwind CSS. An Express server serves Vite middleware in development and static built assets in production.

The editor state is held in `src/context/ProjectContext.tsx`, with project data persisted to browser `localStorage`. `src/components/editor/` contains the timeline, preview, sidebars, inspector, export modal, recording modal, and shortcut UI. `src/engine/VideoEngine.ts` renders media to a canvas; `AudioEngine.ts` supports audio-oriented timeline behavior; `Exporter.ts` captures the canvas with `MediaRecorder`. Types live in `src/types/`, and sample assets/templates live in `src/data/mockAssets.ts`.

The server exposes AI helper endpoints under `/api/ai/*`, using `@google/genai` only when `GEMINI_API_KEY` is configured. No database, worker service, WebAssembly integration, WebCodecs integration, or persistent backend storage is present in this repository.
