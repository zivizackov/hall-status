# Host online for free

Use **Render** (free web hosting) + **Upstash** (free database so data is not lost on restart).

## 1. Put the code on GitHub

```bash
cd "/Users/izackov/myproject/status page"
git init
git add .
git commit -m "Event hall status page"
```

Create a new empty repo at https://github.com/new (e.g. `hall-status`), then:

```bash
git remote add origin https://github.com/YOUR_USERNAME/hall-status.git
git branch -M main
git push -u origin main
```

## 2. Free database (Upstash) — ~2 minutes

1. Sign up at https://upstash.com (free, no credit card).
2. Click **Create database** → name it `hall-status` → region close to you → **Create**.
3. Open the database → **REST API** tab.
4. Copy **UPSTASH_REDIS_REST_URL** and **UPSTASH_REDIS_REST_TOKEN**.

## 3. Deploy on Render — ~3 minutes

1. Sign up at https://render.com (free tier).
2. **New** → **Blueprint** → connect GitHub → select your `hall-status` repo.
3. Render reads `render.yaml` and creates the service.
4. In the service → **Environment** → add:
   - `UPSTASH_REDIS_REST_URL` = (paste from Upstash)
   - `UPSTASH_REDIS_REST_TOKEN` = (paste from Upstash)
5. **Save changes** — Render redeploys.

Your live URLs:

- **Techs submit:** `https://hall-status-xxxx.onrender.com/`
- **Your dashboard:** `https://hall-status-xxxx.onrender.com/dashboard.html`

Share the first link with your team.

## Notes

- Free Render apps **sleep after ~15 min** with no traffic; the first visit may take 30–60 seconds to wake up.
- Without Upstash env vars, data is stored on disk and **can be lost** when Render restarts — always add Upstash for production.
- Upstash free tier is enough for many halls and setup days.
