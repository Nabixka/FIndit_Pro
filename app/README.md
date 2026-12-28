# FindIt Frontend

The frontend is a Vue 3 single-page application built with Vite. It connects to
the FindIt backend for authentication, lost-and-found reports, maps, and
matching notifications.

## Requirements

- Node.js and npm
- The FindIt backend running locally or at the URL configured in `VITE_API_URL`

## Run locally

From the repository root:

```sh
cd app
npm install
cp .env.example .env
npm run dev
```

The development server is available at `http://localhost:5173`. Configure the
backend URL in `.env`:

```text
VITE_API_URL=http://localhost:4000
VITE_IMAGE_DIRECTORY=
```

The backend defaults to port `4000`; keep this value in sync with its
`APP_PORT`. `VITE_IMAGE_DIRECTORY` is optional: set it to the image host or
directory when using Cloudinary or another image provider. Absolute image URLs
are used as-is; relative image paths use `VITE_IMAGE_DIRECTORY` when configured,
or are served from `VITE_API_URL` otherwise. See the [service setup
guide](../service/README.md) to start the backend and database.

## Available commands

- `npm run dev` — start the Vite development server
- `npm run build` — create a production build in `dist/`
- `npm run preview` — preview the production build locally

## Features

- Member registration and login, with role-based navigation for members and
  administrators
- Create, edit, browse, and manage lost-and-found reports
- Select a report location on the map or search for a place or coordinates
- View report locations and distance from the member's current location
- Receive admin matching suggestions in the notification menu and navigate to
  the related report details
- Admin dashboard for reports, members, and locally generated matching
  suggestions

## Source layout

- `src/Page/` — application pages
- `src/components/` — shared UI components, including the map and navigation
- `src/services/` — API and authentication state
- `src/utils/` — shared formatting and API error helpers
