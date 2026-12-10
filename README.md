# CarCare - Vehicle Maintenance Tracking Application

CarCare helps personal drivers and small rental businesses keep track of their vehicles. Users can record mileage, plan maintenance, save service records and receipts, review expenses, and compare shops and service estimates.

## 🚀 Live Deployment

**Public URL:** https://preview-upjf--carcare-frontend.amplify.app

The application is deployed on AWS Amplify and connects to a live Supabase backend.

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

- **Frontend**: React with Vite, deployed on AWS Amplify
- **Backend**: Node.js with Express (configured for AWS Lambda via Serverless Framework)
- **Database**: Supabase (PostgreSQL)
- **API Documentation**: OpenAPI 3.0
- **Authentication**: Configured for Supabase Auth (implementation pending)

## Level 3 Updates

### Navigation Changes
- Combined Maintenance & Service into single navigation section
- Removed Home page (opens directly to Vehicles)
- Simplified navigation: Vehicles, Mileage, Maintenance & Service, Shops, Expenses

### Vehicle Form Changes
- Made year, make, model, and current odometer mileage required fields
- VIN remains optional
- Daily-mile estimate moved to vehicle details
- Current mileage saves as initial MileageEntry

### UI Improvements
- Simplified vehicle cards to show year/make/model/current mileage/plate
- Enhanced mobile-friendly navigation
- Improved readability with larger controls and clearer labels

## Known Issues & Incomplete Features

### Authentication
- Sign-in/sign-up UI not yet implemented
- Role-based views (owner vs employee) not yet implemented
- Session management not yet implemented
- Current users can access all features without authentication

### Backend Deployment
- AWS Lambda deployment blocked by AWS organization service control policies
- API currently runs locally; frontend uses mock data mode
- Need AWS admin to resolve CloudFormation permissions or use personal AWS account

### Additional Level 3 Features
- "Add miles driven" mode for mileage entry not yet implemented
- Vehicle archiving through menu not yet implemented
- Employee-restricted views not yet implemented
- Receipt attachment/upload not yet implemented
- Maintenance status color coding not yet implemented
- Vehicle selection persistence across pages not yet implemented

## Local Development Setup

### 1. Supabase Setup

- Database schema already deployed to Supabase project
- Seed data already inserted
- Instructor added as Admin

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### 3. API Setup (Local)

```bash
cd api
npm install
npm start
```

The API runs on http://localhost:3000

### 4. Configure API Integration

Edit `frontend/src/config.js`:
- Set `USE_API = true` to use live API
- Set `USE_API = false` to use mock data (current default)

### 5. Run Smoke Tests

```bash
cd tests
smoke.bat
```

## Features

- Vehicle management (add, edit with required fields)
- Mileage tracking with odometer readings
- Maintenance reminders and rules
- Service records
- Shop comparison and price estimates
- Expense tracking and reporting

## Database Schema

Complete schema in `db/01_schema.sql` with 15 tables:
- User, Garage, GarageMembership
- Vehicle, MileageEntry
- ServiceType, MaintenanceRule, Reminder
- ServiceRecord, ServiceItem, Receipt
- Shop, ShopService, ServiceEstimate
- NotificationSubscription
