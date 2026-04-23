# V1 Deployment Guide

## Step 1 — Add GitHub Secrets

Go to: **GitHub repo → Settings → Secrets and variables → Actions → New repository secret**

Add each of the following:

| Secret name | Value |
|-------------|-------|
| `V1_DB_USER` | `postgres` |
| `V1_DB_PASSWORD` | A strong password (e.g. `openssl rand -base64 32`) |
| `V1_JWT_SECRET` | 32+ char secret (e.g. `openssl rand -base64 48`) |
| `V1_CORS_ORIGINS` | `http://doublechief.niftyfissions.com` |
| `V1_APP_BASE_URL` | `http://doublechief.niftyfissions.com` |
| `V1_GEMINI_API_KEY` | Your Google AI Studio key |
| `V1_GOOGLE_CLIENT_ID` | Your Google OAuth client ID |
| `V1_GOOGLE_CLIENT_SECRET` | Your Google OAuth client secret |
| `V1_GOOGLE_REDIRECT_URI` | `http://doublechief.niftyfissions.com/api/v1/calendar/callback` |
| `V1_VEXA_API_URL` | e.g. `http://localhost:18056` (if Vexa is on same server) |
| `V1_VEXA_ADMIN_API_URL` | e.g. `http://localhost:18057` |
| `V1_VEXA_ADMIN_API_TOKEN` | Your Vexa admin token |

> The existing staging secrets (`STAGING_HOST`, `STAGING_USER`, `STAGING_SSH_KEY`, `STAGING_PORT`) are reused as-is.

---

## Step 2 — Update Google OAuth Redirect URI

In **Google Cloud Console → APIs & Services → Credentials → your OAuth client**, add to **Authorized redirect URIs**:

```
http://doublechief.niftyfissions.com/api/v1/calendar/callback
```

---

## Step 3 — Prepare the Server

SSH into the staging server once to set up the directory:

```bash
ssh peter@<STAGING_HOST>

# Create the v1 deployment directory
mkdir -p /home/peter/docker/doublechief/v1

# Verify Docker and Docker Compose are installed
docker --version
docker compose version

# Check what's currently running on port 80
sudo ss -tlnp | grep ':80'
```

If host nginx is running and the deploy script can't use `sudo` non-interactively, stop it manually now:

```bash
sudo systemctl stop nginx
sudo systemctl disable nginx
```

---

## Step 4 — Trigger the First Deployment

Push any change in the `v1/` directory to `develop`:

```bash
git checkout develop
echo "$(date)" > v1/.deploy
git add v1/.deploy
git commit -m "chore: trigger v1 initial deployment"
git push origin develop
```

Or use **GitHub Actions → V1 Deployment → Run workflow** for a manual trigger without a code change.

---

## Step 5 — Monitor the Workflow

Go to **GitHub → Actions → V1 Deployment** and watch the 3 jobs:

1. **Test V1 Backend** — Maven tests pass
2. **Build and Push Docker Images** — `v1-backend` and `v1-web` images pushed to GHCR (~5–10 min on first build)
3. **Deploy to Staging** — SSH deploy + health checks

**Common failure causes:**

| Failure | Fix |
|---------|-----|
| Build fails | Maven/TypeScript compilation error — fix and repush |
| GHCR push fails | Check Actions permissions allow writing packages |
| Port 80 conflict | Host nginx still running — stop it manually (Step 3) |
| SSH deploy fails | Missing `/home/peter/docker/doublechief/v1/` directory — create it (Step 3) |

---

## Step 6 — Verify the Deployment

```bash
ssh peter@<STAGING_HOST>

# Check all 3 v1 containers are running
docker ps | grep doublechief-v1

# Check backend health
curl http://localhost:8081/actuator/health
# Expected: {"status":"UP"}

# Check web is serving
curl -I http://localhost/
# Expected: HTTP/1.1 200 OK

# Tail logs if something looks off
cd /home/peter/docker/doublechief/v1
docker compose -f docker-compose.staging.yml logs backend --tail 50
docker compose -f docker-compose.staging.yml logs web --tail 20
```

**From browser:**

1. `http://doublechief.niftyfissions.com/` → v1 login page (dark theme, purple accent)
2. Register a new account → verify redirect to dashboard
3. Create a meeting → verify it appears in the list
4. `http://doublechief.niftyfissions.com/swagger-ui.html` → API docs accessible

---

## Step 7 — Subsequent Deployments

Any push to `develop` that touches `v1/**` automatically redeploys. The workflow runs backend tests, rebuilds images (with layer caching), and redeploys. Database volumes are preserved between deployments.

---

## Useful Server Commands

```bash
cd /home/peter/docker/doublechief/v1

# View running containers
docker compose -f docker-compose.staging.yml ps

# Tail all logs
docker compose -f docker-compose.staging.yml logs -f

# Restart a specific service
docker compose -f docker-compose.staging.yml restart backend

# Stop everything (data preserved)
docker compose -f docker-compose.staging.yml down

# Wipe and start fresh — DESTRUCTIVE, deletes DB data
docker compose -f docker-compose.staging.yml down -v
```
