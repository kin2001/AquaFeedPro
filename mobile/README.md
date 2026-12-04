# AquaFeed Pro mobile app

The Git repository root is the parent `AquaFeedPro/` directory; this folder is the Expo application. See the [repository README](../README.md) for setup, environment boundaries, and platform status. The shared protocol baseline and exact validator commands are in [`contracts/README.md`](../contracts/README.md).

## Install and start

This checkout targets Expo SDK 58. Use Expo Go for SDK 58 on the physical Android
test phone. The SDK upgrade also requires rebuilding any existing development
client before using it with this checkout.

From this directory, install the committed dependency graph and open Expo Go:

```powershell
npm.cmd ci
npm.cmd run start -- --go
```

On other platforms, use the same commands with `npm` instead of `npm.cmd`.

## Checks

```powershell
npm.cmd run format:check
npm.cmd run lint
npm.cmd run typecheck
```

Use `npm` in place of `npm.cmd` outside Windows. TypeScript loads Expo's `expo/types` declarations directly, so typechecking does not depend on the ignored, generated `expo-env.d.ts` file. CI runs these checks on pull requests and pushes to `main`.

## Android preview delivery for PR #79

The `android-preview-ready` job publishes the tested merge commit after the
mobile, backend, simulator, and contract jobs pass. It runs for PR #79 and
same-repository PRs targeting `feat/backend-improvement`. The Windows
delivery script checks open, ready PRs from the repository owner and submits
the matching commit to the existing signed EAS Android preview profile.
It downloads finished APKs to the specified output directory.

Run the script with `-CheckOnly` to check CI eligibility without starting
an EAS build. Run without that flag to submit eligible builds and download
completed ones. The Windows scheduled task runs the script every five
minutes while its user is signed in. It uses that user's existing GitHub CLI
and Expo CLI login and writes its latest log to `last-run.log` in
`-StateDirectory`. Each APK filename includes the PR number and tested
commit.
