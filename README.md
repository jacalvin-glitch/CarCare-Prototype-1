# CarCare

A vehicle maintenance tracker. Owners register vehicles, owners and employees
log odometer readings and completed service, and the app works out what
maintenance is due next from that live history.

- **Live app:** https://preview-upjf--carcare-frontend.amplify.app
- **API:** https://carcare-prototype-1.onrender.com — lists every endpoint
  ([health check](https://carcare-prototype-1.onrender.com/api/health))

> Both tiers are deployed and serving live Supabase data. The app is viewable
> without signing in. If a page sits on "Loading...", the API is waking from
> its free-tier sleep — see [Known issues](#known-issues-and-incomplete-areas).

---

## Architecture

Three tiers, each deployed independently:

| Tier | Technology | Hosting |
|---|---|---|
| Frontend | React 19 + Vite, React Router | AWS Amplify |
| API | Node + Express | Render (free tier) — see [Deployment](#deployment) for why not Lambda |
| Database | PostgreSQL | Supabase |

The frontend **never** queries Supabase directly. Every read and write goes
through the API tier, which holds the service-role credential and decides what
the caller may see. That matters for two reasons: the database credential is
never shipped to the browser, and the role rules cannot be bypassed by editing
anything client-side.

```
Browser ──HTTPS──> Express API ──PostgREST──> Supabase (Postgres)
 (Amplify)          (Render)                   (service_role key,
                                                role scoping)
```

## Functionality

### Vehicles
- Register a vehicle — year, make, model and current mileage are required
- Browse vehicles, scoped to the garages you belong to
- Vehicle detail page: current odometer, spend to date, maintenance outlook,
  full service history and mileage log
- Archive and restore a vehicle instead of deleting it, so its history survives

### Mileage
- Log an odometer reading against a vehicle
- Readings that go *backwards* are rejected, with the last known reading quoted
- Each entry records whether an owner or an employee made it

### Maintenance and service
- Log completed service, optionally itemised by service type and attributed to a shop
- Logging service with an odometer reading also files a mileage entry, so
  projections stay accurate
- Maintenance projections are computed live from each rule's interval, the last
  service of that type, and the vehicle's newest odometer reading — then
  classified **overdue**, **due soon** or **on track**
- Filter by vehicle and by status

### Shops and expenses
- Shop directory with ratings and the price range each shop quotes per service type
- Expenses derived from recorded service costs, broken down by vehicle and by
  service type (derived rather than stored, so it always agrees with the history)

## Roles

Roles come from the `GarageMembership` table — a user is an **owner** or an
**employee** of a given garage.

| | Anonymous | Employee | Owner |
|---|---|---|---|
| Browse all screens | yes | yes | yes |
| See vehicle data | public demo set | own garages only | own garages only |
| Log mileage | no | yes | yes |
| Log service | no | yes | yes |
| Register a vehicle | no | **no** | yes |
| Archive a vehicle | no | **no** | yes |

Viewing the deployed URL requires no login, as the assignment specifies.
Anonymous visitors see the full demo data set read-only; signing in narrows the
data to that user's garages.

**The role check is server-side.** `api/middleware/identity.js` resolves the
caller's id into their actual memberships on every request, and the route
handlers scope their queries from that. The frontend hides buttons a role
cannot use, but hiding the button is cosmetic — the API refuses the request
regardless (there are smoke tests for exactly this, below).

## Pages backed by live Supabase data

Every page reads live data. The three built out most fully:

| Page | Route | Tables read | Role filtering |
|---|---|---|---|
| Vehicles | `/vehicles` | `Vehicle` ⋈ `Garage` | restricted to caller's `garage_id`s |
| Maintenance & Service | `/maintenance` | `MaintenanceRule` ⋈ `ServiceType` ⋈ `Vehicle`, plus `MileageEntry` and `ServiceRecord` history | restricted to caller's vehicles |
| Service history | `/service` | `ServiceRecord` ⋈ `Vehicle` ⋈ `Shop` ⋈ `User` ⋈ `ServiceItem` ⋈ `ServiceType` | restricted to caller's vehicles |

Also live: `/` (summary counts), `/vehicles/:id`, `/vehicles/add` (INSERT),
`/mileage` (SELECT + INSERT), `/shops`, `/expenses`.

## Demo users

No passwords — this is the simulated login the spec allows. Pick an account on
`/login`.

| Name | Role | Garage | Vehicles visible |
|---|---|---|---|
| James Gomez | owner | James Personal | 1 — James Civic (2014 Honda Civic) |
| Michael Reyes | owner | Chico Rentals | 2 — Rental 01 Corolla, Rental 02 Sienna |
| **Ana Torres** | **employee** | Chico Rentals | 2 — the same fleet Michael sees |
| Sofia Lane | owner | Lane Household | 1 — Sofia Truck |

Anonymous visitors see all 4 vehicles; signing in narrows the list to that
user's garage.

### What to test

1. **Open the app without signing in.** Every screen in the site map is
   reachable from the nav and shows live data. No "Add Vehicle" link.
2. **Sign in as James Gomez.** The list drops from 4 vehicles to 1 — the
   rentals disappear. "Add Vehicle" appears.
3. **Sign in as Michael Reyes.** A different 2 vehicles: the rental fleet.
   Identity changes *which data* you see.
4. **Sign in as Ana Torres.** The *same* 2 fleet vehicles as Michael, but no
   "Add Vehicle" and no archive buttons. Visit `/vehicles/add` directly and it
   refuses, pointing her at service logging instead. Role changes *what you
   can do* with identical data.
5. **As Ana, log a service record** on `/service`. It saves to Supabase,
   appears at the top of the table attributed to her, and the matching row on
   `/maintenance` recalculates its next due point.
6. **Sign in as Sofia Lane** to see a single-vehicle garage.

The server, not the browser, enforces this. Calling the API directly with
another user's id returns only that user's garage:

```bash
curl https://carcare-prototype-1.onrender.com/api/vehicles                 # 4 vehicles
curl "https://carcare-prototype-1.onrender.com/api/vehicles?user_id=11111111-1111-1111-1111-111111111101"   # 1
```

## Local development

Prerequisites: Node 20+, a Supabase project.

```bash
git clone https://github.com/jacalvin-glitch/CarCare-Prototype-1.git
cd CarCare-Prototype-1
```

### 1. Database

In the Supabase SQL editor, run in order:

1. `db/01_schema.sql` — tables, keys, constraints, indexes
2. `db/02_seed.sql` — demo users, garages, vehicles and history
3. `db/03_rls.sql` — enables row-level security
4. `db/04_grants.sql` — grants `service_role` access to the schema

Step 4 is not optional and is easy to miss. If the API returns
`permission denied for table Vehicle` (SQL state `42501`) while the table
plainly exists and has rows, that grant is what is missing. Tables created by
a role outside Supabase's default privileges do not grant `service_role`
access automatically, and nothing complains until something queries them.

> Table names are **double-quoted** in the SQL on purpose. Postgres folds
> unquoted identifiers to lowercase, but Supabase's PostgREST API treats the
> name in `.from('Vehicle')` as case-sensitive, so unquoted DDL produces tables
> the API cannot find. `"User"` additionally *must* be quoted because `user` is
> a reserved word.

`db/03_rls.sql` turns RLS on and adds no permissive policies. That is
deliberate: the API authenticates as `service_role`, which bypasses RLS, while
the public anon key is left able to read nothing.

### 2. API

```bash
cd api
npm install
cp ../.env.example .env     # then fill in SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
npm start                   # http://localhost:3000
```

Check it: `curl http://localhost:3000/api/health`

### 3. Frontend

```bash
cd frontend
npm install
echo "VITE_API_URL=http://localhost:3000/api" > .env
npm run dev                 # http://localhost:5173
```

### Environment variables

| Variable | Tier | Notes |
|---|---|---|
| `SUPABASE_URL` | api | Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | api | **Server-side only.** Bypasses RLS. Never commit it, never expose it to the browser |
| `VITE_API_URL` | frontend | Base URL of the API, including `/api`. Vite inlines this at **build** time, so changing it needs a rebuild |

### Smoke tests

```bash
./tests/smoke.sh                                   # against localhost:3000
BASE_URL=https://your-api-url ./tests/smoke.sh     # against the deployment
```

It checks reachability, that live rows actually come back, that an owner's list
is narrower than the public one, and that an employee is refused on
owner-only writes. `tests/smoke.bat` is the older Windows version and covers
less.

## Deployment

### Frontend — AWS Amplify (Gen 3)

Deployed with the Amplify Gen 3 CLI, from the `frontend` folder:

```
aws amplifygen3 deploy
```

The build runs in the cloud from the `deploy` block in
`frontend/amplify.jsonc` (`npm ci`, `npm run build`, output `dist`), so the
local `dist` folder is not what ships. `deploy` targets the `preview`
environment by default; `--env production` deploys to the production
environment, which has its own URL.

**Region matters here.** The app lives in **us-east-2**. The organization's
service control policy denies Amplify API calls in **us-east-1**, so any
command that targets us-east-1 fails with `AccessDeniedException` even though
the same credentials work fine in us-east-2. The `jacalvin` AWS profile has
us-east-2 configured; the `default` profile written by `serverless login aws`
does not. If a deploy is denied, check the region before anything else.

**Routing uses `HashRouter`, deliberately.** URLs look like `/#/vehicles`.
A `BrowserRouter` SPA needs the host to rewrite unknown paths to
`index.html`, otherwise loading `/vehicles` directly returns the host's 404 —
which it did, before this change. That rewrite is configured in the Amplify
console, and the same SCP blocks the Amplify API, so it could not be set from
the CLI either. Hash routing removes the need for it: the server only ever
serves `index.html`, so no route can 404. If the rewrite ever gets added
(source `/<*>`, target `/index.html`, status 200), switching the import in
`frontend/src/App.jsx` back to `BrowserRouter` is the only change needed.

**The API URL is compiled in.** `frontend/src/config.js` uses `VITE_API_URL`
when it is set, falls back to `localhost` when served from localhost, and
otherwise uses the deployed API URL. The fallback exists because the SCP also
blocks setting Amplify environment variables from the CLI. The URL is public;
the Supabase credentials stay on the API server.

### API — Render

The API runs at **https://carcare-prototype-1.onrender.com** (free tier).

**Why not AWS Lambda, which the brief recommends.** This AWS account's
organization denies both CloudFormation *and* Lambda. That was verified rather
than assumed — `deploy/check-aws.ps1` probes the account and reported:

```
Identity:
  ALLOWED  sts:GetCallerIdentity
           516096642218  arn:aws:sts::516096642218:assumed-role/AccountFullAccessRole/...
CloudFormation (what Serverless Framework needs):
  DENIED   cloudformation:ListStacks
Lambda (what the raw-deploy path needs):
  DENIED   lambda:ListFunctions
```

Serverless Framework drives CloudFormation, so `serverless deploy` cannot work
here; the CloudFormation denial also rules out Amplify's built-in backend
functions, which use it too. With Lambda itself denied, no AWS compute option
was available on this account, so the API tier runs on Render instead. The
requirement — "an API that runs independently of your frontend or your
database" — is met either way; Lambda was a recommendation, not a requirement.
The frontend stays on AWS Amplify as required.

Render settings: root directory `api`, build `npm install`, start `npm start`,
with `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` set as environment
variables. `deploy/render.yaml` captures the same config as a Blueprint.

**If your account does allow Lambda**, `deploy/` deploys there without
CloudFormation:

```bash
./deploy/check-aws.sh                      # macOS, Linux, Git Bash
./deploy/deploy-lambda.sh ./api
```
```
powershell -ExecutionPolicy Bypass -File deploy\check-aws.ps1      REM Windows
powershell -ExecutionPolicy Bypass -File deploy\deploy-lambda.ps1
```

It bundles `api/handler.js` (the Express app wrapped with `serverless-http`),
creates or updates the function, attaches a public Function URL, and prints it
— talking to the Lambda API directly, never CloudFormation.

`api/serverless.yml` is kept for `serverless-offline` local use and in case the
org policy is lifted. It reads secrets from the environment.

## Known issues and incomplete areas

- **URLs contain a `#`.** Routes read `/#/vehicles` rather than `/vehicles`,
  because the SPA rewrite rule cannot be configured on this account (see
  [Deployment](#deployment)). Every route works, including refreshes and
  pasted links; they are just not as tidy.
- **The API sleeps when idle.** Render's free tier spins a service down after
  inactivity, so the first request after a quiet period takes roughly 50
  seconds while it wakes. Pages will sit on "Loading..." until then. Opening
  https://carcare-prototype-1.onrender.com/api/health a minute before a demo
  wakes it.
- **The login is simulated, not authenticated.** Choosing a demo user sends
  that user's id to the API; there is no password and no token. Authorization
  is enforced server-side from real garage memberships, so one user cannot
  read another's garage — but anyone who knows a user id can act as that user.
  Real Supabase Auth was not implemented.
- **The committed Supabase service-role key should be treated as
  compromised.** It was committed in plaintext in `api/serverless.yml` and
  `api/.serverless/meta.json` while this repository was public. Both are
  removed from the working tree, but **the key remains in git history**;
  replacing it in the Supabase dashboard is the only real fix.
- **`db/01_schema.sql` does not match the live database exactly.** The live
  tables were created by hand in the Supabase dashboard before the committed
  script was fixed, so the seeded rows differ from `db/02_seed.sql` (different
  ids, and names such as Michael Reyes and Ana Torres rather than the file's).
  Running the scripts into a fresh project reproduces an equivalent schema and
  a working app, but not row-for-row identical data.
- **Reminders and receipts are schema-only.** The `Reminder`,
  `NotificationSubscription` and `Receipt` tables exist and hold rows, but no
  UI or delivery mechanism reads them.
- **No pagination.** List endpoints cap at 200 rows — fine for demo data.
- **Maintenance projection is approximate.** The "days at current use"
  estimate uses each vehicle's `estimated_daily_miles` rather than observed
  usage between readings.
- **`oxlint` reports 10 warnings**, all the `set-state-in-effect` rule on
  ordinary data-fetching effects. No errors.

## Repository layout

```
api/
  server.js            Express app, route mounting, health check
  handler.js           Lambda entry point
  middleware/
    identity.js        Resolves X-User-Id into a role; owner/member gates
  routes/
    users.js           Demo user list, GET /api/users/me
    vehicles.js        List/detail/create/archive, garage-scoped
    mileage.js         Odometer log, rejects backwards readings
    service.js         Service records and service types
    maintenance.js     Live due/overdue projection
    shops.js           Shop directory
  openapi.yaml         API description
db/
  01_schema.sql        Tables, keys, constraints, indexes
  02_seed.sql          Demo data
  03_rls.sql           Enables row-level security
  04_grants.sql        Grants service_role access (fixes SQLSTATE 42501)
deploy/
  check-aws.sh         Probes which AWS actions the SCP allows
  deploy-lambda.sh     Deploys to Lambda without CloudFormation
  render.yaml          Fallback: deploy the API to Render
frontend/
  src/
    config.js          Reads VITE_API_URL
    api.js             Axios client, attaches X-User-Id
    context/
      AuthContext.jsx  Session state; trusts the server's role, not the client's
    components/
      Navigation.jsx   Site-map nav, role-aware
      ApiBanner.jsx    Warns when the API is unreachable or misconfigured
    pages/             One per screen in the site map
tests/
  smoke.sh             API smoke test incl. role scoping
  smoke.bat            Older Windows version
```
