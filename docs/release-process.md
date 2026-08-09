# Release process

Use semantic versioning: `MAJOR.MINOR.PATCH` (for example, `1.0.0`, `1.1.0`, `1.1.1`).

```text
Development → Pull Requests → CI → Code Review → Merge → Release Candidate → Testing → GitHub Release → Official Deployment
```

For each release, confirm CI passes, review the changelog, test the production build, tag the approved commit, publish GitHub release notes, and then deploy the official TGN service separately. Never include credentials or private user media in release artifacts.
