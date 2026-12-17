# Releasing

Releases are cut by merging a pull request. Nobody publishes from a laptop, and there is no npm token.

## Cut a release

1. Merge pull requests into `main` with [Conventional Commits](https://www.conventionalcommits.org) titles (`fix:`, `feat:`, `feat!:`). The title of a squash merge is what counts.
2. The release App keeps a pull request named `chore(main): release <version>` up to date. It bumps the version in `package.json`, `package-lock.json` and `dist/tsc/package.json`, and writes `CHANGELOG.md`. Edit the changelog on that pull request if it needs more detail.
3. Squash-merge the release pull request. It needs the same approvals as any other pull request.
4. The `Release` workflow tags the commit, creates the GitHub release, builds the package from source, and then waits.
5. A member of `ssv-team-lead` approves the `npm` deployment on the workflow run. The person who merged the release pull request cannot approve it.
6. The workflow publishes the tarball it built to npm with provenance.

## Which version

`fix:` gives a patch release, `feat:` a minor one and a breaking change (`feat!:`) a major one. Every stable release becomes `latest` on npm.

To pick the version yourself, put this line in the body of a pull request merged into `main`:

```
Release-As: 1.3.0
```

## The committed `dist`

The npm package is always built from source in CI, so it never depends on the `dist` folder in git. Tools that install this repository straight from GitHub do use the committed `dist`: after changing `src`, run `yarn build-all` and commit the result.

## If the publish job fails

The tag and GitHub release already exist. Fix the cause and use **Re-run failed jobs** on the same workflow run; it publishes the same commit. npm never lets a version be published twice, so a version that did reach npm cannot be replaced: release the next one.

## Check a published version

```bash
npm view ssv-scanner@<version> dist.attestations
npm audit signatures
```

The provenance on npmjs.com links the version to the commit and the workflow run that built it.

## Break-glass

npm owners can publish by hand with 2FA if GitHub Actions is unavailable. Tokens are disallowed on the package, so this cannot be automated. Record the reason in the release notes.
