# CarCare API

Backend API for the CarCare vehicle maintenance tracking application.

## Prerequisites

- Node.js (v18 or higher)
- npm
- A Supabase project with the database schema applied

## Environment Variables

Create a `.env` file in the `api` directory with the following variables:

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
API_PORT=3000
```

### Getting Supabase Credentials

1. Go to your Supabase project dashboard
2. Navigate to Settings → API
3. Copy the Project URL and use it as `SUPABASE_URL`
4. Copy the `service_role` key (not the `anon` key) and use it as `SUPABASE_SERVICE_ROLE_KEY`
5. **Important**: Never commit the `.env` file or share your service role key

## Installation

1. Navigate to the api directory:
```bash
cd api
```

2. Install dependencies:
```bash
npm install
```

## Running the Server

Start the API server:

```bash
npm start
```

The server will start on `http://localhost:3000` (or the port specified in `API_PORT`).

## Authentication and roles

There is no password login. The frontend sends the signed-in demo user's id in
an `X-User-Id` header; this API resolves it into that user's **active garage
memberships** and scopes every response from them. Requests without the header
are anonymous and get a read-only public view.

Authorization is decided here, not in the browser:

| Action | Anonymous | Employee | Owner |
|---|---|---|---|
| Any `GET` | yes (public demo set) | own garages only | own garages only |
| `POST /api/mileage`, `POST /api/service` | 401 | yes | yes |
| `POST /api/vehicles`, `PATCH .../archive` | 401 | **403** | yes |

Attribution fields (`entered_by`, `recorded_by`) are taken from the resolved
identity and **ignored if sent in the body**, so a caller cannot log work as
somebody else.

## API Endpoints

### Health
- `GET /api/health` - liveness, whether Supabase is configured, and who the caller is

### Users and session
- `GET /api/users` - demo accounts for the login screen (public)
- `GET /api/users/me` - the caller's identity and role as the server sees it

### Vehicles
- `GET /api/vehicles` - list, scoped to the caller's garages. `?include_archived=true` to include archived
- `GET /api/vehicles/:id` - detail, including the latest odometer reading
- `POST /api/vehicles` - register a vehicle (**owners only**). Requires `garage_id`,
  `display_label`, `make`, `model`, `model_year`, `usage_type`, `current_mileage`
- `PATCH /api/vehicles/:id/archive` - archive, or restore with `{"unarchive": true}` (**owners only**)

### Mileage
- `GET /api/mileage` - readings, scoped to the caller's vehicles. `?vehicle_id=`
- `POST /api/mileage` - record a reading (signed in). Rejects readings lower than the last one

### Service
- `GET /api/service` - records, scoped to the caller's vehicles. `?vehicle_id=`
- `POST /api/service` - log completed service (signed in)
- `GET /api/service/types/all` - service types, for dropdowns

### Maintenance
- `GET /api/maintenance` - live due/overdue projection. `?vehicle_id=` `?status=overdue|due_soon|ok`

### Shops
- `GET /api/shops` - directory. `?locality=` `?sort_by=rating`
- `GET /api/shops/:id` - detail with quoted price ranges

## API Documentation

OpenAPI 3.0 specification is available in `openapi.yaml`. You can view it using any OpenAPI/Swagger viewer.

## Example Requests

Replace `$UID` with a demo user id from `GET /api/users`.

### List vehicles as an owner (scoped)
```bash
curl -H "X-User-Id: $UID" http://localhost:3000/api/vehicles
```

### List vehicles anonymously (public demo set)
```bash
curl http://localhost:3000/api/vehicles
```

### Register a vehicle (owner only)
```bash
curl -X POST http://localhost:3000/api/vehicles \
  -H "Content-Type: application/json" \
  -H "X-User-Id: $UID" \
  -d '{
    "garage_id": "your-garage-id",
    "display_label": "My Honda Civic",
    "make": "Honda",
    "model": "Civic",
    "model_year": 2018,
    "current_mileage": 45250,
    "usage_type": "personal",
    "estimated_daily_miles": 25.5
  }'
```

### Record a mileage reading
```bash
curl -X POST http://localhost:3000/api/mileage \
  -H "Content-Type: application/json" \
  -H "X-User-Id: $UID" \
  -d '{
    "vehicle_id": "your-vehicle-id",
    "odometer_miles": 45250,
    "comment": "Regular update"
  }'
```

`entered_by` and `entry_source` are not accepted here - both are derived from
the `X-User-Id` identity.

### Check what is due
```bash
curl -H "X-User-Id: $UID" "http://localhost:3000/api/maintenance?status=overdue"
```

## Database Schema

The API expects the following database schema to be applied to your Supabase project:

1. Run `db/01_schema.sql` to create all tables
2. Run `db/02_seed.sql` to insert the demo users, garages, vehicles and history
3. Run `db/03_rls.sql` to enable row-level security

Table names are double-quoted in the SQL on purpose - see the note in the
[root README](../README.md#1-database).

## Development

The API is built with:
- Express.js
- Supabase JavaScript client
- CORS enabled for cross-origin requests

## Testing

Run the smoke test script to verify the API is working:

```bash
./../tests/smoke.sh
BASE_URL=https://your-api-url ./../tests/smoke.sh
```

It covers reachability, live reads, that role scoping changes the result,
and that employees are refused on owner-only writes. `tests/smoke.bat` is
the older Windows version and covers less.
