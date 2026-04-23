# SMTP Relay → Microsoft Graph API

Lightweight SMTP relay that forwards mail to Microsoft 365 via Graph API, with zero server-side credentials. Accepts SMTP connections from any standard client — the client sends Azure credentials via SMTP AUTH on every connection.

```
[3rd party app] ──SMTP+STARTTLS──▶ [relay] ──OAuth2/Graph API──▶ [Microsoft 365]
```

---

## Prerequisites (Azure)

You need an Azure App Registration with permission to send mail.

1. Go to [Azure Portal](https://portal.azure.com) → **App registrations** → **New registration**
2. Give it a name, choose your tenant, and click Register
3. Note the **Application (client) ID** and **Directory (tenant) ID**
4. Go to **Certificates & secrets** → **New client secret** → note the Secret value
5. Go to **API permissions** → **Add a permission** → **Microsoft Graph** → **Application permissions**
   - Add `Mail.Send`
   - Click **Grant admin consent**

> **Recommended:** Restrict which mailboxes this app can send from using an [Application Access Policy](https://learn.microsoft.com/en-us/graph/auth-limit-mailbox-access).

---

## Setup

```bash
git clone <repo>
cd smtp-relay-msgraph
cp .env.example .env
docker compose up -d
```

On first start, a self-signed TLS certificate is generated automatically into `./certs/`.

### Use your own TLS certificate (optional)

Place `server.key` and `server.cert` in `./certs/` before running `docker compose up` — the cert generation step is skipped if both files already exist.

---

## Client Configuration

| Field    | Value                                      |
|----------|--------------------------------------------|
| Host     | IP or hostname of the relay server         |
| Port     | `587`                                      |
| Security | `STARTTLS`                                 |
| Username | `{tenant_id}:{client_id}`                  |
| Password | `{client_secret}`                          |
| From     | Any mailbox within the tenant              |

**Example:**

```
Username: 85a5eb4d-xxxx-xxxx-xxxx-xxxxxxxxxxxx:b7993021-xxxx-xxxx-xxxx-xxxxxxxxxxxx
Password: your-client-secret-value
From:     noreply@yourcompany.com
```

---

## Environment Variables

| Variable        | Default               | Description                                                                 |
|-----------------|-----------------------|-----------------------------------------------------------------------------|
| `HOST_PORT`     | `587`                 | Host port mapped to the container's internal SMTP port (587)                |
| `TLS_KEY_PATH`  | `./certs/server.key`  | Path to TLS private key                                                     |
| `TLS_CERT_PATH` | `./certs/server.cert` | Path to TLS certificate                                                     |
| `NODE_ENV`      | —                     | Set to `production` to disable debug log                                    |

The container always listens internally on port **587**. `HOST_PORT` only controls which port is exposed on the host. If running behind a reverse proxy (e.g. nginx), you can remove the `ports` mapping from `docker-compose.yml` and use `expose` instead — the proxy connects to the container directly over the Docker network.

---

## Testing

```bash
npm install --no-save nodemailer   # one-time

TENANT_ID=<tenant_id> \
CLIENT_ID=<client_id> \
CLIENT_SECRET=<client_secret> \
FROM=sender@yourcompany.com \
TO=recipient@example.com \
node scripts/test-send.js
```

---

## Limitations

- `From` address must be a mailbox within the same tenant as the App Registration
- The app must have admin consent granted for `Mail.Send`
- The self-signed certificate will show a warning in some clients — use a real certificate in production
