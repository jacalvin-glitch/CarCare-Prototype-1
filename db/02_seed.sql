-- CarCare Seed Data
-- This script inserts realistic test data (3-5 rows per table)
-- honoring all relationships and constraints

-- ============================================
-- USERS
-- ============================================

INSERT INTO "User" (user_id, display_name, email, time_zone, created_at) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'James Gomez', 'james.gomez@email.com', 'America/Los_Angeles', '2024-01-15 10:30:00-07'),
('550e8400-e29b-41d4-a716-446655440002', 'Michael Chen', 'michael.chen@email.com', 'America/Los_Angeles', '2024-01-20 14:15:00-07'),
('550e8400-e29b-41d4-a716-446655440003', 'Sarah Johnson', 'sarah.johnson@email.com', 'America/Los_Angeles', '2024-02-01 09:00:00-07'),
('550e8400-e29b-41d4-a716-446655440004', 'David Park', 'david.park@email.com', 'America/Los_Angeles', '2024-02-10 16:45:00-07');

-- ============================================
-- GARAGES
-- ============================================

INSERT INTO "Garage" (garage_id, name, garage_kind, created_at, updated_at) VALUES
('660e8400-e29b-41d4-a716-446655440001', 'James Personal Garage', 'personal', '2024-01-15 10:35:00-07', '2024-01-15 10:35:00-07'),
('660e8400-e29b-41d4-a716-446655440002', 'Chico Rental Fleet', 'rental', '2024-01-20 14:20:00-07', '2024-01-20 14:20:00-07'),
('660e8400-e29b-41d4-a716-446655440003', 'Sarah Family Garage', 'personal', '2024-02-01 09:05:00-07', '2024-02-01 09:05:00-07');

-- ============================================
-- GARAGE MEMBERSHIPS
-- ============================================

INSERT INTO "GarageMembership" (membership_id, garage_id, user_id, role, is_active, created_at, updated_at) VALUES
('770e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', 'owner', true, '2024-01-15 10:35:00-07', '2024-01-15 10:35:00-07'),
('770e8400-e29b-41d4-a716-446655440002', '660e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440002', 'owner', true, '2024-01-20 14:20:00-07', '2024-01-20 14:20:00-07'),
('770e8400-e29b-41d4-a716-446655440003', '660e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440004', 'employee', true, '2024-02-10 16:50:00-07', '2024-02-10 16:50:00-07'),
('770e8400-e29b-41d4-a716-446655440004', '660e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440003', 'owner', true, '2024-02-01 09:05:00-07', '2024-02-01 09:05:00-07');

-- ============================================
-- SERVICE TYPES
-- ============================================

INSERT INTO "ServiceType" (service_type_id, name, service_group, description) VALUES
('880e8400-e29b-41d4-a716-446655440001', 'Oil Change', 'oil_change', 'Regular engine oil and filter replacement'),
('880e8400-e29b-41d4-a716-446655440002', 'Tire Rotation', 'tire_rotation', 'Rotating tires to ensure even wear'),
('880e8400-e29b-41d4-a716-446655440003', 'Brake Service', 'brake_service', 'Brake pad replacement and rotor inspection'),
('880e8400-e29b-41d4-a716-446655440004', 'Vehicle Inspection', 'inspection', 'Annual safety and emissions inspection'),
('880e8400-e29b-41d4-a716-446655440005', 'Air Filter Replacement', 'other', 'Engine air filter replacement');

-- ============================================
-- VEHICLES
-- ============================================

