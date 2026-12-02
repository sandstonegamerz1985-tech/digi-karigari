# Digi Karigari

A responsive, AI-assisted marketplace for Indian artisans. This is a **college demonstration project**:
payments are simulated, sample data is fictional, and nothing here is production-ready.

- **Frontend:** React + Vite (`frontend/`)
- **Backend:** Python FastAPI (`backend/`)
- **Database:** SQLite (a single file), written with SQLAlchemy so it can move to PostgreSQL later
- **Images:** stored on local disk in `backend/uploads/`

---

## 1. Feature status (honest labels)

| Feature | Status | Notes |
|---|---|---|
| Home, catalog, product pages, artisan profiles | **Implemented** | Responsive artisan-focused catalog |
| Buyer / artisan / admin accounts | **Implemented** | Role-based token auth (buyer, artisan, admin) |
| Seller create / edit / delete listings with photos | **Implemented** | Safe upload checks, craft materials & tags |
| Admin approves / rejects artisans, Verified badge | **Implemented** | Verification workflow with rejection feedback |
| Cart and checkout | **Implemented** | Multi-item cart and order placement |
| Order history, status tracking, manual courier + tracking ID | **Implemented** | Placed -> Packed -> Shipped -> Delivered pipeline |
| Keyword search, category and price filters | **Implemented** | Multi-attribute catalog filtering |
| Loading, empty, validation and error states | **Implemented** | Accessible feedback states across all pages |
| Semantic search | **Implemented** | Meaning-based search by use, style, material, occasion, and intent with transparent local heuristic provider interface |
| Similar-product recommendations | **Implemented** | Multi-factor similarity on category, material, style, and craft with human-readable reasons (e.g. "Similar material") |
| AI photo-quality advisory & category match | **Implemented** | Advisory checks for blur, lighting, dimensions, and category consistency. Disclaimers clearly state admin makes final decision |
| Buyer-artisan messaging and notifications | **Implemented** | Split-pane inbox, message threads linked to products/orders, unread tracking, and real-time event notifications |
| Verified purchase reviews | **Implemented** | 1-5 star ratings, duplicate review prevention per purchase, rating summaries, and admin moderation controls |
| Disputes and refunds | **Implemented** | Dispute filing, counterparty messaging timeline, admin resolution, audit logs, and simulated mock payment refund gateway |
| Seller trust tiers | **Implemented** | 4-tier transparent progression (New Maker -> Verified -> Trusted -> Master) from orders & ratings, with admin override audit trail |
| Full admin dashboard and analytics | **Implemented** | Role-protected analytics (sales, conversion, disputes, review trends, date/category filters), listing review queue, and moderation |
| Test payment & refund gateway | **Demo-only** | Simulated mock payment and refund provider with transaction references and audit trail. No real bank cards or currency |
| Terms / privacy / shipping / refund pages | **Demo-only** | Demonstration policy text |

The same list is available in the running app at **/features**, and from the API at `GET /api/features`.
Planned endpoints (`/api/planned/...`) return **501 Not Implemented** on purpose.

Deliberately **not** included: blockchain, cryptocurrency, real payments, courier APIs, payouts.

---

## 2. Requirements

- Windows 10/11 with **Python 3.10 or newer** (check: `py --version`)
- **Node.js 18 or newer** (check: `node --version`)

---

## 3. Run it (Windows PowerShell)

Open **two** PowerShell windows.

### Window 1: backend

```powershell
cd digi-karigari\backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
python -m app.seed --reset
uvicorn app.main:app --reload --port 8000
```

If PowerShell says scripts are disabled, run this once in that window, then activate again:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

Check it works: open http://127.0.0.1:8000/api/health (should show `{"status":"ok"}`) and
http://127.0.0.1:8000/docs (automatic API documentation).

### Window 2: frontend

```powershell
cd digi-karigari\frontend
npm install
npm run dev
```

Open **http://localhost:5173**. On your first visit a popup asks you to choose **English or हिन्दी**.

---

## 4. Demo accounts

Password for every account: `demo1234` (the Login page has quick-fill buttons).

| Role | Email |
|---|---|
| Admin | admin@digikarigari-demo.com |
| Buyer | buyer@digikarigari-demo.com |
| Artisan (approved, Verified) | meera@, ramesh@, fatima@ `digikarigari-demo.com` |
| Artisan (**pending**) | sanjay@digikarigari-demo.com |

