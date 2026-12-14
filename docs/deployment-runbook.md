# Portfolio deployment and recovery

Owner: repository/Vercel maintainer. No production deployment, account settings or secrets are modified by the CI workflow.

## Preview and release

1. Branch from current main and open PR. Run the commands in [CI guide](ci-cd.md). Confirm latest PR head SHA and successful Quality and Build check.
2. Open Vercel preview linked by the PR or commit status; verify the branch, SHA, deployment success and scope in Vercel. Do not share access tokens or deployment protection bypass tokens. Verify the target project is the intended personal portfolio; dashboard production branch, aliases and environments must be checked by the owner.
3. Open preview on desktop and mobile: canonical root, navigation to sections, theme and persistence, phone unlock/relock/OS switch, certificate image previews/verification links, Medium links and résumé PDF. Confirm no console errors, missing assets, horizontal overflow, or unexpected network requests. Verify /index.html returns a permanent redirect to root. Check favicon, metadata and contact links. Automated tests cover a subset; external websites are intentionally not fetched by CI.
4. Record previous healthy production deployment ID/domain and commit. Review diff and all required checks; maintainer explicitly authorizes merge to main. If main is the Vercel production branch, this merge triggers deployment; do not run an additional deploy command. If owner instead configures manual production promotion, approve the staged build in Vercel only after verifying the SHA.
5. Confirm deployment status **Ready**, actual production domain resolves to the intended commit, and post-merge CI passes. Vercel may deploy even if independently running main CI fails: treat any mismatch as an incident. Run the same manual smoke against production. Do not expose production credentials in logs.
6. Monitor Vercel deployment build/runtime logs, HTTP 4xx/5xx trends and available web vitals. Confirm portfolio root and résumé from an ordinary browser. Record timestamp, commit, deployment ID, check URLs and any incidents. Set up optional uptime alerts using the maintainer's approved service; no paid monitoring infrastructure was provisioned.

Example non-mutating smoke (replace the placeholder with the verified production or preview origin):
```sh
BASE=https://YOUR-VERIFIED-DOMAIN
curl --fail --silent --show-error -o /dev/null -w '%{http_code}\n' "$BASE/"
curl --silent --show-error -o /dev/null -w '%{http_code} %{redirect_url}\n' "$BASE/index.html"
curl --fail --silent --show-error -o /dev/null -w '%{http_code} %{content_type}\n' "$BASE/resume.pdf"
```

Expect root 200, redirect 308 to root, PDF 200/application/pdf. Browser checks must follow; HTTP 200 alone is not acceptance.

## Rollback

- If the production deployment fails, leave prior healthy deployment serving where Vercel permits. If a bad deployment is live, gather deployed SHA, error logs and affected URLs; maintainer authorizes recovery.
- Vercel Dashboard > Project > Production Deployment > Instant Rollback. Select the eligible last known-good deployment and confirm correct domain(s) and preserved config. Hobby may only allow previous production; dashboard plan/settings not inspected. Follow [Vercel rollback documentation](https://vercel.com/docs/instant-rollback).
- Verify root, PDF, redirect and interactions after routing changes. Rollback restores a previous build and its configuration; future automatic domain assignment may be disabled until the maintainer promotes a corrected deployment/undoes rollback. Confirm this explicitly.
- Create a focused revert or fix PR with tests and normal required checks; do not hard-reset main, force push or skip protections. Follow normal approval and promotion to restore deployment.
- Current source contains no database, migrations or server-side user writes, so database backup/restore does not apply. Git history and Vercel deployment history support recovery; retain the previous known-good SHA and verify asset integrity. Reassess migration compatibility and backups before adding persistent services.
