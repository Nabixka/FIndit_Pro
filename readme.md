# FindIt Pro

FindIt Pro is a lost-and-found application for creating and finding reports
about lost or found items, people, and animals. Members can manage their
reports, while administrators manage reports and members and review
machine-learning match suggestions.

## Features

- Member and admin accounts with role-based access
- Lost-and-found reports with images, categories, and map coordinates
- Location search and distance-from-current-location support
- Admin dashboard for report and member management
- Local image and text matching for LOST–FOUND reports
- In-app notifications that link members to the matched reports

## Technology

- Frontend: Vue 3, Vite, Tailwind CSS, and Leaflet
- Backend: Node.js and Express
- Database: PostgreSQL
- Matching: Transformers.js models running in the backend

## Requirements

- Node.js and npm
- PostgreSQL
- A PostgreSQL role that can create the `findit` database on first migration

## Run locally

### 1. Configure and start the backend

Create `service/.env` with the database, server, token, and initial admin
settings. For example:

```sh
DB_HOST = your_pg_host 
DB_PORT = your_pg_port
DB_PASS = your_pg_pass
DB_USER = your_pg_user

ACCESS_SECRET = # generate secret / openssl rand --base64 64
REFRESH_SECRET = # geenrate secret / openssl rand --base64 64

FRONTEND_URL = http://localhost:5173

# Checkhealth 
CHECKHEALTH_TYPE = # email | discord
DISCORD_WEBHOOK_URL = # channel webhook url

# This for admin seeder
ADMIN_USERNAME=admin
ADMIN_EMAIL=admin@gmail.com
ADMIN_PASSWORD=password123

# MODEL AI 
TEXT_MODEL = Xenova/paraphrase-multilingual-MiniLM-L12-v2
IMAGE_MODEL = Xenova/clip-vit-base-patch32
```

Keep actual secrets in the local environment file and do not commit them.
Then run these commands from the repository root:

```sh
cd service
npm install
node db/migrate.js
node db/seed-admin.js
node db/seed-matches.js
node server.js
```

The backend listens on port `4000` by default. The migration creates the
`findit` database if it does not exist. See the [service README](service/README.md)
for admin API details, notification endpoints, matching, and demo data.

### 2. Configure and start the frontend

In another terminal, from the repository root:

```sh
cd app
npm install
cp .env.example .env
npm run dev
```

The frontend runs at `http://localhost:5173`. Set `VITE_API_URL` in `app/.env`
to the backend URL if it differs from `http://localhost:4000`. More frontend
details are in the [frontend README](app/README.md).

## Project layout

```text
app/       Vue frontend
service/   Express API, database migrations, and seed scripts
```

For testing the matching workflow, first seed an admin, then follow the
matching demo instructions in the [service README](service/README.md).