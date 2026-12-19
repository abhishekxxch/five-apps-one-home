# Commons — Five apps, one home

A unified studio workspace that brings **Projects, Clients, Finance, Hiring, and Sales** into one product powered by a single small design system.

**Live demo:** https://abhishekxxch.github.io/five-apps-one-home/

## What’s inside

1. **Role-aware navigation**
   - Move between Projects, Clients, Finance, Hiring, and Sales with breadcrumbs, a persistent sidebar, and a `⌘K` quick-switcher.
   - Use the **Role view** toggle in the top bar (or click the profile card at the bottom of the sidebar) to compare:
     - **Full workspace (`All 5 apps`)** — Maya Patel, Founder & Lead Producer
     - **Editor (`2 apps`)** — Rohan Verma, Senior Video Editor — showing only **Projects** and **Clients**, with Finance, Hiring, and Sales cleanly removed from navigation, counts, search, and call briefs.

2. **Design System (`/design-system`)**
   - Dedicated page documenting colour tokens, ownership semantics (`Waiting on us` vs `Waiting on client`), type scale, 4px spacing scale, and **8 core interactive components**:
     - `Button`, `Input`, `TableRow` (with `DataTable`), `StatusTag` (`WaitingTag` & `ModuleTag`), `Card`, `Tabs`, `EmptyState`, and `Alert`.
   - Every screen in the app is composed strictly from these components and tokens.

3. **Home (`#/`)**
   - Today’s attention queue pulled across all visible apps.
   - Unmistakable side-by-side **Waiting on us** vs **Waiting on client** split with live filtering, search, inline actions (`Done`, `Send`, `Nudge`, `Clear`), and upcoming client calls.

4. **Before the client call (`#/clients/harborline`)**
   - Designed for opening 10 minutes before a meeting:
     - Shows the **last thing the client said verbatim above the fold** with sender, channel, timestamp, and inline reply composer.
     - Displays **Waiting on us** vs **Waiting on client** side by side above the fold across every part of the app the current role can see.
     - Pulls connected records from Projects, Finance, Hiring, and Sales, plus a live call checklist and locally persisted account notes.

## Stack

- React 19 + TypeScript (strict)
- Vite 6 + Tailwind CSS v4
- `lucide-react` icons
- Hash routing for reliable static hosting on GitHub Pages
- GitHub Actions automated deployment to GitHub Pages

## Run locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

*Note: All studio, client, invoice, hiring, and deal data in `src/data/studioData.ts` is fictional sample data created for this prototype.*
