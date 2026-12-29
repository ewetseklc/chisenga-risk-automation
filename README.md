# Periwynk

Website for **Periwynk LLC**, run by Ewetse Chisenga. Periwynk is an AI implementation partner and learning resource for business owners.

## How the site works

- Source lives in `src/`. `npm run build` writes the static site to the repo root.
- GitHub Pages can still serve the root folder. `CNAME` points at `periwynk.com`.
- Booking URL lives in one place: `src/config.mjs`.
- Public copy currently uses "we". `VOICE` in `src/config.mjs` records that choice. Switching to "I" means updating the copy in `src/pages.mjs` and rebuilding.

## Layout

- `/` homepage
- `/ai-assessment/`, `/examples/`, `/about/`, `/approach/`, `/industries/`
- `/help/document-work/`, `/help/client-communication/`, `/help/data-between-systems/`, `/help/internal-knowledge/`
- Existing workflow URLs stay in place
- `blog/`, `privacy.html`, `terms.html`

## Build

```bash
npm run brand   # recolor favicon, icons, and social image
npm run build
npm run check
```

## Deploy

This prototype is not live. Nothing goes to `main` or GitHub Pages without the owner's approval.
