# Meadow — Personal Life OS

> *Grow a better version of yourself, one day at a time.*

**Live Demo:** https://daksh-saini.github.io/Habit-Tracker/

A calm, botanical-inspired Personal Life OS built with React, TypeScript, Vite, Tailwind CSS, Framer Motion, Recharts, and Zustand. All data is stored locally in the browser (`localStorage`), with JSON export/import and a first-launch welcome flow.

## Features

- **Personal Dashboard** — Living time-of-day meadow banner with habit-linked blooming flowers, streak and XP pills, and customizable widgets
- **Habit Tracker** — Pastel habit cards with animated watercolor progress fills, streaks, quick increments, edit/delete, and a 70-day history view
- **Hydration Tracker** — Interactive water glass with pouring pitcher animation, customizable daily goal and glass size, synced with habits
- **Daily Planner** — Top 3 priorities, prioritized task list, deduplicated time-blocked schedule, and daily reflection notes
- **Calendar & Scheduling** — Month, Week, Day, and Plan views with habit completion dots and color-coded event CRUD
- **Goals & Milestones** — Progress rings, milestone checklists, numeric counters, auto-linked habit/book goals, and a visual year board
- **Library** — Walnut bookshelf with currently reading page sliders, finished spines, and a yearly reading goal
- **Personal Growth Garden** — 6 growth stages (`Seed` to `Blooming Garden`) driven by real XP, plus a hydration-reactive pond and flower bed
- **Life Balance** — 3 pillar rings (`Body`, `Mind`, `Life`) and an 8-category radar wheel calculated from real activity
- **Breathing & Mindfulness** — Guided `4-4-6`, Box `4-4-4-4`, and `4-7-8` exercises with optional ambient Web Audio tones (off by default)
- **Insights & Analytics** — 14-day habit completion trend, water consumption chart, category performance, streaks, and 37-week consistency heatmap
- **Settings & Themes** — Light Ivory and Dark Moss botanical themes, atmosphere previews, widget toggles, JSON backup export/import, and reset options

## Local Development

```bash
npm install
npm run dev
```

## Build & Lint

```bash
npm run build
npm run lint
```

## Tech Stack

- **React 19** + **TypeScript** + **Vite**
- **Tailwind CSS v4**
- **Zustand** (local-first persistence under `meadow_life_os_v2`)
- **Framer Motion** (respects `prefers-reduced-motion`)
- **Recharts** & **Lucide React**
- **date-fns**