All artisans and products are **fictional**. Demo listings use manually selected representative craft photos from Wikimedia Commons (with the Kutchi cushion cover photo bundled locally); these are not photos of the fictional sellers' exact items. See `backend/uploads/seed/IMAGE_ATTRIBUTION.md` for image credits and licenses.

### Suggested demo script (5 minutes)

1. Browse the shop as a visitor: search, filter by category and price, open a product, switch language.
2. Log in as **sanjay@** (pending): the seller dashboard says "waiting for approval" and cannot add listings.
3. Log in as **admin@**: approve Sanjay. His carved elephant now appears in the shop with a Verified badge.
4. Log in as **meera@**: *New listing* > choose a photo > type notes such as "terracotta planter, hand painted" >
   **Get AI suggestions** > review > **Use these suggestions** > edit the text > tick the confirmation box > Publish.
5. Log in as **buyer@**: add items to the cart > Checkout > try *failed* payment, then *successful* payment.
6. Log back in as **meera@**: *Orders to ship* > mark as Shipped with courier name and tracking ID.
7. As **buyer@**: *My orders* shows the tracking details.

---

## 5. The AI listing assistant

Flow: artisan uploads a photo and types notes > `POST /api/ai/listing-assist` > backend returns **suggestions only**
(title, description, category, materials, tags, "please check" points) > the artisan sees them, clicks
*Use these suggestions*, edits the normal form, ticks a confirmation box, and only then publishes.
Nothing is published automatically.

- **Demo mode (default):** `AI_PROVIDER=mock`. Uses simple keyword rules on your notes. It **does not analyse the photo**, and the app says so on screen.
- **Live mode with Google Gemini (recommended):** in `backend/.env` set

  ```
  AI_PROVIDER=gemini
  GEMINI_API_KEY=your-key-here
  GEMINI_MODEL=gemini-2.5-flash
  ```

  then restart the backend. Get a key at https://aistudio.google.com. If Google retires that model name, set `GEMINI_MODEL` to a current Gemini vision model.
- **Live mode with Claude (alternative):** `AI_PROVIDER=anthropic`, `ANTHROPIC_API_KEY=...`, `AI_MODEL=claude-sonnet-5-5`.
- In both cases the key stays on the backend; the frontend never sees it.
- **Another provider later:** write one function in `backend/app/ai_service.py` that takes `(image_bytes, media_type, notes, filename)` and returns the same dictionary, then add it to `LIVE_PROVIDERS`. The frontend does not change.
- AI output can be wrong. The artisan is responsible for the final text, which is why the review step exists.

---

## 6. What each file does

### Backend (`backend/app/`)

| File | Beginner-friendly explanation |
|---|---|
| `main.py` | Starts the web server, turns on CORS, serves uploaded images, and plugs in all the routers |
| `config.py` | Reads settings (secret key, database URL, AI key) from `.env` |
| `constants.py` | Lists shared by everything, e.g. allowed categories and order steps |
| `database.py` | Connects to the database; gives each request its own session |
| `models.py` | The database tables: users, artisan profiles, products, images, orders, order items |
| `security.py` | Hashes passwords and creates / checks login tokens |
| `deps.py` | "Who is calling?" and "are they allowed?" checks reused by routes |
| `uploads.py` | Safe image saving: checks real file type, size limit, random file names |
| `serializers.py` | Turns database objects into the JSON the frontend receives (one place = fewer mismatches) |
| `ai_service.py` | The AI assistant: mock mode and live mode behind one function |
| `seed.py` | Creates tables and sample data |
| `routers/auth.py` | Register, login, "who am I" |
| `routers/products.py` | Catalog, product detail, create / edit / delete listings and photos |
| `routers/artisans.py` | Public artisan list and profiles (approved only) |
| `routers/ai.py` | AI status and the listing-assist endpoint |
| `routers/orders.py` | Place orders, list orders, artisan updates status + courier + tracking |
| `routers/admin.py` | Approve / reject artisans, basic stats |
| `routers/planned.py` | Feature status list and the "not implemented" stubs |

### Frontend (`frontend/src/`)

| File | Explanation |
|---|---|
| `main.jsx`, `App.jsx` | Starts React and defines which page shows at which URL |
| `api.js` | The only file that talks to the backend; every endpoint is a function here |
| `i18n.jsx` | English and Hindi labels, `t("key")` function, remembers the choice |
| `hooks.js`, `utils.js` | A small data-loading helper and formatting helpers |
| `context/AuthContext.jsx` | Remembers who is logged in |
| `context/CartContext.jsx` | Remembers the cart (in the browser) |
| `components/` | Reusable pieces: navbar, product card, loading / empty / error boxes, tags, route guard, language popup |
| `pages/` | One file per screen (home, shop, product, artisans, login, cart, checkout, orders, seller dashboard, listing form, admin, features, policies) |
| `styles.css` | All styling; responsive for phones and desktops |

