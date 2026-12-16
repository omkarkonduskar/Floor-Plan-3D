#!/usr/bin/env bash
set -euo pipefail

version=$(jq -er '.version | strings' package.json)
if [[ ! "$version" =~ ^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$ ]]; then
  echo "Expected a roadmap release version in package.json." >&2
  exit 1
fi
tag="v$version"
notes="docs/releases/$tag.md"
test -s "$notes"
test -f site/index.html
test -f site/staging/index.html
test -f release-report/index.html

current_main=$(gh api "repos/$GITHUB_REPOSITORY/branches/main" --jq '.commit.sha')
if [[ "$current_main" != "$GITHUB_SHA" ]]; then
  echo "Main advanced while this run waited. Verify and approve the intended release again." >&2
  exit 1
fi

for environment in production staging; do
  directory=site
  if [[ "$environment" == staging ]]; then directory=site/staging; fi
  jq -n --arg revision "$GITHUB_SHA" --arg version "$version" --arg environment "$environment" \
    '{revision: $revision, version: $version, environment: $environment}' > "$directory/release.json"
done

archive="floor-plan-3d-$tag-pages.tar"
report="floor-plan-3d-$tag-playwright.tar"
# Normalize headers so a retry from the same verified files can compare identical bytes.
tar --sort=name --mtime=@0 --owner=0 --group=0 --numeric-owner --format=gnu \
  -cf "$archive" -C site .
tar --sort=name --mtime=@0 --owner=0 --group=0 --numeric-owner --format=gnu \
  -cf "$report" -C release-report .
sha256sum "$archive" "$report" > "$archive.sha256"

remote_tag=$(git ls-remote --refs origin "refs/tags/$tag")
if [[ -z "$remote_tag" ]]; then
  git -c user.name='github-actions[bot]' \
      -c user.email='41898282+github-actions[bot]@users.noreply.github.com' \
      tag -a "$tag" "$GITHUB_SHA" -m "Floor Plan 3D $tag"
  git push origin "refs/tags/$tag"
else
  git fetch origin "refs/tags/$tag:refs/tags/$tag"
fi
if [[ "$(git cat-file -t "refs/tags/$tag")" != tag ||
      "$(git rev-parse "refs/tags/$tag^{commit}")" != "$GITHUB_SHA" ]]; then
  echo "The remote version tag conflicts with this release. Preserve it and resolve the version conflict." >&2
  exit 1
fi

if release=$(gh release view "$tag" --repo "$GITHUB_REPOSITORY" --json isDraft,url); then
  if [[ "$(jq -r .isDraft <<< "$release")" != false ]]; then
    echo "A draft release already exists. Inspect it before retrying." >&2
    exit 1
  fi
else
  args=()
  if [[ "$version" == 0.* ]]; then args+=(--prerelease); fi
  cp "$notes" release-notes.md
  printf '\n- [Manual acceptance](%s)\n- [Verified build and test artifacts](%s/%s/actions/runs/%s)\n' \
    "$ACCEPTANCE_URL" "$GITHUB_SERVER_URL" "$GITHUB_REPOSITORY" "$CI_RUN_ID" >> release-notes.md
  gh release create "$tag" "$archive" "$report" "$archive.sha256" \
    --repo "$GITHUB_REPOSITORY" --verify-tag --title "$tag" --notes-file release-notes.md "${args[@]}"
fi

mkdir -p released verified-site
gh release download "$tag" --repo "$GITHUB_REPOSITORY" \
  --pattern "$archive" --pattern "$report" --pattern "$archive.sha256" --dir released
cmp "$archive.sha256" "released/$archive.sha256"
(cd released && sha256sum -c "$archive.sha256")
tar -xf "released/$archive" -C verified-site
test -f verified-site/index.html
test -f verified-site/staging/index.html
echo "version=$version" >> "$GITHUB_OUTPUT"
release_url=$(gh release view "$tag" --repo "$GITHUB_REPOSITORY" --json url --jq .url)
printf 'Published archive: %s\n\nPages SHA-256: %s\n' "$release_url" "$(cut -d' ' -f1 "$archive.sha256" | head -n 1)" >> "$GITHUB_STEP_SUMMARY"
