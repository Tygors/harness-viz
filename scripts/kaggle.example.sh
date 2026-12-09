#!/usr/bin/env bash
# Example wrapper for the Kaggle CLI.
# Copy to scripts/kaggle.sh (gitignored) and export KAGGLE_TOKEN_FILE before use.
#   export KAGGLE_TOKEN_FILE=/path/to/access_token
#   export HTTPS_PROXY=http://your-proxy:port   # if your network needs one
set -euo pipefail

: "${KAGGLE_TOKEN_FILE:?set KAGGLE_TOKEN_FILE to your Kaggle access token file}"
KAGGLE_BIN="${KAGGLE_BIN:-kaggle}"

if [[ ! -f "$KAGGLE_TOKEN_FILE" ]]; then
  echo "token file not found: $KAGGLE_TOKEN_FILE" >&2
  exit 1
fi

export KAGGLE_API_TOKEN="$(cat "$KAGGLE_TOKEN_FILE")"
if [[ -n "${HTTPS_PROXY:-}" ]]; then
  export HTTP_PROXY="${HTTP_PROXY:-$HTTPS_PROXY}"
fi
export REQUESTS_CA_BUNDLE="${REQUESTS_CA_BUNDLE:-/etc/ssl/cert.pem}"

exec "$KAGGLE_BIN" "$@"
