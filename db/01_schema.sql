-- CarCare Database Schema
-- Matches the Level 2/3 Specification.
--
-- IMPORTANT - why every table name is double-quoted:
-- Postgres folds unquoted identifiers to lowercase, so CREATE TABLE Vehicle
-- actually creates a table called "vehicle". Supabase's PostgREST API treats
-- the name you pass to .from('Vehicle') as exact and case-sensitive, so the
-- API's queries would all 404 against a lowercase table. Quoting the names
-- here preserves the PascalCase the API expects.
--
-- "User" MUST be quoted for a second reason: user is a reserved word in
-- Postgres and an unquoted CREATE TABLE User is a syntax error.
--
-- Table order matters: a table must exist before another references it, so
-- "Shop" is created before "ServiceRecord".

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- USER & GARAGE MANAGEMENT
-- ============================================

CREATE TABLE "User" (
    user_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    display_name VARCHAR(80) NOT NULL,
    email VARCHAR(254) NOT NULL UNIQUE,
    time_zone VARCHAR NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE "Garage" (
    garage_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    garage_kind VARCHAR NOT NULL, -- enum: 'personal', 'rental'
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE "GarageMembership" (
    membership_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    garage_id UUID NOT NULL REFERENCES "Garage"(garage_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES "User"(user_id) ON DELETE CASCADE,
    role VARCHAR NOT NULL, -- enum: 'owner', 'employee'
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    UNIQUE(garage_id, user_id)
);

-- ============================================
-- VEHICLE & MILEAGE
-- ============================================

CREATE TABLE "Vehicle" (
    vehicle_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    garage_id UUID NOT NULL REFERENCES "Garage"(garage_id) ON DELETE CASCADE,
    display_label VARCHAR(100) NOT NULL,
    make VARCHAR(60),
    model VARCHAR(80),
    model_year INTEGER,
    vin VARCHAR(30),
    license_plate VARCHAR(30),
    usage_type VARCHAR NOT NULL, -- enum: 'personal', 'rental'
    estimated_daily_miles DECIMAL(8,2),
    archived_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    CONSTRAINT unique_vin_in_garage UNIQUE (vin, garage_id)
);

CREATE TABLE "MileageEntry" (
    mileage_entry_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    vehicle_id UUID NOT NULL REFERENCES "Vehicle"(vehicle_id) ON DELETE CASCADE,
    entered_by UUID NOT NULL REFERENCES "User"(user_id),
    odometer_miles INTEGER NOT NULL CHECK (odometer_miles >= 0),
    observed_at TIMESTAMP WITH TIME ZONE NOT NULL,
    recorded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    entry_source VARCHAR NOT NULL, -- enum: 'owner', 'employee', 'correction'
    supersedes_entry_id UUID UNIQUE REFERENCES "MileageEntry"(mileage_entry_id) ON DELETE SET NULL,
    comment TEXT
);

-- ============================================
-- SERVICE TYPES & MAINTENANCE RULES
-- ============================================

CREATE TABLE "ServiceType" (
    service_type_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(80) NOT NULL UNIQUE,
    service_group VARCHAR NOT NULL, -- enum: 'oil_change','tire_rotation','brake_service','inspection','other'
    description TEXT
);

CREATE TABLE "MaintenanceRule" (
    maintenance_rule_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    vehicle_id UUID NOT NULL REFERENCES "Vehicle"(vehicle_id) ON DELETE CASCADE,
    service_type_id UUID NOT NULL REFERENCES "ServiceType"(service_type_id),
    baseline_on DATE,
    baseline_miles INTEGER,
    interval_miles INTEGER,
    interval_months INTEGER,
    advance_miles INTEGER NOT NULL,
    advance_days INTEGER NOT NULL,
    is_enabled BOOLEAN NOT NULL DEFAULT true,
    source_label TEXT NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    UNIQUE(vehicle_id, service_type_id)
);

CREATE TABLE "Reminder" (
    reminder_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    maintenance_rule_id UUID NOT NULL REFERENCES "MaintenanceRule"(maintenance_rule_id) ON DELETE CASCADE,
    recipient_user_id UUID NOT NULL REFERENCES "User"(user_id),
    cycle_key VARCHAR NOT NULL,
    due_on DATE,
    due_miles INTEGER,
    read_at TIMESTAMP WITH TIME ZONE,
    dismissed_at TIMESTAMP WITH TIME ZONE,
    delivery_channel VARCHAR NOT NULL, -- enum: 'email', 'sms', 'browser'
    delivery_state VARCHAR NOT NULL, -- enum: 'pending','sent','delivered','failed'
    sent_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    UNIQUE(maintenance_rule_id, recipient_user_id, cycle_key)
);

-- ============================================
-- SHOP INFORMATION
-- (created before "ServiceRecord", which references "Shop")
-- ============================================

CREATE TABLE "Shop" (
    shop_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(150) NOT NULL,
    address TEXT NOT NULL,
    locality VARCHAR(100) NOT NULL,
    phone VARCHAR(40),
    website_url VARCHAR,
    average_rating DECIMAL(3,2) CHECK (average_rating >= 0 AND average_rating <= 5),
    review_count INTEGER,
    reviews_url VARCHAR,
    source_url VARCHAR NOT NULL,
    checked_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE "ShopService" (
    shop_service_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shop_id UUID NOT NULL REFERENCES "Shop"(shop_id) ON DELETE CASCADE,
    service_type_id UUID NOT NULL REFERENCES "ServiceType"(service_type_id),
    price_low DECIMAL(12,2),
    price_high DECIMAL(12,2),
    currency VARCHAR(3) NOT NULL,
    price_kind VARCHAR NOT NULL, -- enum: 'quote', 'estimated', 'actual'
    source_url VARCHAR NOT NULL,
    checked_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    UNIQUE(shop_id, service_type_id)
);

CREATE TABLE "ServiceEstimate" (
    service_estimate_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    service_type_id UUID NOT NULL REFERENCES "ServiceType"(service_type_id),
    vehicle_make VARCHAR(60) NOT NULL,
    vehicle_model VARCHAR(80) NOT NULL,
    search_area VARCHAR(100) NOT NULL,
    price_low DECIMAL(12,2) NOT NULL,
    price_high DECIMAL(12,2) NOT NULL,
    currency VARCHAR(3) NOT NULL,
    source_url VARCHAR NOT NULL,
    checked_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- ============================================
-- SERVICE RECORDS & RECEIPTS
-- ============================================

CREATE TABLE "ServiceRecord" (
    service_record_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    vehicle_id UUID NOT NULL REFERENCES "Vehicle"(vehicle_id) ON DELETE CASCADE,
    recorded_by UUID NOT NULL REFERENCES "User"(user_id),
    shop_id UUID REFERENCES "Shop"(shop_id) ON DELETE SET NULL,
    shop_name_snapshot VARCHAR(150),
    performed_on DATE NOT NULL,
    odometer_miles INTEGER,
    total_cost DECIMAL(12,2),
    currency VARCHAR(3) NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE "ServiceItem" (
    service_item_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    service_record_id UUID NOT NULL REFERENCES "ServiceRecord"(service_record_id) ON DELETE CASCADE,
    service_type_id UUID NOT NULL REFERENCES "ServiceType"(service_type_id),
    description TEXT,
    item_cost DECIMAL(12,2)
);

CREATE TABLE "Receipt" (
    receipt_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    service_record_id UUID NOT NULL REFERENCES "ServiceRecord"(service_record_id) ON DELETE CASCADE,
    uploaded_by UUID NOT NULL REFERENCES "User"(user_id),
    storage_key VARCHAR NOT NULL UNIQUE,
    original_filename VARCHAR NOT NULL,
    mime_type VARCHAR NOT NULL,
    file_size_bytes INTEGER NOT NULL,
    uploaded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- ============================================
-- NOTIFICATIONS
-- ============================================

CREATE TABLE "NotificationSubscription" (
    subscription_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES "User"(user_id) ON DELETE CASCADE,
    channel VARCHAR NOT NULL, -- enum: 'email', 'sms', 'browser'
    subscription_data JSONB NOT NULL,
    is_enabled BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- ============================================
-- INDEXES
-- ============================================

CREATE INDEX idx_user_email ON "User"(email);

CREATE INDEX idx_garagemembership_garage ON "GarageMembership"(garage_id);
CREATE INDEX idx_garagemembership_user ON "GarageMembership"(user_id);
CREATE INDEX idx_garagemembership_active ON "GarageMembership"(is_active);

CREATE INDEX idx_vehicle_garage ON "Vehicle"(garage_id);
CREATE INDEX idx_vehicle_archived ON "Vehicle"(archived_at);
CREATE INDEX idx_vehicle_vin ON "Vehicle"(vin);

CREATE INDEX idx_mileageentry_vehicle ON "MileageEntry"(vehicle_id);
CREATE INDEX idx_mileageentry_entered_by ON "MileageEntry"(entered_by);
CREATE INDEX idx_mileageentry_observed_at ON "MileageEntry"(observed_at);
CREATE INDEX idx_mileageentry_supersedes ON "MileageEntry"(supersedes_entry_id);

CREATE INDEX idx_maintenancerule_vehicle ON "MaintenanceRule"(vehicle_id);
CREATE INDEX idx_maintenancerule_service_type ON "MaintenanceRule"(service_type_id);

CREATE INDEX idx_reminder_rule ON "Reminder"(maintenance_rule_id);
CREATE INDEX idx_reminder_recipient ON "Reminder"(recipient_user_id);
CREATE INDEX idx_reminder_due_on ON "Reminder"(due_on);
CREATE INDEX idx_reminder_delivery_state ON "Reminder"(delivery_state);

CREATE INDEX idx_shop_locality ON "Shop"(locality);
CREATE INDEX idx_shop_rating ON "Shop"(average_rating);

CREATE INDEX idx_shopservice_shop ON "ShopService"(shop_id);
CREATE INDEX idx_shopservice_service_type ON "ShopService"(service_type_id);

CREATE INDEX idx_serviceestimate_service_type ON "ServiceEstimate"(service_type_id);
CREATE INDEX idx_serviceestimate_make_model ON "ServiceEstimate"(vehicle_make, vehicle_model);
CREATE INDEX idx_serviceestimate_area ON "ServiceEstimate"(search_area);

CREATE INDEX idx_servicerecord_vehicle ON "ServiceRecord"(vehicle_id);
CREATE INDEX idx_servicerecord_shop ON "ServiceRecord"(shop_id);
CREATE INDEX idx_servicerecord_performed_on ON "ServiceRecord"(performed_on);

CREATE INDEX idx_serviceitem_record ON "ServiceItem"(service_record_id);
CREATE INDEX idx_serviceitem_service_type ON "ServiceItem"(service_type_id);

CREATE INDEX idx_receipt_record ON "Receipt"(service_record_id);
CREATE INDEX idx_receipt_uploaded_by ON "Receipt"(uploaded_by);

CREATE INDEX idx_notification_user ON "NotificationSubscription"(user_id);