INSERT INTO "Vehicle" (vehicle_id, garage_id, display_label, make, model, model_year, vin, license_plate, usage_type, estimated_daily_miles, created_at, updated_at) VALUES
('990e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440001', 'My Honda Civic', 'Honda', 'Civic', 2018, '1HGEK8264JL012345', 'ABC 1234', 'personal', 25.5, '2024-01-15 10:40:00-07', '2024-01-15 10:40:00-07'),
('990e8400-e29b-41d4-a716-446655440002', '660e8400-e29b-41d4-a716-446655440002', 'Toyota Camry Rental', 'Toyota', 'Camry', 2020, '4T1BF1FK5DU023456', 'XYZ 5678', 'rental', 40.0, '2024-01-20 14:25:00-07', '2024-01-20 14:25:00-07'),
('990e8400-e29b-41d4-a716-446655440003', '660e8400-e29b-41d4-a716-446655440002', 'Ford F-150 Rental', 'Ford', 'F-150', 2019, '1FTEW1EP5KF034567', 'DEF 9012', 'rental', 35.0, '2024-01-20 14:30:00-07', '2024-01-20 14:30:00-07'),
('990e8400-e29b-41d4-a716-446655440004', '660e8400-e29b-41d4-a716-446655440001', 'Toyota RAV4', 'Toyota', 'RAV4', 2021, '2T3BFRFV8KW045678', 'GHI 3456', 'personal', 30.0, '2024-01-25 11:00:00-07', '2024-01-25 11:00:00-07');

-- ============================================
-- MILEAGE ENTRIES
-- ============================================

INSERT INTO "MileageEntry" (mileage_entry_id, vehicle_id, entered_by, odometer_miles, observed_at, recorded_at, entry_source, comment) VALUES
('aa0e8400-e29b-41d4-a716-446655440001', '990e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', 45000, '2024-01-15 10:45:00-07', '2024-01-15 10:45:00-07', 'owner', 'Initial reading'),
('aa0e8400-e29b-41d4-a716-446655440002', '990e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', 45250, '2024-02-01 09:30:00-07', '2024-02-01 09:30:00-07', 'owner', 'Regular update'),
('aa0e8400-e29b-41d4-a716-446655440003', '990e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440004', 32000, '2024-02-05 14:00:00-07', '2024-02-05 14:00:00-07', 'employee', 'Return from rental'),
('aa0e8400-e29b-41d4-a716-446655440004', '990e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440004', 28000, '2024-02-10 10:15:00-07', '2024-02-10 10:15:00-07', 'employee', 'Vehicle check-in'),
('aa0e8400-e29b-41d4-a716-446655440005', '990e8400-e29b-41d4-a716-446655440004', '550e8400-e29b-41d4-a716-446655440001', 15000, '2024-01-25 11:05:00-07', '2024-01-25 11:05:00-07', 'owner', 'New vehicle entry');

-- ============================================
-- MAINTENANCE RULES
-- ============================================

INSERT INTO "MaintenanceRule" (maintenance_rule_id, vehicle_id, service_type_id, baseline_on, baseline_miles, interval_miles, interval_months, advance_miles, advance_days, is_enabled, source_label, updated_at) VALUES
('bb0e8400-e29b-41d4-a716-446655440001', '990e8400-e29b-41d4-a716-446655440001', '880e8400-e29b-41d4-a716-446655440001', '2024-01-15', 45000, 5000, 6, 500, 30, true, 'Manufacturer recommendation', '2024-01-15 10:50:00-07'),
('bb0e8400-e29b-41d4-a716-446655440002', '990e8400-e29b-41d4-a716-446655440001', '880e8400-e29b-41d4-a716-446655440002', '2024-01-15', 45000, 7500, 12, 500, 30, true, 'Manufacturer recommendation', '2024-01-15 10:50:00-07'),
('bb0e8400-e29b-41d4-a716-446655440003', '990e8400-e29b-41d4-a716-446655440002', '880e8400-e29b-41d4-a716-446655440001', '2024-01-20', 32000, 5000, 6, 500, 30, true, 'Fleet maintenance schedule', '2024-01-20 14:35:00-07'),
('bb0e8400-e29b-41d4-a716-446655440004', '990e8400-e29b-41d4-a716-446655440003', '880e8400-e29b-41d4-a716-446655440001', '2024-01-20', 28000, 5000, 6, 500, 30, true, 'Fleet maintenance schedule', '2024-01-20 14:35:00-07');

-- ============================================
-- SHOPS
-- ============================================

