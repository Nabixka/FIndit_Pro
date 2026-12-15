# FindIt service

## Database setup

Run the migration from this directory:

```sh
node db/migrate.js
```

## Initial admin

Set these variables in the service environment before seeding:

```text
ADMIN_USERNAME
ADMIN_EMAIL
ADMIN_PASSWORD
```

Then run:

```sh
node db/seed-admin.js
```

The seed is repeatable for the configured email and does not print the password.
Choose a strong password and keep it outside source control. Admin accounts can
also be added later by an authenticated admin using `POST /admin/register`.

## Admin API

All `/admin/*` endpoints require a valid access token for an active admin:

- `GET /admin/overview` — report and account counts
- `GET /admin/reports` — all reports
- `PATCH /admin/reports/:uuid/status` — set `lost` or `found`
- `PUT /admin/reports/:uuid` and `DELETE /admin/reports/:uuid` — manage reports
- `GET /admin/members` — list member accounts
- `PATCH /admin/members/:uuid/status` — set `{ "is_active": true|false }`
- `POST /admin/register` — create another admin

Deactivated member accounts cannot log in or use authenticated endpoints. Their
reports are retained.
