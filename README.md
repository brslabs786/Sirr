# Happy Birthday, Kafi Sir 🎂✨

A Midnight Luxury interactive birthday surprise dedicated to Kafi Sir — built with React, Vite, Framer Motion, Lucide React, Web Audio API, and HTML5 Canvas particles.

---

## Features

- **Scene 1 — Cinematic Introduction**: Sequential midnight narrative culminating in **BEGIN THE SURPRISE ✨**.
- **Scene 2 — Grand Birthday Reveal**: Shimmering gold typography for **KAFI SIR**, animated light rays, floating stars, and golden confetti bursts.
- **Scene 3 — A Personal Message**: Glassmorphic letter with line-by-line editorial reveal.
- **Scene 4 — Interactive 3D-Style Birthday Cake**: Layered luxury cake with flickering candles, click-to-blow + optional microphone breath detection, rising Canvas smoke particles, and confetti celebration.
- **Scene 5 — Final Surprise**: Starry night tribute with shooting star and **REPLAY THE MAGIC ✨**.
- **Original Ambient Audio**: Built-in Web Audio API midnight celesta/pad instrumental that starts only on user interaction, with a persistent Mute/Unmute HUD button.
- **Accessibility & Performance**: Respects `prefers-reduced-motion`, zero external backend/API, mobile-responsive layout, and GitHub Pages ready (`base: './'`).

---

## 1. Installation

```bash
npm install
```

## 2. Local Development

Start the Vite dev server:

```bash
npm run dev
```

Build and preview the production bundle locally:

```bash
npm run build
npm run preview
```

## 3. GitHub Pages Deployment

`vite.config.js` is configured with `base: './'` so all compiled assets resolve properly whether hosted at `https://<username>.github.io/<repo-name>/` or a custom domain.

### Option A: Automatic Deployment via GitHub Actions (Recommended)

1. Push this repository to GitHub with `main` as your default branch:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Kafi Sir Birthday Experience"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
2. In your GitHub repository, open **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
3. The included workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) will automatically build and publish the site on every push to `main`.

### Option B: Manual Deployment via `gh-pages`

```bash
npm run deploy
```

Then go to **Settings → Pages** and select the `gh-pages` branch as the source.
