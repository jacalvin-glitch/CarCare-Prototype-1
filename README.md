# CarCare - Vehicle Maintenance Tracking Application

CarCare helps personal drivers and small rental businesses keep track of their vehicles. Users can record mileage, plan maintenance, save service records and receipts, review expenses, and compare shops and service estimates.

## Project Structure

```
carcare-app/
├── db/                  # Database migrations and seed scripts
│   ├── 01_schema.sql    # Table definitions
│   ├── 02_seed.sql      # Seed data
│   └── 03_policies.sql  # RLS policies (optional)
├── api/                 # Backend API
│   ├── openapi.yaml     # OpenAPI specification
│   └── README.md        # API documentation
├── frontend/            # React frontend (Vite)
├── tests/               # Smoke tests
│   └── smoke.bat        # cURL smoke test script
├── .env.example         # Environment variables template
└── .gitignore           # Git ignore rules
```

## Setup Instructions

### 1. Supabase Setup

- Create a Supabase project at https://supabase.com
- Add the instructor as an Admin (Owner/Administrator)
- Get the service role key and anon key from project settings
- Copy `.env.example` to `.env` and fill in your Supabase credentials

### 2. Database Setup

Run the migration scripts in the Supabase SQL Editor in order:
1. `db/01_schema.sql` - Creates all tables
2. `db/02_seed.sql` - Inserts seed data
3. `db/03_policies.sql` - (Optional) Sets up RLS policies

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### 4. API Setup

```bash
cd api
npm install
npm start
```

### 5. Run Smoke Tests

```bash
cd tests
smoke.bat
```

## Features

- Vehicle management (add, edit, archive)
- Mileage tracking with corrections
- Maintenance reminders and rules
- Service records with receipt uploads
- Shop comparison and price estimates
- Role-based access (owners and employees)
- Expense tracking and reporting

## Technology Stack

- **Frontend**: React with Vite
- **Backend**: Node.js with Express
- **Database**: Supabase (PostgreSQL)
- **API Documentation**: OpenAPI 3.0
