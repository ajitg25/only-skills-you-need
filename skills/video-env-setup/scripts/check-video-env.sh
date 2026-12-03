#!/usr/bin/env bash
set -u

echo "=== Local Video Environment Diagnostic ==="

check_cmd() {
  local name="$1"
  local fix="$2"
  if command -v "$name" >/dev/null 2>&1; then
    echo "✓ $name: $(command -v "$name")"
  else
    echo "✗ $name: MISSING -> $fix"
  fi
}

if command -v node >/dev/null 2>&1; then
  echo "✓ node: $(node -v) (need >= v22.19.0)"
else
  echo "✗ node: MISSING -> install Node.js >= 22.19 (brew install node)"
fi

check_cmd "ffmpeg" "brew install ffmpeg"
check_cmd "ffprobe" "brew install ffmpeg"

if [ -d "/Applications/Google Chrome.app" ] || command -v google-chrome >/dev/null 2>&1 || command -v chromium >/dev/null 2>&1; then
  echo "✓ browser: Chrome/Chromium detected"
else
  echo "⚠ browser: system Chrome not found -> run: npx hyperframes browser ensure"
fi

if command -v heygen >/dev/null 2>&1; then
  echo "✓ heygen CLI: $(command -v heygen)"
else
  echo "· heygen CLI: not installed (optional for REST TTS/BGM; install from https://developers.heygen.com/cli)"
fi

if [ -f "$HOME/.hyperframes/credentials" ]; then
  echo "✓ HyperFrames credentials file present ($HOME/.hyperframes/credentials)"
else
  echo "✗ HyperFrames auth: not signed in -> run: npx hyperframes auth login --device"
fi

echo "=== Diagnostic Complete ==="