---

## 7. API endpoint summary

All paths start with `/api`. "Auth" = needs `Authorization: Bearer <token>`.

| Method + path | Who | Purpose |
|---|---|---|
| `POST /auth/register` | public | Create buyer or artisan (artisans start as *pending*) |
| `POST /auth/login` | public | Returns `access_token` and `user` |
| `GET /auth/me` | any logged in | Current user |
| `GET /products` | public | Query: `q, category, min_price, max_price, artisan_id, sort, limit, offset` |
| `GET /products/categories` | public | Category list |
| `GET /products/mine` | artisan | Own listings |
| `GET /products/{id}` | public* | Detail (*owner/admin can see unapproved) |
| `GET /products/{id}/similar` | public | Demo-only same-category list |
| `POST /products` | approved artisan | Multipart: `title, description, category, price, stock, shipping_fee, ai_assisted, images[]` |
| `PUT /products/{id}` | owner | Same fields; `images[]` adds new photos |
| `DELETE /products/{id}/images/{image_id}` | owner | Remove one photo (keeps at least 1) |
| `DELETE /products/{id}` | owner or admin | Delete listing |
| `GET /artisans`, `GET /artisans/{id}` | public | Verified artisans only |
| `GET /ai/status` | public | `demo` or `live` mode |
| `POST /ai/listing-assist` | approved artisan | Multipart: `image`, `notes`. Returns suggestions only |
| `POST /orders` | buyer | `items[{product_id, quantity}]`, address fields, `simulate_payment` = `success` or `fail` |
| `GET /orders`, `GET /orders/{id}` | logged in | Buyer: own. Artisan: orders with their items. Admin: all |
| `PATCH /orders/items/{item_id}` | owning artisan | `status` (`packed/shipped/delivered`), `courier_name`, `tracking_id` |
| `GET /admin/stats` | admin | Basic counts |
| `GET /admin/artisans?status=pending` | admin | `pending / approved / rejected / all` |
| `POST /admin/artisans/{user_id}/approve` | admin | Gives Verified badge |
| `POST /admin/artisans/{user_id}/reject` | admin | Body: `reason` |
| `GET /features` | public | Status of every feature |
| `GET /planned/*` | public | Always `501` (not built yet) |

Errors always look like `{"detail": "readable message"}` (or a list for form validation problems);
the frontend turns both into friendly text.

---

## 8. Safety notes and known limits

- Prices and stock are re-checked **on the server** at checkout. The browser cart is only an estimate.
- Ownership is enforced on the server: an artisan cannot edit another artisan's listing or order items.
- Uploads: JPG/PNG/WEBP only, checked by file signature, max 5 MB, random names.
- Passwords are salted PBKDF2 hashes. The token secret comes from `.env`.
- Not included (needed before real use): rate limiting, email verification, password reset, HTTPS, database migrations (Alembic), automated tests, image virus scanning, real legal policies.
- Shipping is charged **once per product line**, not per unit. Prices are whole rupees.

### PostgreSQL

The PostgreSQL driver is already in `requirements.txt` and Render uses it automatically. To try it on your own computer,
create a database and change one line in `.env`:
`DATABASE_URL=postgresql://user:password@localhost:5432/digi_karigari`. Then run `python -m app.seed --reset`.
For real projects add Alembic migrations instead of `create_all`.

---

## 9. Deploying: frontend on Vercel, backend on Render

Do the **backend first**, because the frontend needs its address.

### Before you start
1. Put the whole `digi-karigari` folder in a GitHub repository (the `.gitignore` already keeps secrets and databases out).
   Check that `backend/.env` is **not** committed.
2. Make free accounts on https://render.com and https://vercel.com and connect both to your GitHub.

### Step 1: backend on Render
1. Render dashboard > **New** > **Blueprint** > choose your repository. Render reads `render.yaml` and creates
   the web service `digi-karigari-api` **and** a free Postgres database `digi-karigari-db`.
2. Wait for the first deploy to finish (a few minutes). Open `https://<your-service>.onrender.com/api/health`;
   it should show `{"status":"ok"}`. Your backend address is that `https://<your-service>.onrender.com`.
