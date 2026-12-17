# Direct npm releases
This path publishes real package versions to npmjs.com. No staging, placeholder creation, OTP bypass, or token storage is performed by the script.

The manifest covers **437 candidates** assembled from the public GitHub Packages inventory and exact, checksum-bearing GitHub Release assets. Before publishing, every tarball is checked for its hash, scoped name, version, license, file boundaries, and package metadata. Already-public exact versions are skipped. Packages without verified assets or with an identity or licensing mismatch are not published. Historical Opening Cue Register is excluded at the owner's earlier direction.

From this repository's root with Python and npm installed:

```powershell
npm login --registry=https://registry.npmjs.org
py scripts/npm-publish-direct.py --only @brajesh31-dev/book-flip
py scripts/npm-publish-direct.py --only @brajesh31-dev/book-flip --execute
py scripts/npm-publish-direct.py --execute
```

The first Python command is a dry run. The first execute command runs one pilot version before the full batch. Sign in as `brajesh31` and complete any npm 2FA prompts on your device. Existing staged versions are neither approved nor deleted by this script. A regular npm error stops the batch; inspect the error instead of bypassing limits or authentication. A subsequent run skips versions already verified as public.
