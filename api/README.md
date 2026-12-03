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

## API Endpoints

### Health Check
- `GET /api/health` - Check if the server is running

### Vehicles
- `GET /api/vehicles` - List all vehicles
- `GET /api/vehicles/:id` - Get vehicle details
- `POST /api/vehicles` - Create a new vehicle

### Mileage
- `GET /api/mileage` - List mileage entries
- `POST /api/mileage` - Create a mileage entry

### Service Records
- `GET /api/service` - List service records
- `POST /api/service` - Create a service record

### Shops
- `GET /api/shops` - List shops
- `GET /api/shops/:id` - Get shop details

## API Documentation

OpenAPI 3.0 specification is available in `openapi.yaml`. You can view it using any OpenAPI/Swagger viewer.

## Example Requests

### Create a Vehicle
```bash
curl -X POST http://localhost:3000/api/vehicles \
  -H "Content-Type: application/json" \
  -d '{
    "garage_id": "your-garage-id",
    "display_label": "My Honda Civic",
    "make": "Honda",
    "model": "Civic",
    "model_year": 2018,
    "usage_type": "personal",
    "estimated_daily_miles": 25.5
  }'
```

### Create a Mileage Entry
```bash
curl -X POST http://localhost:3000/api/mileage \
  -H "Content-Type: application/json" \
  -d '{
    "vehicle_id": "your-vehicle-id",
    "entered_by": "your-user-id",
    "odometer_miles": 45250,
    "observed_at": "2024-12-02T20:00:00.000Z",
    "entry_source": "owner",
    "comment": "Regular update"
  }'
```

### List Vehicles
```bash
curl http://localhost:3000/api/vehicles
```

## Database Schema

The API expects the following database schema to be applied to your Supabase project:

1. Run `db/01_schema.sql` to create all tables
2. Run `db/02_seed.sql` to insert seed data (optional, for testing)

## Development

The API is built with:
- Express.js
- Supabase JavaScript client
- CORS enabled for cross-origin requests

## Testing

Run the smoke test script to verify the API is working:

```bash
cd ../tests
smoke.bat
```

This will test at least 4 endpoints (3 GET + 1 POST).
