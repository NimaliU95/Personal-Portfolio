# Portfolio CI/CD engineering guide

## Audit: 2026-12-14

Repository: [NimaliU95/Personal-Portfolio](https://github.com/NimaliU95/Personal-Portfolio). Base: [0476982e064e61824817be6517c95888c1419da8](https://github.com/NimaliU95/Personal-Portfolio/tree/0476982e064e61824817be6517c95888c1419da8), main. Only main was listed at inspection. The branch API returned protected=false, rulesets returned an empty list, and the detailed protection endpoint returned 403. No Actions runs and no workflow directory were found. The base commit reported a successful [Vercel status](https://vercel.com/udeshika-s-projects/personal-portfolio/J2nf9ixSrose65XzYbReDsAz8Va3); this is evidence of Git integration, not proof of current production routing or dashboard configuration.

| Source | Verified baseline |
| --- | --- |
| package.json / package-lock.json | npm; Next 15.5.29, React and React DOM 19.3.1, TS 5.9.3 locked; dev, check, build, start scripts; no lint/test script or runtime pin |
| app/route.ts | static GET reads public/experience.html; no separate API/database |
| next.config.ts | permanent legacy /index.html redirect |
| public/experience.html, public/*.js, public/*.css | canonical frontend, inline and external JavaScript, local assets, theme, phone, certificates and publications |
| public/certifications.js and public/publications.js | locally configured content, HTTPS external links |
| .gitignore | environment files, .vercel, .next, node_modules excluded |
| tsconfig.json / next-env.d.ts | TypeScript noEmit, strict previously false, generated route types |
| README.md | Vercel import guidance; no existing agent instructions or deployment runbook |

No environment variable names, database, migration, external test service, or deployment credentials were required by inspected application source. Dashboard access was not established. The portfolio already exposes its public résumé/credential assets; never put additional private user data in this repository.

Fresh base clone on Node 24.24.0 / npm 11.21.3: npm ci, npm run check, and npm run build succeeded. npm audit found PostCSS high and Next moderate transitive findings. Next 15.5.29 pins PostCSS 8.4.31 and was the latest 15.x checked; the scoped override to patched 8.5.35 avoids an unrelated Next 16 upgrade. Reassess the override when Next updates PostCSS. Audit is time-dependent and must be rerun. See [PostCSS advisory](https://github.com/advisories/GHSA-r28c-9q8g-f849).

## Delivery architecture

Before (observed repository status; actual dashboard branch settings not inspected):

```mermaid
flowchart LR
  A[Commit to main] --> B[Vercel Git integration]
  B --> C[Deployment status reported to GitHub]
```

After (workflow implemented; protection and hosting settings require maintainer verification):

```mermaid
flowchart TD
  A[Feature branch / PR] --> B[GitHub Actions: Quality and Build]
  B --> C[Frozen install and npm audit]
  C --> D[Strict TypeScript and ESLint incl. inline JS]
  D --> E[Portfolio content regressions]
  E --> F[Production build]
  F --> G[HTTP smoke and desktop/mobile browser checks]
  A --> H[Vercel preview]
  G --> I[Required checks + maintainer review]
  H --> I
  I --> J[Authorized merge to main]
  J --> K[Vercel production build]
  J --> L[Independent main CI]
  K --> M[Production smoke and monitoring]
```

CI is not a deployment workflow. Vercel can build independently, so required PR checks and preview review are the pre-merge release gate. Do not equate green Actions with deployment health, or claim immutable artifact promotion: Vercel Git integration may rebuild.

## Local reproduction

```sh
nvm install
nvm use
npm ci
npm audit --audit-level=high
npm run typecheck
npm run lint
npm test
npm run build
npm run smoke
npx playwright install --with-deps chromium # Linux CI; on macOS use npx playwright install chromium
npm run test:e2e
```

`npm run check` aliases typecheck. Next typegen precedes tsc. ESLint recommended JS/TS rules and the Next plugin cover source; lint-inline extracts actual script blocks with HTML line offsets. Node tests validate canonical navigation, local assets, PDF/image signatures, uniqueness and secure content links. HTTP smoke checks a freshly built loopback server. Playwright tests navigation and assets, theme persistence, phone controls, certificate dialog and publication links on desktop and mobile Chromium. This is not exhaustive browser, visual, accessibility, external link or security coverage. Do not permanently freeze exact certification titles/counts; update data tests with content changes.

Workflow: same stable job for PR/main/manual, Ubuntu 24.04, pinned exact Node, 20-minute timeout, checkout without persisted credentials, contents read, lockfile npm cache, cancellation scoped by workflow/event/ref. Official upstream git tags were checked for checkout v7.0.1, setup-node v7.1.0 and upload-artifact v7.0.2; weekly Dependabot proposals for npm and actions require review. Check the upstream action provenance on each update. No production secrets or deployment jobs. Critical/high npm findings fail; lower severities are visible for review. Enable GitHub secret scanning/push protection where available; no custom privileged scanner or paid service added.

Browser reports (HTML, JUnit, failure screenshots of already-public portfolio only) are retained for seven days and contain no production credentials. Logs provide other step diagnostics. Chromium is installed via the version tied to the lockfile. No Playwright retry masks a real failure.

## Maintainer settings (not configured here)

1. In GitHub Settings > Rules > Rulesets or Branches, target main, require a pull request before merge. After the first successful PR run, select the actual **Quality and Build** check from GitHub Actions as required, with up-to-date base; select Vercel status as required only if it reliably reports on each PR. Disable unauthorized bypass, force push and deletion. Require reviewer approval where a second eligible reviewer actually exists; a solo maintainer should still manually review and avoid an impossible self-approval requirement.
2. Review Actions policy for read-only tokens, allowed pinned actions and public-fork approval. No `pull_request_target`, elevated token or secret access in this workflow. Enable available Dependabot alerts and secret scanning/push protection. Review Dependabot changes like any other PR; no automerge.
3. Verify Vercel Project Settings > Environments > Production Branch Tracking is main and non-main branches are preview only. Confirm root, Next.js framework, Node 24.x, npm ci install command, npm run build, configured domains and scope of environment variables (names only). No environment values or secrets are needed by the current app. Never add a production deploy token to this workflow. See deployment runbook.
4. Make sure the first PR has successful Actions and Vercel preview evidence before authorizing merge. Do not activate a required context that never reports; if checks are absent, diagnose Actions settings rather than bypassing quality.

Sources: [GitHub branch protection](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches), [checkout releases](https://github.com/actions/checkout/releases), [setup-node releases](https://github.com/actions/setup-node/releases), [artifact releases](https://github.com/actions/upload-artifact/releases), [Vercel Git integration](https://vercel.com/docs/git), [Playwright CI](https://playwright.dev/docs/ci).

## Diagnosing failures

- Install: confirm exact Node and committed lockfile; fix dependency mismatch by reviewed npm install, not deleting lockfile.
- Audit: review advisory, change only affected dependencies; do not use npm audit fix --force indiscriminately.
- Type/lint: use file/line and regenerate route types; fix root issue. Empty catch comments identify deliberate fallbacks, not disabled rules.
- Content: fix missing real assets, invalid links, duplicate ids; never fabricate certificates or alter expected tests to hide a bug.
- Build: inspect Next compilation and environment config; preserve generated files as ignored.
- Smoke/browser: run build first, install Chromium through Playwright, inspect report and screenshot; check local browser dependencies and port. A blocked installation is a failure, not a pass.
- Status: inspect the PR head SHA, Actions run and Vercel preview status. Rerun only after determining failure cause. Keep required gate name stable.

## Implementation validation and acceptance

Local validation on Node 24.24.0 / npm 11.21.3:

- [x] Clean base checkout and exact source SHA inspected; original check/build passed.
- [x] Clean revised npm ci; audit returned zero known vulnerabilities at validation time, including the PostCSS remediation.
- [x] Strict TypeScript, ESLint and inline script lint; four content regression tests; production build; HTTP smoke verified.
- [x] Six desktop/mobile browser cases passed locally using Chromium 158.0.8127.0 (temporary alternate executable). Standard `npx playwright install chromium` was blocked by the workspace CDN HTTP 403/ECONNRESET; standard GitHub-hosted pinned Chromium run still needs evidence. Temporary alternate launcher and dependencies are not part of the repository.
- [ ] GitHub Actions latest PR result and Vercel preview must be checked in the PR.
- [ ] Maintainer verifies actual branch protection, Vercel production branch, environment scopes and rollback eligibility.
- [ ] Maintainer authorizes merge/release and confirms production smoke/monitoring.

No production credentials, changes to live configuration, production promotion, migration or rollback performed. No claim of production readiness until remote gates and maintainer checks are satisfied.
