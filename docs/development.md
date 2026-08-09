# Development

Prerequisites: Node.js 22.x and pnpm. Run `corepack enable`, install with `pnpm install`, copy `.env.example` to `.env`, then run `pnpm dev`. The server runs on port 3000.

`GEMINI_API_KEY` is optional and required only for AI helper endpoints. Do not commit it. Set `DISABLE_HMR=true` to disable Vite HMR/file watching.

Use `pnpm lint` or `pnpm typecheck` for TypeScript checking and `pnpm build` for the production build. There is currently no automated test script.
