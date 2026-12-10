# CarCare

A vehicle maintenance tracker. Owners register vehicles, owners and employees
log odometer readings and completed service, and the app works out what
maintenance is due next from that live history.

- **Live app:** `<PASTE YOUR PERSISTENT AMPLIFY BRANCH URL HERE>`
- **API endpoint:** `<PASTE YOUR LAMBDA FUNCTION URL OR RENDER URL HERE>`

> Two placeholders above must be filled in before submitting. See
> [Deployment](#deployment) — the frontend reads the API URL at build time, so
> the API has to exist first.

---

## Architecture

Three tiers, each deployed independently:

| Tier | Technology | Hosting |
|---|---|---|
| Frontend | React 19 + Vite, React Router | AWS Amplify |
| API | Node + Express | AWS Lambda Function URL (see note below) |
| Database | PostgreSQL | Supabase |

The frontend **never** queries Supabase directly. Every read and write goes
through the API tier, which holds the service-role credential and decides what
the caller may see. That matters for two reasons: the database credential is
never shipped to the browser, and the role rules cannot be bypassed by editing
anything client-side.

```
Browser ──HTTPS──> Express API ──PostgREST──> Supabase (Postgres)
          (public)   (service_role key,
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

There are no passwords — this is the simulated login the spec allows. Pick an
account on `/login`.

| Name | Role | Garage | Vehicles visible |
|---|---|---|---|
| James Gomez | owner | James Personal Garage | 2 (Honda Civic, Toyota RAV4) |
| Michael Chen | owner | Chico Rental Fleet | 2 (Toyota Camry, Ford F-150) |
| David Park | **employee** | Chico Rental Fleet | 2 (the same fleet as Michael) |
| Sarah Johnson | owner | Sarah Family Garage | 0 (shows the empty state) |

### What to test

1. **Open the app without signing in.** Every screen is reachable from the nav
   and shows data. No "Add Vehicle" link appears.
2. **Sign in as James Gomez.** The vehicle list drops to his two personal
   vehicles — the fleet vehicles disappear. "Add Vehicle" appears in the nav.
3. **Sign in as Michael Chen.** Different two vehicles: the rental fleet.
   This is the data filtering changing with identity.
4. **Sign in as David Park.** The *same* two fleet vehicles as Michael, but no
   "Add Vehicle" link, and the archive buttons are gone. Visit `/vehicles/add`
   directly — it refuses and points him to service logging instead. This is
   the role changing the controls on identical data.
5. **As David, log a service** on `/service`. It saves, appears at the top of
   the table attributed to him, and the matching row on `/maintenance` moves to
   "on track" with a new due point.
6. **Sign in as Sarah Johnson** for the empty state.

## Local development

Prerequisites: Node 20+, a Supabase project.

```bash
git clone https://github.com/jacalvin-glitch/CarCare-Prototype-1.git
cd CarCare-Prototype-1
```

### 1. Database

In the Supabase SQL editor, run in order:

1. `db/01_schema.sql` — tables, keys, constraints, indexes
2. `db/02_seed.sql` — the demo users, garages, vehicles and history above
3. `db/03_rls.sql` — enables row-level security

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

### Frontend — AWS Amplify

Amplify builds from `main` on push (`frontend/amplify.jsonc`: `npm ci`,
`npm run build`, output `dist`).

1. Set `VITE_API_URL` to the deployed API URL under
   **App settings → Environment variables**
2. Redeploy — the value is baked in at build time, so a redeploy is required
3. Add a rewrite under **App settings → Rewrites and redirects**, or deep links
   break on refresh:

   | Source | Target | Type |
   |---|---|---|
   | `/<*>` | `/index.html` | 200 (Rewrite) |

   Without it, loading `/vehicles` directly returns Amplify's 404 instead of the
   app, because client-side routing means no such file exists on disk.

### API — Lambda, without CloudFormation

**This AWS account's organization denies CloudFormation**, which Serverless
Framework depends on, so `serverless deploy` cannot work here. `deploy/` works
around it by calling the Lambda API directly:

```bash
./deploy/check-aws.sh          # macOS, Linux, Git Bash
```
```
powershell -ExecutionPolicy Bypass -File deploy\check-aws.ps1    REM Windows cmd / PowerShell
```

If CloudFormation is denied but Lambda is allowed, deploy with:

```bash
export SUPABASE_URL=https://your-project.supabase.co
export SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
./deploy/deploy-lambda.sh ./api
```

On Windows, from cmd or PowerShell (it prompts for the two Supabase values):

```
powershell -ExecutionPolicy Bypass -File deploy\deploy-lambda.ps1
```

It bundles the Express app behind a Lambda handler, creates or updates the
function, attaches a public Function URL, and prints it. Put that URL (plus
`/api`) into Amplify as `VITE_API_URL` and redeploy the frontend.

If Lambda is denied too, `deploy/render.yaml` deploys the same Express app to
Render's free tier as a Blueprint.

`api/serverless.yml` is kept for `serverless-offline` local use and in case the
org policy is ever lifted. It reads its secrets from the environment.

## Known issues and incomplete areas

- **The API is not yet deployed.** The CloudFormation denial blocked the
  original Serverless route. `deploy/deploy-lambda.sh` is written and
  syntax-checked but has not been run against the account, so the Function URL
  above is still a placeholder. Until the API is deployed and `VITE_API_URL`
  is set in Amplify, the deployed frontend shows a warning banner and empty
  data pages.
- **The login is simulated, not authenticated.** Choosing a demo user sends
  that user's id to the API; there is no password and no token. Authorization
  is enforced server-side from real memberships, so a user cannot see another
  garage's data, but anyone who knows a user id can act as that user. Real
  Supabase Auth was not implemented.
- **The previously committed Supabase service-role key must be treated as
  compromised.** It was committed in plaintext in `api/serverless.yml` and in
  `api/.serverless/meta.json` while this repository was public. Both are
  removed from the working tree, but **the key is still in git history** —
  rotating it in the Supabase dashboard is the only real fix.
- **No end-to-end test against Supabase has been run.** The schema and seed
  were verified against a local PostgreSQL 16 instance, the API's routing and
  authorization gates were verified by booting it locally, and the frontend
  builds and lints clean — but the API's queries have not been exercised
  against a live Supabase project. Run `tests/smoke.sh` after deploying; it
  is designed to catch exactly what is unverified.
- **Reminders and receipts are schema-only.** The `Reminder`,
  `NotificationSubscription` and `Receipt` tables exist and are seeded, but no
  UI or delivery mechanism reads them.
- **No pagination.** List endpoints cap at 200 rows. Fine for the demo data,
  not for real volume.
- **Maintenance projection is approximate.** The "days at current use"
  estimate uses the vehicle's `estimated_daily_miles` rather than observed
  usage between readings.
- **`oxlint` reports 10 warnings**, all the `set-state-in-effect` rule on
  standard data-fetching effects. No errors.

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