3. Startup adds any missing fictional handmade sample products across all nine craft categories (29 sample listings), including Nisha Rabari's Kutchi mirror-work cushion cover, when running in production, when `AUTO_SEED=true`, or when the database has no products. Seeding preserves existing users, orders, and products; on a database that already has users, newly created sample artisan accounts receive random passwords, and no demo admin or buyer account is added. Placeholder product images are labeled as samples.
   On a brand-new database, the usual demo accounts use password `demo1234`.

### Step 2: frontend on Vercel
1. Vercel > **Add New** > **Project** > import the same repository.
2. Set **Root Directory** to `frontend`. (Framework preset: Vite. Build command `npm run build`, output `dist`; these are detected automatically.)
3. Under **Environment Variables** add:
   `VITE_API_URL` = `https://<your-service>.onrender.com` (no `/api`, no trailing slash).
4. Deploy. You get an address like `https://digi-karigari.vercel.app`.

> The frontend already defaults to `https://digi-karigari.onrender.com` in deployed builds (`frontend/src/api.js`).
> If your Render service has a different address, change `DEPLOYED_BACKEND` there or set `VITE_API_URL` on Vercel.

### Step 3: tell the backend which website may call it (CORS)
In the Render dashboard > your service > **Environment**, set
`CORS_ORIGINS` = `https://digi-karigari.vercel.app` (your real Vercel address, no trailing slash; several can be comma-separated).
Optional: also set `CORS_ORIGIN_REGEX` = `https://.*\.vercel\.app` so Vercel preview deployments work too.
Render restarts the service automatically. Reload the Vercel site and it should show products.

> `vercel.json` makes page links such as `/shop` and `/product/3` work after a refresh (single-page-app routing).
> If you change `VITE_API_URL` later, **redeploy** the frontend: Vite bakes the value in at build time.

### Free-plan limits you should know before the demo
| Limit | What you will see | What to do |
|---|---|---|
| Render free web service **sleeps after ~15 min idle** | First load takes up to ~1 minute; the app may show "Cannot reach the server... waking up" | Open the site 2 minutes before presenting |
| Render free **disk is temporary** | Photos uploaded by sellers **disappear** after a restart or redeploy. Sample images are re-created automatically, so the seeded shop still looks fine | For lasting photos use a paid Render plan with a persistent disk (set `UPLOAD_DIR=/var/data/uploads`), or move uploads to cloud storage such as Cloudinary or S3 (future work) |
| Render **free Postgres expires** after about 30 days | The database is deleted unless you upgrade or recreate it | Recreate it before a later demo, or upgrade |
| Data is in Postgres, not SQLite | Local SQLite data is **not** copied to Render | The seed script creates fresh sample data there |

### Optional: turn on the real AI on Render
Render dashboard > your service > Environment, add these as **service** variables (not only in an Environment Group, unless the group is linked to the service):
`AI_PROVIDER` = `gemini` and `GEMINI_API_KEY` = your key (optionally `GEMINI_MODEL`), then save. The key lives
only in Render, never in GitHub or in the frontend. Live AI calls may be billed or rate-limited on your own Google account.
Check it worked: open the Add listing form as an approved artisan; the AI box should say "AI is connected (Google Gemini)" instead of "DEMO MODE".

### Email verification at sign-up (Supabase)
New accounts verify their email with a 6-digit code sent through Supabase. The browser gets a short-lived
proof from Supabase and the backend **re-checks it** before creating the account, so the check cannot be
skipped by calling the API directly. Supabase is used for this one step only; login stays email + password.
The Supabase URL and *publishable* key are public by design; never put a `service_role`/secret key in this repo.

Things to set in the **Supabase dashboard** (these cannot be fixed from code):
1. **Custom SMTP** (Authentication > Emails > SMTP Settings). Supabase's built-in email sender is for testing only:
   it delivers just to addresses on your own Supabase team and has a very low hourly limit. Without custom SMTP,
   real users will never receive a code. Brevo, Resend, or AWS SES all work.
2. **Email templates** (Authentication > Emails > Templates). Both the **Magic Link** and **Confirm signup** templates
   must show the code as plain text with `{{ .Token }}` (not inside a link). Otherwise people receive a link, not a code.
3. Optional: Authentication > Providers > Email lets you change the code length/expiry. The sign-up form expects 6 digits.

Local testing without Supabase: set `REQUIRE_EMAIL_VERIFICATION=false` in `backend/.env`.

