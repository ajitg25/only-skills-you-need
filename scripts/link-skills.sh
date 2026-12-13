#!/usr/bin/env bash
# Symlink every skill in this repo into ~/.claude/skills so it is available globally.
# Re-run after adding a skill. Never overwrites a real folder that is not a link.
set -euo pipefail
REPO="$(cd "$(dirname "$0")/.." && pwd)"
DEST="${CLAUDE_SKILLS_DIR:-$HOME/.claude/skills}"
mkdir -p "$DEST"
for dir in "$REPO"/skills/*/; do
  name="$(basename "$dir")"
  target="$DEST/$name"
  if [ -e "$target" ] && [ ! -L "$target" ]; then
    echo "skip   $name (a real folder already exists at $target)"; continue
  fi
  ln -sfn "${dir%/}" "$target"
  echo "linked $name"
done

# Agents: symlink every agents/*.md into ~/.claude/agents (same rule: never overwrite a real file).
ADEST="${CLAUDE_AGENTS_DIR:-$HOME/.claude/agents}"
if [ -d "$REPO/agents" ]; then
  mkdir -p "$ADEST"
  for f in "$REPO"/agents/*.md; do
    name="$(basename "$f")"; target="$ADEST/$name"
    if [ -e "$target" ] && [ ! -L "$target" ]; then echo "skip   agent $name (real file exists)"; continue; fi
    ln -sfn "$f" "$target"; echo "linked agent $name"
  done
fi
