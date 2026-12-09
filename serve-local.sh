#!/bin/sh
set -eu

PROJECT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
PORT=${PORT:-8000}

cd "$PROJECT_DIR"
exec python3 -m http.server "$PORT" --bind 127.0.0.1