INSERT INTO "Shop" (shop_id, name, address, locality, phone, website_url, average_rating, review_count, reviews_url, source_url, checked_at) VALUES
('cc0e8400-e29b-41d4-a716-446655440001', 'Chico Auto Care', '123 Main Street, Chico, CA 95926', 'Chico, CA', '530-555-0101', 'https://chicoautocare.example.com', 4.5, 128, 'https://reviews.example.com/chicoautocare', 'https://yelp.example.com', '2024-01-15 11:00:00-07'),
('cc0e8400-e29b-41d4-a716-446655440002', 'Paradise Mechanics', '456 Oak Avenue, Paradise, CA 95969', 'Paradise, CA', '530-555-0202', 'https://paradisemechanics.example.com', 4.2, 87, 'https://reviews.example.com/paradisemechanics', 'https://google.example.com', '2024-01-20 15:00:00-07'),
('cc0e8400-e29b-41d4-a716-446655440003', 'Quick Lube Express', '789 Elm Street, Chico, CA 95926', 'Chico, CA', '530-555-0303', NULL, 3.8, 45, 'https://reviews.example.com/quicklube', 'https://yelp.example.com', '2024-02-01 10:00:00-07');

-- ============================================
-- SHOP SERVICES
-- ============================================

INSERT INTO "ShopService" (shop_service_id, shop_id, service_type_id, price_low, price_high, currency, price_kind, source_url, checked_at) VALUES
('dd0e8400-e29b-41d4-a716-446655440001', 'cc0e8400-e29b-41d4-a716-446655440001', '880e8400-e29b-41d4-a716-446655440001', 45.00, 65.00, 'USD', 'estimated', 'https://chicoautocare.example.com/services', '2024-01-15 11:00:00-07'),
('dd0e8400-e29b-41d4-a716-446655440002', 'cc0e8400-e29b-41d4-a716-446655440001', '880e8400-e29b-41d4-a716-446655440002', 25.00, 35.00, 'USD', 'estimated', 'https://chicoautocare.example.com/services', '2024-01-15 11:00:00-07'),
('dd0e8400-e29b-41d4-a716-446655440003', 'cc0e8400-e29b-41d4-a716-446655440002', '880e8400-e29b-41d4-a716-446655440001', 50.00, 70.00, 'USD', 'estimated', 'https://paradisemechanics.example.com/services', '2024-01-20 15:00:00-07'),
('dd0e8400-e29b-41d4-a716-446655440004', 'cc0e8400-e29b-41d4-a716-446655440003', '880e8400-e29b-41d4-a716-446655440001', 35.00, 50.00, 'USD', 'quote', 'https://quicklube.example.com/services', '2024-02-01 10:00:00-07');

-- ============================================
-- SERVICE ESTIMATES
-- ============================================

INSERT INTO "ServiceEstimate" (service_estimate_id, service_type_id, vehicle_make, vehicle_model, search_area, price_low, price_high, currency, source_url, checked_at) VALUES
('ee0e8400-e29b-41d4-a716-446655440001', '880e8400-e29b-41d4-a716-446655440001', 'Honda', 'Civic', 'Chico, CA', 40.00, 70.00, 'USD', 'https://repairpal.example.com', '2024-01-15 11:05:00-07'),
('ee0e8400-e29b-41d4-a716-446655440002', '880e8400-e29b-41d4-a716-446655440001', 'Toyota', 'Camry', 'Chico, CA', 45.00, 75.00, 'USD', 'https://repairpal.example.com', '2024-01-20 15:05:00-07'),
('ee0e8400-e29b-41d4-a716-446655440003', '880e8400-e29b-41d4-a716-446655440003', 'Ford', 'F-150', 'Chico, CA', 150.00, 250.00, 'USD', 'https://repairpal.example.com', '2024-01-20 15:05:00-07'),
('ee0e8400-e29b-41d4-a716-446655440004', '880e8400-e29b-41d4-a716-446655440002', 'Honda', 'Civic', 'Chico, CA', 20.00, 40.00, 'USD', 'https://repairpal.example.com', '2024-01-15 11:05:00-07');

-- ============================================
-- SERVICE RECORDS
-- ============================================

