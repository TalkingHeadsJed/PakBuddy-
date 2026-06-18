# Pak Buddy — Test Credentials

## Backend (/app/backend/.env)
- `MYSQL_URL`: `mysql+aiomysql://pakbuddy:pakbuddy_local_dev@localhost:3306/pakbuddy`
- `ADMIN_TOKEN`: `pakbuddy_admin_token_local_dev_only_change_in_prod`
  - Required to call `GET /api/fleet-inquiry`
  - Send as: `Authorization: Bearer pakbuddy_admin_token_local_dev_only_change_in_prod`
  - With NO token → 401; with WRONG token → 401; correct token → 200 + JSON list of rows.

## MariaDB (local preview container)
- root (no password, socket auth): `mysql -u root`
- app user: `pakbuddy` / `pakbuddy_local_dev`
- db: `pakbuddy`
- Started manually (not via supervisor in preview): `mkdir -p /run/mysqld && chown mysql:mysql /run/mysqld && mysqld --user=mysql --datadir=/var/lib/mysql &`

## Form-submission payload shape (POST /api/fleet-inquiry)
```json
{
  "name": "string (required)",
  "email": "string (required, valid email)",
  "company": "string (optional)",
  "crews": "string (required) — e.g. '3' or '10+' — NOT a number",
  "message": "string (optional)",
  "website": "string — HONEYPOT, must be empty on legitimate requests"
}
```
If `website` is non-empty the API returns 200 (with a fake-looking id) but the row is silently dropped.

## Rate limit
- Default: 5 POSTs / hour per IP (`FLEET_RATE_LIMIT_MAX` × `FLEET_RATE_LIMIT_WINDOW_SECONDS`).
- 6th+ rapid POST → 429.
- When running pytest the rate-limit test is the LAST one — re-running within an hour will 429 earlier tests.
- To reset between runs while developing: restart backend (`sudo supervisorctl restart backend`).

## Preview URL for E2E
- Frontend / API: `https://vacuum-efficiency.preview.emergentagent.com`
- All `/api/*` traffic is auto-routed to backend on 8001.
- Frontend uses relative `/api` (no `REACT_APP_BACKEND_URL` interpolation in code).
