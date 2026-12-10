-- Row Level Security
--
-- The frontend never talks to Supabase directly: it goes through the API tier,
-- which authenticates with the service_role key. service_role bypasses RLS.
--
-- So enabling RLS with NO permissive policies is exactly what we want: the anon
-- and authenticated keys can read nothing, while the API keeps full access.
-- Without this, anyone holding the public anon key could read every table.
--
-- Run this after 01_schema.sql and 02_seed.sql.

ALTER TABLE "User"                     ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Garage"                   ENABLE ROW LEVEL SECURITY;
ALTER TABLE "GarageMembership"         ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Vehicle"                  ENABLE ROW LEVEL SECURITY;
ALTER TABLE "MileageEntry"             ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ServiceType"              ENABLE ROW LEVEL SECURITY;
ALTER TABLE "MaintenanceRule"          ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Reminder"                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Shop"                     ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ShopService"              ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ServiceEstimate"          ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ServiceRecord"            ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ServiceItem"              ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Receipt"                  ENABLE ROW LEVEL SECURITY;
ALTER TABLE "NotificationSubscription" ENABLE ROW LEVEL SECURITY;
