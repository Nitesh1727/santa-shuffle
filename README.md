# 🎅 Santa Shuffle

A tiny, front-end-only Secret Santa app for the office. No server, no logins, no database.

## How it works

1. The organizer opens the site, names the event and adds everyone (name + email; a whole list can be pasted at once).
2. **Shuffle & create links** draws names so that everyone gives exactly one gift and nobody gets themselves.
   Every possible gift chain is equally likely (Fisher–Yates shuffle with the browser's crypto RNG).
3. Next to each person, **Send** opens Gmail, Outlook or the Mail app with the email already written — the
   organizer just presses send. Share / copy buttons cover WhatsApp and Slack. Sent people get a ✓.
4. Each person opens their link and scratches a golden ticket to see who they're buying for.

The assignment is packed into each person's link (scrambled so the name isn't readable in the URL), so there
is no server or database, and the organizer doesn't learn the pairings unless they open someone else's link.
Everything the organizer enters is remembered in their browser.

## Develop

```bash
npm install
npm run dev
```

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds the site and publishes it to
GitHub Pages. One-time setup: in the GitHub repo go to **Settings → Pages → Source → GitHub Actions**.

Tech: React 19, Vite, Tailwind CSS v4.
