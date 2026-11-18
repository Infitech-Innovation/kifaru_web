# Kifaru Impact Retreat

Kifaru Impact Retreat is a website for exploring Kifaru properties and managing stays. It combines a public retreat website and booking flow with guest and administrator dashboards. The public site is configured for [oceankifaru.ke](http://oceankifaru.ke/).

## What the application does

- Presents the Kifaru story, properties, experiences, gallery, and contact information.
- Lets visitors explore property details, select accommodation, and begin a booking.
- Gives guests access to their profile, bookings, and payments.
- Provides administrators with views for bookings, properties, guests, payments, reviews, promotions, galleries, calendars, and reports.

The frontend uses Next.js App Router, React, TypeScript, and Tailwind CSS. It connects to a separate backend API using Axios; TanStack Query manages server data, and Zustand stores authentication state.

## Getting started

Use Node.js 20.9 or later and npm. Install the dependencies, configure the API, and start the development server:

```bash
npm ci
```

Create `.env.local` in the project root:

```dotenv
NEXT_PUBLIC_API_BASE_URL=https://your-api.example.com
# Optional: overrides the default public site origin for SEO metadata.
NEXT_PUBLIC_SITE_URL=http://oceankifaru.ke
```

Set the API URL to the base URL supplied by the backend, including any required API path prefix. Values prefixed with `NEXT_PUBLIC_` are exposed to the browser; do not put secrets in them. Environment files are ignored by Git.

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). API-backed features require a running, reachable backend and appropriate user accounts.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server. |
| `npm run build` | Create a production build. |
| `npm start` | Start the production server after building. |
| `npm run lint` | Run ESLint. |
| `npx tsc --noEmit` | Check TypeScript types. |

Individual Node tests can be run with `node --test`, for example:

```bash
node --test features/profile/profile.test.mjs
```

The production build uses `next/font` to fetch the Baskervville font from Google, so the build environment needs access to Google Fonts.

## Project structure

- `app/` — routes, layouts, metadata, and public, guest, and admin pages.
- `features/` — feature-specific components and logic.
- `components/` — shared UI, layouts, and dashboard components.
- `services/` and `hooks/` — API calls and data-fetching hooks.
- `store/` — client-side state, including authentication.
- `types/`, `schemas/`, and `data/` — TypeScript types, validation schemas, and local data.
- `lib/` — shared utilities, API configuration, and SEO helpers.
- `public/` — images, video, icons, and other static assets.

## Search engine configuration

Canonical links, social sharing images, and sitemap URLs default to `http://oceankifaru.ke`. Set `NEXT_PUBLIC_SITE_URL` in the deployment environment to override that origin if it changes. `NEXT_PUBLIC_API_BASE_URL` must point to the public API for property-specific metadata and sitemap entries. Property details currently load in the browser, so their main content is not present in the initial HTML.
