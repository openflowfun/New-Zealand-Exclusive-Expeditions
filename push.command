#!/bin/bash
# ------------------------------------------------------------------
#  NZEE — one-click publish to GitHub
#  Double-click this file on your Mac. It rebuilds the pages (if
#  Python + Jinja2 are available), commits everything and pushes to:
#  github.com/openflowfun/New-Zealand-Exclusive-Expeditions
#  Cloudflare Pages then publishes the new preview automatically.
# ------------------------------------------------------------------
cd "$(dirname "$0")" || exit 1
REPO="https://github.com/openflowfun/New-Zealand-Exclusive-Expeditions.git"
BRANCH="main"

echo ""
echo "  NZEE  →  GitHub ($BRANCH)"
echo "  --------------------------------------------"

if ! command -v git >/dev/null 2>&1; then
  echo "  Git is not installed. Opening the installer…"
  xcode-select --install 2>/dev/null
  read -r -p "  Install, then double-click push.command again. Press Enter to close." _
  exit 1
fi

# 1. Rebuild the static pages from src/ (skipped if Jinja2 is missing)
if python3 -c "import jinja2" >/dev/null 2>&1; then
  echo "  Building pages…"
  python3 src/build.py >/dev/null || { echo "  Build failed — nothing was pushed."; read -r -p "  Press Enter to close." _; exit 1; }
else
  echo "  (Jinja2 not installed — pushing the pages as they are. To enable rebuilds: pip3 install jinja2)"
fi

# 2. Make sure this folder is a git repository pointing at GitHub
if [ ! -d .git ]; then
  git init -q
  git checkout -q -b "$BRANCH" 2>/dev/null || git branch -M "$BRANCH"
fi
git remote get-url origin >/dev/null 2>&1 || git remote add origin "$REPO"
git config user.name  >/dev/null 2>&1 || git config user.name  "Openflow"
git config user.email >/dev/null 2>&1 || git config user.email "hello@openflow.local"

# 3. Commit everything
git add -A
if git diff --cached --quiet; then
  echo "  No new changes since the last push."
else
  git commit -q -m "Update website — $(date '+%d %b %Y, %H:%M')"
  echo "  Committed changes."
fi

# 4. Bring in anything already on GitHub (your local files win on conflicts)
if git fetch -q origin "$BRANCH" 2>/dev/null; then
  git merge -q --no-edit --allow-unrelated-histories -X ours "origin/$BRANCH" >/dev/null 2>&1 || true
fi

# 5. Push
echo "  Pushing to GitHub…"
if git push -u origin "$BRANCH"; then
  echo ""
  echo "  ✓ Done. Cloudflare Pages will publish the preview in about a minute."
  open "https://github.com/openflowfun/New-Zealand-Exclusive-Expeditions" >/dev/null 2>&1
else
  echo ""
  echo "  ✗ Push failed. If GitHub asked you to sign in, complete it and run this again."
  echo "    Tip: with GitHub CLI installed, run 'gh auth login' once and pushes will just work."
fi
echo ""
read -r -p "  Press Enter to close." _
