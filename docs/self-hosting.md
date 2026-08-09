# Self-hosting

ForgeCut can be independently deployed under Apache-2.0. Install Node.js 22.x, configure environment values outside the repository, run `corepack enable`, `pnpm install --frozen-lockfile`, and `pnpm build`, then run `pnpm start` with `NODE_ENV=production`.

The built Express service listens on port 3000. Put it behind your own HTTPS-capable reverse proxy or platform runtime. AI endpoints require your own `GEMINI_API_KEY`; they fail when it is absent. Do not expose keys to browsers or commit them. This project stores editor state in the browser and does not include shared user accounts, server-side media storage, or a database.

Independent deployments are not automatically affiliated with or endorsed by TGN. Do not present an independent deployment as the official ForgeCut service.
