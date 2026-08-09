# Contributing to ForgeCut

ForgeCut welcomes code, design, accessibility, documentation, performance, testing, and bug-report contributions.

## Before contributing

Read the relevant documentation, search existing issues and Discussions, and avoid starting duplicate work. For substantial changes, open a Discussion or issue first so the approach can be aligned with maintainers.

## Development setup

Use Node.js 22.x and pnpm:

```bash
corepack enable
pnpm install
copy .env.example .env
pnpm dev
```

Run checks before opening a pull request:

```bash
pnpm lint
pnpm typecheck
pnpm build
```

No automated test command currently exists. If you add tests, document the command and include it in CI.

## Branches and commits

Use descriptive branches such as `feature/timeline-snapping`, `fix/export-crash`, `docs/self-hosting`, `perf/preview-rendering`, or `refactor/timeline-state`.

Use concise conventional-style commits, for example: `feat: add timeline snapping`, `fix: resolve export crash`, or `docs: update self-hosting guide`.

## Pull requests

Provide a clear title, the reason for the change, testing performed, and screenshots or video for UI changes. Address accessibility, performance, and security implications where applicable. Do not include secrets, private media, or personal user data.

Maintainers review pull requests before merging. Review timing depends on maintainer availability.

## Code quality

Keep changes focused, preserve working behavior, use TypeScript safely, and run the listed checks. Favor accessible UI behavior and consider the performance impact of editing and rendering changes.
