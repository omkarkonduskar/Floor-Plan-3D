#!/usr/bin/env bash
set -euo pipefail

verify_site() {
  local url=$1 environment=$2 metadata html assets asset content_type
  metadata=$(curl -fsSL --max-time 10 "$url/release.json" -H 'Cache-Control: no-cache') || return 1
  jq -e --arg revision "$GITHUB_SHA" --arg version "$VERSION" --arg mode "$environment" \
    '.revision == $revision and .version == $version and .environment == $mode' <<< "$metadata" || return 1
  html=$(curl -fsSL --max-time 10 "$url/" -H 'Cache-Control: no-cache') || return 1
  assets=$(grep -oE '(src|href)="\./assets/[^"]+"' <<< "$html" | cut -d'"' -f2) || return 1
  grep -qE '\.js$' <<< "$assets" && grep -qE '\.css$' <<< "$assets" || return 1
  while read -r asset; do
    content_type=$(curl -fsSL --max-time 10 -o /dev/null -w '%{content_type}' "$url/${asset#./}") || return 1
    case "$asset" in
      *.js) [[ "$content_type" == *javascript* ]] || return 1 ;;
      *.css) [[ "$content_type" == text/css* ]] || return 1 ;;
    esac
  done <<< "$assets"
}

root=${SITE_URL%/}
for attempt in {1..12}; do
  if verify_site "$root" production && verify_site "$root/staging" staging; then
    printf 'Verified release %s (%s) and asset loading on %s and %s/staging/.\n' \
      "$VERSION" "$GITHUB_SHA" "$root" "$root" >> "$GITHUB_STEP_SUMMARY"
    exit 0
  fi
  if [[ "$attempt" -lt 12 ]]; then sleep 5; fi
done
echo "The Pages deployment did not serve the expected release and assets." >&2
exit 1
