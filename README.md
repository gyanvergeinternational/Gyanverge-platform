# GYANVERGE website: owner notes

This repository is public. Never put passwords, service-account files or private keys in it.

## Files
- `index, batches, live, doubts, profile, dashboard, test, admin, login, about, contact, privacy, 404 .html` are the pages. Old addresses redirect to the new pages.
- `gv.js` holds all site logic and `gv.css` the design. `theme.js` handles light/dark. `sw.js` and `manifest.webmanifest` make the site installable.
- `sdk.js` is the only place that names the Firebase SDK version. `firebase-config.js` is the public Firebase web config (not a secret).
- `appcheck-config.js` holds the optional App Check site key (empty means off).
- `firestore.rules` is NOT part of the website. After any change, copy it into Firebase console, Firestore Database, Rules, then Publish.
- `_config.yml` hides non-website files from GitHub Pages.

## Data in Firestore
`batches/{id}` (+ `lessons`, `tests`, `live`), `enrollments/{uid_batchId}`, `payments/{uid_batchId}`, `results`, `doubts`, `students/{uid}`, `studentIds/{id}`, `settings/payment`, `settings/site`, `admins/{uid}` (created by hand in the console).

## Rules of thumb for future changes
- Every new collection needs a rule. Anything without a rule is denied.
- Show user-provided text with `textContent`, never `innerHTML`.
- Keep styles and scripts in files (the Content-Security-Policy blocks inline ones).
- After changing `gv.js` or `firestore.rules`, test with one student account and the admin account before sharing.
- Keep 2-step verification on the GitHub and Google accounts. Never move the Firebase project to a paid plan by accident.
