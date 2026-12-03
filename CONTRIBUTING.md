# Contributing

Thanks for helping improve Carousel Clinic.

## Setup

```bash
npm ci
npx playwright install chromium
npm run dev
```

## Before opening a pull request

```bash
npm run typecheck
npm test
npm run test:e2e
npm run build && npm run smoke
```

- Add or update a story in `stories/` for any visible behavior change, and a test in `tests/` or `e2e/`.
- Keep the component dependency-free.
- Add a line under **Unreleased** in `CHANGELOG.md`.

## Releasing (maintainers)

1. Move the **Unreleased** notes under a new version heading in `CHANGELOG.md`.
2. `npm version <patch|minor|major>` (creates the commit and the `vX.Y.Z` tag).
3. `git push --follow-tags`. The **Release** workflow publishes to npm with provenance and creates a GitHub release.
