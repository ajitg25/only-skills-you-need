---
name: supabase-google-signin
description: >-
  Adds "Sign in with Google" to a web app that uses Supabase Auth, using the Google Identity Services popup and signInWithIdToken so users see Google's own UI instead of the raw <project>.supabase.co domain. Use when setting up Google login, when users distrust the supabase.co address on the Google account chooser, or when avoiding the paid Supabase custom domain add-on.
---

# Supabase + Google sign-in without the supabase.co domain

## Why
`supabase.auth.signInWithOAuth({ provider: 'google' })` redirects through
`<ref>.supabase.co`, and Google's account chooser says "to continue to
<ref>.supabase.co". Users find it suspicious. Fixes, best first:

1. Supabase custom domain (paid, ~$10/mo, needs paid plan).
2. **Google Identity Services (GIS) + `signInWithIdToken` (free) - this skill.**
3. Polish the Google consent screen (app name, logo, privacy/terms links). Does not remove the supabase.co line.

## Steps
1. **Client ID**: reuse the Google OAuth *Web application* client already used by Supabase's Google provider. The client ID is public; never expose the client secret. In Vite, add `define: { __GOOGLE_CLIENT_ID__: JSON.stringify(env.VITE_GOOGLE_CLIENT_ID || env.G_CLIENT_ID || '') }` and declare it in a small `lib/googleIdentity.ts`.
2. **Load GIS** lazily: inject `https://accounts.google.com/gsi/client`, resolve `window.google.accounts.id`.
3. **Nonce**: generate a random raw nonce, SHA-256 hex it. Pass the *hashed* value to `google.accounts.id.initialize({ nonce })` and the *raw* value to `supabase.auth.signInWithIdToken({ provider: 'google', token, nonce })`.
4. **Button**: a custom button can't return an ID token, so open a small dialog and call `google.accounts.id.renderButton(el, { theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with' })`. Callback receives `{ credential }` -> `signInWithIdToken`. The session arrives through `onAuthStateChange`; no redirect needed.
5. **React gotchas**: keep callbacks in a ref so inline props don't re-run the init effect; don't call setState synchronously in the effect (lint rule `react-hooks/set-state-in-effect`).
6. **Fallback**: if no client ID is configured, keep the old `signInWithOAuth` redirect.
7. Add a one-line trust note in the dialog ("We only read your email, name and profile photo").

## Deploy checklist - do not forget
- [ ] **Google Cloud Console -> Credentials -> the OAuth client -> Authorized JavaScript origins**: add the production origin(s) (and `www` variant if used) and `http://localhost:5173` for dev. Missing this gives "origin not allowed" and a broken button. The old redirect flow did not need this.
- [ ] Supabase -> Auth -> Providers -> Google enabled with the **same client ID** (nonce checks stay on; do not enable "Skip nonce checks").
- [ ] Hosting build env has the client ID (e.g. Cloudflare Pages `G_CLIENT_ID` / `VITE_GOOGLE_CLIENT_ID`), since it is baked in at build time.
- [ ] Test sign-in on localhost and on production after deploying.

## Reference implementation
`x-creator` repo: `src/lib/googleIdentity.ts`, `src/components/GoogleSignInDialog.tsx`, wiring in `src/App.tsx` and `vite.config.ts`.