INSERT INTO "ServiceRecord" (service_record_id, vehicle_id, recorded_by, shop_id, shop_name_snapshot, performed_on, odometer_miles, total_cost, currency, notes, created_at, updated_at) VALUES
('ff0e8400-e29b-41d4-a716-446655440001', '990e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', 'cc0e8400-e29b-41d4-a716-446655440001', 'Chico Auto Care', '2024-01-20', 45100, 55.00, 'USD', 'Regular oil change, synthetic blend', '2024-01-20 14:40:00-07', '2024-01-20 14:40:00-07'),
('ff0e8400-e29b-41d4-a716-446655440002', '990e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440002', 'cc0e8400-e29b-41d4-a716-446655440003', 'Quick Lube Express', '2024-02-05', 32100, 42.00, 'USD', 'Fleet oil change service', '2024-02-05 14:10:00-07', '2024-02-05 14:10:00-07'),
('ff0e8400-e29b-41d4-a716-446655440003', '990e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', 'cc0e8400-e29b-41d4-a716-446655440001', 'Chico Auto Care', '2024-01-25', 45200, 30.00, 'USD', 'Tire rotation and balance', '2024-01-25 11:10:00-07', '2024-01-25 11:10:00-07');

-- ============================================
-- SERVICE ITEMS
-- ============================================

INSERT INTO "ServiceItem" (service_item_id, service_record_id, service_type_id, description, item_cost) VALUES
('001e8400-e29b-41d4-a716-446655440001', 'ff0e8400-e29b-41d4-a716-446655440001', '880e8400-e29b-41d4-a716-446655440001', 'Full synthetic oil change with filter', 55.00),
('002e8400-e29b-41d4-a716-446655440001', 'ff0e8400-e29b-41d4-a716-446655440002', '880e8400-e29b-41d4-a716-446655440001', 'Conventional oil change with filter', 42.00),
('003e8400-e29b-41d4-a716-446655440001', 'ff0e8400-e29b-41d4-a716-446655440003', '880e8400-e29b-41d4-a716-446655440002', 'Tire rotation and balance check', 30.00);

-- ============================================
-- RECEIPTS
-- ============================================

INSERT INTO "Receipt" (receipt_id, service_record_id, uploaded_by, storage_key, original_filename, mime_type, file_size_bytes, uploaded_at) VALUES
('011e8400-e29b-41d4-a716-446655440001', 'ff0e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', 'receipts/001-2024-01-20.pdf', 'receipt_001.pdf', 'application/pdf', 245678, '2024-01-20 14:45:00-07'),
('012e8400-e29b-41d4-a716-446655440001', 'ff0e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440002', 'receipts/002-2024-02-05.pdf', 'receipt_002.pdf', 'application/pdf', 198432, '2024-02-05 14:15:00-07');

-- ============================================
-- REMINDERS
-- ============================================

INSERT INTO "Reminder" (reminder_id, maintenance_rule_id, recipient_user_id, cycle_key, due_on, due_miles, delivery_channel, delivery_state, created_at) VALUES
('021e8400-e29b-41d4-a716-446655440001', 'bb0e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', 'cycle-001', '2024-07-15', 49500, 'email', 'pending', '2024-01-15 11:10:00-07'),
('022e8400-e29b-41d4-a716-446655440001', 'bb0e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440001', 'cycle-001', '2025-01-15', 52000, 'email', 'pending', '2024-01-15 11:10:00-07'),
('023e8400-e29b-41d4-a716-446655440001', 'bb0e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440002', 'cycle-001', '2024-07-20', 36500, 'email', 'pending', '2024-01-20 15:10:00-07');

-- ============================================
-- NOTIFICATION SUBSCRIPTIONS
-- ============================================

INSERT INTO "NotificationSubscription" (subscription_id, user_id, channel, subscription_data, is_enabled, created_at) VALUES
('031e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', 'email', '{"email_address": "james.gomez@email.com"}', true, '2024-01-15 11:15:00-07'),
('032e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440002', 'email', '{"email_address": "michael.chen@email.com"}', true, '2024-01-20 15:15:00-07'),
('033e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440003', 'email', '{"email_address": "sarah.johnson@email.com"}', true, '2024-02-01 09:10:00-07');
