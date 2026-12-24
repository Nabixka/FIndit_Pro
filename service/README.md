# FindIt service

## Environtment Configuration

Copy .env file
```sh
cp .env.example .env
```

Configuration .env file with your's
```sh
DB_HOST = your_pg_host 
DB_PORT = your_pg_port
DB_PASS = your_pg_pass
DB_USER = your_pg_user

ACCESS_SECRET = # generate secret / openssl rand --base64 64
REFRESH_SECRET = # geenrate secret / openssl rand --base64 64

FRONTEND_URL = http://localhost:5173

# SMTP OTP registration
SMTP_HOST = smtp.example.com
SMTP_PORT = 587
SMTP_SECURE = false
SMTP_USER = your_smtp_username
SMTP_PASS = your_smtp_password
SMTP_FROM = FindIt <no-reply@example.com>
OTP_TTL_MINUTES = 10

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

## Database Init

Run the migration from this directory:

```sh
node db/migrate.js # Migrate the db
node db/drop.js # If want Drop the db
```

## Registration verification

Member registration uses a two-step SMTP OTP flow:

- `POST /auth/register/request-otp` — validates and temporarily stores the
  registration details, then sends a 6-digit code to the email.
- `POST /auth/register/verify` — verifies `{ "email", "code" }`; the account
  is created only after a valid code.

Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`,
`SMTP_FROM`, and optionally `OTP_TTL_MINUTES` in the service environment.

Authentication and OTP endpoints are rate-limited per device ID. The frontend
stores a persistent `X-Device-Id` header value in local storage.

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

## Matching demo data

After creating an active admin, run this from the `service` directory:

```sh
node db/seed-matches.js
```

This idempotently creates eight fictional LOST/FOUND reports across the
`items`, `animal`, and `person` categories, with nearby coordinates and
locally generated sample images. It also creates the demo member accounts
`matching.lost@example.test` and `matching.found@example.test`, which both use
one randomly generated password. The seeder prints that password only when it
creates the accounts; save it from the terminal output. The LOST and FOUND
reports belong to separate demo accounts so the admin can test sending
suggestions to both users. Running it again updates only those demo accounts
and reports, leaves existing demo passwords unchanged, and does not delete
other data. Re-run the migration once after updating the service if you have
not yet created the notification table.

## Admin API

All `/admin/*` endpoints require a valid access token for an active admin:

- `GET /admin/overview` — report and account counts
- `GET /admin/reports` — all reports
- `GET /admin/matches` — local ML-ranked LOST–FOUND suggestions
- `POST /admin/matches/send` — send a match suggestion to both report owners
- `PATCH /admin/reports/:uuid/status` — set `lost` or `found`
- `PUT /admin/reports/:uuid` and `DELETE /admin/reports/:uuid` — manage reports
- `GET /admin/members` — list member accounts
- `PATCH /admin/members/:uuid/status` — set `{ "is_active": true|false }`
- `POST /admin/register` — create another admin

Deactivated member accounts cannot log in or use authenticated endpoints. Their
reports are retained.

Members see matching suggestions in the notification bell in the navigation
bar. Notifications are in-app only; no email or external messaging service is
configured.

### Member notification API

Both endpoints require a valid access token. Each member can only retrieve or
mark as read notifications addressed to their account.

- `GET /notifications` — returns up to 30 matching notifications, newest first.
- `PATCH /notifications/:uuid/read` — marks the member's notification as read.

Example `GET /notifications` response:

```json
{
  "message": "Notifications loaded",
  "data": [
    {
      "uuid": "notification-uuid",
      "is_read": false,
      "created_at": "2026-12-15T06:00:00.000Z",
      "lost": {
        "uuid": "lost-report-uuid",
        "report_title": "Lost report title",
        "reporter_name": "Member name"
      },
      "found": {
        "uuid": "found-report-uuid",
        "report_title": "Found report title",
        "reporter_name": "Member name"
      }
    }
  ]
}
```

The `lost` and `found` objects also include the report description, image,
location, category, status, and report time. A successful read update returns
`{ "message": "Notification marked as read", "data": { "uuid": "...", "is_read": true } }`.
An invalid notification UUID returns `400`; a notification that does not
belong to the signed-in member returns `404`.

## Local report matching

The admin Matching page compares only reports with opposite statuses and the
same category. It combines local image embeddings (CLIP), Indonesian/multilingual
text embeddings (MiniLM), and coordinate distance when coordinates are
available. If coordinates are missing, the model compares the location text.
Scores rank candidates; they are not calibrated probabilities and must be
verified by a person.

The model runs inside the Node.js backend service using `onnxruntime-node`, not
in the browser. The first matching request downloads quantized model files from
Hugging Face to the backend machine's Transformers.js cache. Images and report
text are processed locally and are not sent to an inference API. Embeddings are
cached in memory and will be recomputed after the service restarts. Matching can
take time on the first run; the endpoint returns up to 100 suggestions.
