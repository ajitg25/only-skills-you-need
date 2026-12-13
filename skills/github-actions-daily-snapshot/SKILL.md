---
name: github-actions-daily-snapshot
description: >-
  Sets up a GitHub Actions workflow that runs daily at a local time, writes a
  data snapshot (JSON from a database) plus a headless-browser screenshot of a
  WebGL page, and either commits directly or opens a PR. Use when a project
  needs a daily history of data and visuals for a series, diffs or reporting.
---

# Daily snapshot workflow (cron + JSON + screenshot)

## 1. Schedule

- GitHub cron is **UTC**. Convert from the local zone: 5:00 PM IST = 11:30 UTC = `30 11 * * *`. Add `workflow_dispatch` for manual runs.
- **Critical lesson:** scheduled runs often start 5 to 30 minutes late (busier at :00 and :30), and the first run after changing the cron can be slower. Wait until about 30 minutes past before declaring it broken; trigger by hand with `gh workflow run <file>`.
- Name files by UTC date (`YYYY-MM-DD.json`) and overwrite a `latest.json`/`latest.jpg`. Running twice on the same date refreshes the file.

## 2. Data snapshot

- A script reads the table and writes headcount, totals, the top N with rank, the roster, and from day 2 the joins and rank moves against the previous snapshot. Exclude mock rows; match the app's own ranking and tie-breaks.
- A publicly readable table needs only the publishable key. Put it in repo secrets; do not use the service key.

## 3. Screenshot of a WebGL page

- Headless Chromium renders WebGL in software; wait about 11 s for assets and the camera to settle, 1920x1080 JPEG (about 450 KB, roughly 160 MB a year in git).
- Run it after the JSON step with `continue-on-error: true`, so a failed capture never blocks the data. A cloud can drift in front of the camera; it captures the deployed site, not a local build.

## 4. Commit or PR

- PR flow: push `snapshot/<date>`, open a PR, no change means no PR. It fails with "GitHub Actions is not permitted to create pull requests" until Settings -> Actions -> General -> Workflow permissions -> "Allow GitHub Actions to create and approve pull requests" is on (greyed out if an org locks it).
- Direct flow: commit to the default branch as the bot; branch protection that requires PRs or checks will reject the push.
- Changing a repo setting is the owner's call: give the exact `gh api` command instead of running it.
