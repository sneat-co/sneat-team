# Contract consumption

The team extension's wire contract — `@sneat/extension-team-contract`, exporting
`FollowTeamRequest` and `FollowTeamResponse` — is authored in the sibling
repository `ext-sneat-team` (`frontend/src/index.ts`) as a plain-TypeScript
package (no Angular dependency) and **published to npm**.

## How it is wired

This repo consumes the contract as a normal versioned npm dependency:

```jsonc
// frontend/package.json
"dependencies": {
  "@sneat/extension-team-contract": "^0.1.0"
}
```

The package's `package.json` has `main: src/index.ts` and ships its `src/`, so
the interface types resolve from the published package — no sibling checkout is
required, and this repo's CI can build standalone.

### Publishing the contract

`ext-sneat-team` publishes from its GitHub workflow when contract changes land
on `main`. The workflow uses the shared `sneat-co/cicd` npm-publish workflow;
consumers update their semver range when a new compatible contract is released.

### Why a normal npm dependency and not a tsconfig path

An earlier approach aliased the contract via `tsconfig.base.json` to the sibling
source. That works for plain `tsc`/esbuild, but the private `runtime` library is built
with `@nx/angular:package` (ng-packagr), whose compiler enforces a single
`rootDir` and rejects `.ts` source resolved outside the library
(`TS6059: '…' is not under 'rootDir'`). Resolving the contract through
`node_modules` (a published package) makes the Angular compiler treat it as an
external import (exempt from `rootDir`), so `nx run-many -t lint test build` is
green.

> History: before the package was published, it was consumed via a pnpm
> `link:../../ext-sneat-team/frontend` dependency. Two Nx lint allowances were
> added for that out-of-workspace path — `@nx/enforce-module-boundaries` `allow`
> in `frontend/eslint.config.mjs` and `@nx/dependency-checks`
> `ignoredDependencies` in
> `frontend/libs/extensions/team/runtime/eslint.config.mjs`. Those allowances
> are no longer required now that it is a real npm dependency.
