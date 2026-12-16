# 🎅 Santa Shuffle

A tiny, front-end-only Secret Santa app for the office. No server, no logins, no database.

## How it works

1. The organizer opens the site, adds the event details (name, budget, date) and everyone's names.
2. **Shuffle & create links** draws names so that everyone gives exactly one gift and nobody gets themselves.
3. The organizer sends each person **their own link** (Copy link / Share / WhatsApp).
4. Each person opens their link, taps the gift 🎁 and sees who they're buying for.

The assignment is packed into each person's link (scrambled so the name isn't readable in the URL),
so the organizer doesn't learn the pairings unless they open someone else's link. Links are also
remembered in the organizer's browser so they can be copied again later.

## Develop

```bash
npm install
npm run dev
```

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds the site and publishes it to
GitHub Pages. One-time setup: in the GitHub repo go to **Settings → Pages → Source → GitHub Actions**.

Tech: React 19, Vite, Tailwind CSS v4.
