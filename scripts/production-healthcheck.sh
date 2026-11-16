#!/usr/bin/env bash
set -euo pipefail

# Preserve the production page/error checks, with browser-style transfer compression.
# Bound the entire retry window, including downloads, rather than only its sleeps.
readonly script_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
mkdir -p "$script_root/../tmp"
response_body="$(mktemp "$script_root/../tmp/production-health.XXXXXX")"
trap 'rm -f "$response_body"' EXIT
readonly deadline=$((SECONDS + 360))
health_paths=("/" "/catalog" "/ru" "/ru/catalog" "/robots.txt" "/media/uploads/2026/04/logo-5.png")

fetch_health() {
  local target="$1" remaining request_timeout metrics
  remaining=$((deadline - SECONDS))
  if ((remaining <= 0)); then return 1; fi
  request_timeout=$((remaining < 30 ? remaining : 30))
  if metrics="$(curl --compressed --fail --silent --show-error \
    --connect-timeout 10 --max-time "$request_timeout" \
    --output "$response_body" --write-out '%{http_code} %{size_download} %{time_total}' \
    "$target")"; then
    printf 'Health %s: HTTP/bytes/seconds %s\n' "$target" "$metrics"
    return 0
  fi
  printf 'Health request failed: %s (limit %ss; HTTP/bytes/seconds %s)\n' \
    "$target" "$request_timeout" "$metrics" >&2
  return 1
}

for ((attempt=1; attempt<=36 && SECONDS<deadline; attempt++)); do
  all_healthy=true
  for page_path in "${health_paths[@]}"; do
    if ! fetch_health "https://www.maruderm.com.ua${page_path}"; then
      all_healthy=false
      break
    fi
    if grep --quiet --ignore-case --extended-regexp \
      'This page couldn.t load|Application error: a server-side exception|Internal Server Error' \
      "$response_body"; then
      printf 'Application error marker: %s\n' "$page_path" >&2
      all_healthy=false
      break
    fi
  done
  if [[ "$all_healthy" == true ]]; then
    if ! fetch_health 'https://maruderm.com.ua/wholesale/' \
      || ! grep --quiet 'w-hero--science' "$response_body"; then
      printf 'Wholesale HTML health check did not pass.\n' >&2
      all_healthy=false
    fi
  fi
  if [[ "$all_healthy" == true ]]; then exit 0; fi
  remaining=$((deadline - SECONDS))
  if ((remaining <= 0)); then break; fi
  sleep "$((remaining < 10 ? remaining : 10))"
done
printf 'Production health checks did not pass within the six-minute budget.\n' >&2
exit 1
