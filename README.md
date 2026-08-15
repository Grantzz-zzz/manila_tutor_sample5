# ManilaFrenchTutor.com — Frontend Prototype

Frontend-only React + Tailwind prototype for a client presentation. No backend,
no real payments — booking and contact forms end in a mocked success state.

## Run it locally

```bash
npm install
npm run dev
```

Then open the local URL Vite prints (usually http://localhost:5173).

## Build for static hosting

```bash
npm run build
npm run preview
```

`npm run build` outputs a static `dist/` folder you can drag onto Netlify,
Vercel, or any static host — this is a client-side-only app, no server needed.

## Project structure

```
index.html          entry HTML
src/main.jsx         React entry point
src/App.jsx           entire app: all pages, routing (client-state based), components
src/index.css        Tailwind directives
tailwind.config.js
postcss.config.js
vite.config.js
```

## Notes

- All pages live in `App.jsx` and are switched via local state (no react-router) —
  intentional for a fast prototype; swap in a real router before production.
- Images are placeholder photography from Picsum (seeded, so they stay stable across
  reloads) — swap for real photography before client sign-off.
- Copy, pricing, and testimonials are placeholder content for the pitch.
