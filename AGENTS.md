# Portfolio engineering

- The canonical experience is `public/experience.html`, served at `/` by `app/route.ts`. Do not create a second index or iframe. Keep `/index.html` redirecting to `/`.
- Use the exact Node version in `.nvmrc` and the committed npm lockfile. Keep Next.js changes compatible with the installed version; consult its documentation before framework changes.
- Before proposing a PR, run `npm ci`, `npm audit --audit-level=high`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run smoke`, `npx playwright install chromium`, and `npm run test:e2e`. Record actual results and blockers; do not skip failing gates.
- ESLint checks standalone and HTML-inline JavaScript. Preserve verified certificate assets and links; update tests when legitimately changing a requirement.
- Keep CI read-only and never commit credentials, production configuration values, test artifacts, or private information. Do not merge, change protection, deploy, promote, or roll back production without maintainer authorization. Use [CI guide](docs/ci-cd.md) and [deployment runbook](docs/deployment-runbook.md).
