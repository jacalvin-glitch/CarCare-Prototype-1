# CarCare Setup Guide

This guide will help you complete the setup of the CarCare application with your Supabase project.

## ✅ Completed

- Database schema created (`db/01_schema.sql`)
- Seed data created (`db/02_seed.sql`)
- Frontend built with React + Vite (9 pages with mock data)
- Backend API built with Node/Express (8 endpoints)
- OpenAPI documentation created (`api/openapi.yaml`)
- Smoke test script created (`tests/smoke.bat`)
- Frontend wired to API (with toggle between mock and live data)

## 📋 Remaining Steps

### Step 1: Set Up Supabase Database

1. Go to your Supabase dashboard: https://supabase.com/dashboard/project/krkrgyfsntdhyeqfduwo
2. Navigate to **SQL Editor** (in the left sidebar)
3. Click **New Query**
4. Copy the contents of `db/01_schema.sql` and paste it into the SQL Editor
5. Click **Run** to create all tables
6. Create a new query
7. Copy the contents of `db/02_seed.sql` and paste it into the SQL Editor
8. Click **Run** to insert seed data
9. Verify by checking the **Table Editor** - you should see all tables with data

### Step 2: Enable API Integration

The frontend is currently configured to use mock data. To switch to the live API:

1. Open `frontend/src/config.js`
2. Change `USE_API` from `false` to `true`:
   ```javascript
   export const USE_API = true;
   ```

### Step 3: Start the API Server

1. Open a terminal in the `api` directory:
   ```bash
   cd carcare-app/api
   ```
2. Start the server:
   ```bash
   npm start
   ```
3. The API will run on `http://localhost:3000`
4. Leave this terminal open

### Step 4: Start the Frontend

1. Open a new terminal in the `frontend` directory:
   ```bash
   cd carcare-app/frontend
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. The frontend will run on `http://localhost:5173`
4. Open this URL in your browser

### Step 5: Test the Integration

1. Navigate to the Vehicles page
2. You should see vehicles from your Supabase database
3. Try adding a new vehicle
4. Navigate to the Mileage page
5. Try recording a mileage entry
6. Check that the data appears in Supabase Table Editor

### Step 6: Run Smoke Tests

1. Open a terminal in the `tests` directory:
   ```bash
   cd carcare-app/tests
   ```
2. Run the smoke test:
   ```bash
   smoke.bat
   ```
3. All tests should pass

## 📁 Project Structure

```
carcare-app/
├── db/
│   ├── 01_schema.sql    ✅ Run this in Supabase SQL Editor
│   └── 02_seed.sql      ✅ Run this in Supabase SQL Editor
├── api/
│   ├── server.js        ✅ Express server
│   ├── routes/          ✅ API endpoints
│   ├── openapi.yaml     ✅ API documentation
│   ├── README.md        ✅ API setup instructions
│   └── .env             ✅ Configured with your Supabase credentials
├── frontend/
│   ├── src/
│   │   ├── config.js     ⚠️ Change USE_API to true after database setup
│   │   ├── api.js       ✅ API client
│   │   ├── pages/       ✅ All pages (with API integration)
│   │   ├── components/  ✅ Navigation
│   │   └── data/        ✅ Mock data (fallback)
│   └── package.json
├── tests/
│   └── smoke.bat        ✅ Smoke test script
└── README.md            ✅ Project documentation
```

## 🔑 Important Notes

### Supabase Credentials
Your Supabase credentials are already configured in `api/.env`:
- Project URL: `https://krkrgyfsntdhyeqfduwo.supabase.co`
- Service Role Key: Configured

**Security**: Never commit the `.env` file or share your service role key publicly.

### Frontend Configuration
The frontend uses a simple toggle in `config.js`:
- `USE_API = false`: Uses mock data (current state)
- `USE_API = true`: Uses live API (after database setup)

### API Endpoints
- `GET /api/vehicles` - List vehicles
- `POST /api/vehicles` - Create vehicle
- `GET /api/mileage` - List mileage entries
- `POST /api/mileage` - Create mileage entry
- `GET /api/service` - List service records
- `POST /api/service` - Create service record
- `GET /api/shops` - List shops
- `GET /api/health` - Health check

## 📸 Screenshots

Screenshots of all 9 pages have been captured and are in your message box. You need to:
1. Compile them into a single PDF
2. Label each screenshot to match the site map:
   - Home Dashboard
   - Vehicles (list)
   - Vehicle Detail
   - Add Vehicle
   - Mileage Entry
   - Maintenance Reminders
   - Service Record
   - Shop Search
   - Expenses
3. Attach to your Prototype 2 Trello card

## 🚀 Quick Start Commands

```bash
# Terminal 1: Start API
cd carcare-app/api
npm start

# Terminal 2: Start Frontend
cd carcare-app/frontend
npm run dev

# Terminal 3: Run Smoke Tests
cd carcare-app/tests
smoke.bat
```

## ❓ Troubleshooting

### API returns 500 errors
- Verify the database schema is applied by running `01_schema.sql`
- Check that the seed data is applied by running `02_seed.sql`
- Verify your Supabase credentials in `api/.env`

### Frontend shows loading forever
- Check that the API server is running on port 3000
- Check browser console for errors
- Verify `USE_API` is set correctly in `frontend/src/config.js`

### Can't connect to Supabase
- Verify your Supabase project is active
- Check that the service role key is correct
- Ensure you're not behind a firewall blocking the connection

## 📞 Support

If you encounter issues:
1. Check the API server logs in the terminal
2. Check the browser console for frontend errors
3. Review the Supabase dashboard for any errors
4. Refer to `api/README.md` for API documentation
