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
- Add a changeset with `npx changeset`: `patch` for fixes, docs and demo changes, `minor` for new features. Write one line for the changelog.

## Releasing (maintainers)

Merging to `main` keeps a **Version packages** pull request up to date; merging that pull request tags the version and publishes the GitHub Release. See [RELEASING.md](./RELEASING.md).