### Quick deployment checklist
- [ ] `https://<render>/api/health` shows ok
- [ ] `https://<render>/docs` opens (API docs)
- [ ] Vercel has `VITE_API_URL` set, and the site was redeployed after setting it
- [ ] Render `CORS_ORIGINS` contains the exact Vercel address (`https://`, no trailing slash)
- [ ] You can log in as `buyer@digikarigari-demo.com` / `demo1234`
- [ ] Supabase has custom SMTP enabled and the email templates contain `{{ .Token }}` (otherwise sign-up codes never arrive)

---

## 10. Troubleshooting

| Problem | Fix |
|---|---|
| Page says "Cannot reach the server" | Backend is not running. Start it (Window 1) and check http://127.0.0.1:8000/api/health |
| `Activate.ps1 cannot be loaded` | `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass`, then activate again |
| `py` is not recognised | Reinstall Python from python.org and tick "Add to PATH", or use `python` instead of `py` |
| `ModuleNotFoundError: No module named 'app'` | Run commands from inside the `backend` folder |
| `Address already in use` (port 8000 or 5173) | Close the old window, or run the backend with `--port 8001` and update the two proxy lines in `frontend/vite.config.js` |
| Deployed site shows products but login/shop fails with a CORS error in the browser console | Render `CORS_ORIGINS` does not exactly match your Vercel address. Fix it in the Render dashboard |
| Browser console: `blocked by CORS policy: No 'Access-Control-Allow-Origin' header` (even though the request shows 200) | Render does not allow your Vercel address. On the **service** (not only an Environment Group) set `CORS_ORIGINS` (note the final **S**) to your exact Vercel address, then wait for the redeploy. Check the Render log line `CORS allowed origins: ...` to see what the server really loaded. In production the backend also allows any `*.vercel.app` address by default |
| Deployed site on Vercel shows a blank cream screen, or says "Could not find the backend" | `VITE_API_URL` is missing on Vercel, or you did not **redeploy** after adding it (Vite bakes it in at build time). Set it to your Render address (no `/api`, no trailing slash), then Deployments > Redeploy |
| Deployed site says "Cannot reach the server" | Render free plan is probably waking up; wait a minute. Also check `VITE_API_URL` on Vercel and that you redeployed after setting it |
| Images missing on the deployed site | Photos uploaded by sellers vanish on Render's free plan after a restart (see section 9). Check `VITE_API_URL` too, since images load from the backend address |
| Refreshing a page on Vercel gives 404 | `frontend/vercel.json` is missing or Root Directory is not `frontend` |
| Render log: `Attribute "app" not found in module "app"` | The Start Command is wrong. It must be exactly `uvicorn app.main:app --host 0.0.0.0 --port $PORT` with Root Directory `backend` (the Blueprint sets this for you) |
| Render build fails on `psycopg` | Make sure `PYTHON_VERSION` is set (render.yaml sets it) and `requirements.txt` includes `psycopg[binary]` |
| Login says incorrect email or password | Run `python -m app.seed --reset`; demo password is `demo1234` |
| Images do not show | Make sure the backend is running; seed images are created by the seed script |
| Language popup does not appear again | It is remembered. Clear site data for localhost, or use the language button in the menu |
| AI says "DEMO MODE" | Expected until `AI_PROVIDER=gemini` and `GEMINI_API_KEY` are set (in `backend/.env` locally, or as service variables on Render). Restart after editing. The key variable must be named exactly `GEMINI_API_KEY` |
| AI error 502 | Check the key and model name; you can always fill the form by hand |
| `npm install` fails | Check internet, Node 18+, and try deleting `node_modules` and running again |
| Want a clean start | Stop the backend, delete `backend/digi_karigari.db`, run `python -m app.seed --reset` |
| Sign-up: the verification code never arrives | Supabase's built-in email only sends to your own team's addresses. Enable **custom SMTP** in the Supabase dashboard (see section 9). Also check spam |
| Sign-up: the email contains a link, not a 6-digit code | In Supabase > Authentication > Emails > Templates, put `{{ .Token }}` as plain text in both the **Magic Link** and **Confirm signup** templates |
| Sign-up: "Too many codes were requested" | Supabase allows one code per address per minute and caps emails per hour. Wait a bit, or raise the limit after enabling custom SMTP |
| Sign-up: "Your email verification has expired or does not match" | Verification is only valid for a short while and only for the exact email typed. Verify the email again, then create the account |
| Sign-up: "The email verification service is unreachable" (503) | The backend could not reach Supabase. Check `SUPABASE_URL` on Render and Supabase's status page, then retry |

