# Contributing

Thank you for your interest in Bible Truth Told With Wonder. This project is
proprietary (see `LICENSE`); contributions are welcome by invitation and under
the terms below.

## Before you start

1. Read `README.md`, `SECURITY.md`, and `CODE_OF_CONDUCT.md`.
2. Open an issue describing the change and wait for a maintainer to confirm it
   fits the project before investing significant work.
3. Report vulnerabilities privately as described in `SECURITY.md`, never in a
   public issue.

## Contribution terms

By submitting a pull request you confirm that you wrote the contribution or have
the right to submit it, and you grant the owner a perpetual, worldwide,
royalty-free licence to use, modify, and distribute it as part of the Software.
You keep no claim against the owner for its use.

## Development setup

```bash
npm ci
npm --prefix functions ci
npm run typecheck
npm run build
npm test
```

Node.js 26 is used by CI. Android builds require Java 21; iOS builds require
Xcode and CocoaPods.

## Standards

- Keep changes focused; one purpose per pull request.
- TypeScript must pass `npm run typecheck` with no errors.
- All backend and guard tests must pass (`npm test`). Add tests for new
  behavior, especially anything touching guards, citations, or network access.
- Never commit secrets, tokens, or personal data. CI runs XORAS Sentry and
  Gitleaks on every change.
- Scripture quotations must be exact and sources must be cited from the bundled
  library (`[L:id]`). Contested scholarly claims must carry a
  `[Consensus]`, `[Debated]`, or `[Minority]` label.
- Update `CHANGELOG.md` and any affected documentation in the same pull
  request. If the version changes, run `npm run version:sync`.
- Write in plain, natural, proper English.

## Pull request checklist

- [ ] Issue linked and scope agreed
- [ ] Tests added or updated and passing
- [ ] Documentation and `CHANGELOG.md` updated
- [ ] No secrets or personal data
- [ ] Security impact considered (network, storage, permissions)

## Review

A maintainer will review each pull request. Changes to network access,
permissions, guards, or the Notary ledger receive additional scrutiny.
