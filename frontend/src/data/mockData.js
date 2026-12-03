// Mock data for CarCare frontend development
// This data matches the seed data structure

export const vehicles = [
  {
    vehicle_id: '990e8400-e29b-41d4-a716-446655440001',
    display_label: 'My Honda Civic',
    make: 'Honda',
    model: 'Civic',
    model_year: 2018,
    vin: '1HGEK8264JL012345',
    license_plate: 'ABC 1234',
    usage_type: 'personal',
    estimated_daily_miles: 25.5,
    current_mileage: 45250,
    archived_at: null
  },
  {
    vehicle_id: '990e8400-e29b-41d4-a716-446655440002',
    display_label: 'Toyota Camry Rental',
    make: 'Toyota',
    model: 'Camry',
    model_year: 2020,
    vin: '4T1BF1FK5DU023456',
    license_plate: 'XYZ 5678',
    usage_type: 'rental',
    estimated_daily_miles: 40.0,
    current_mileage: 32100,
    archived_at: null
  },
  {
    vehicle_id: '990e8400-e29b-41d4-a716-446655440003',
    display_label: 'Ford F-150 Rental',
    make: 'Ford',
    model: 'F-150',
    model_year: 2019,
    vin: '1FTEW1EP5KF034567',
    license_plate: 'DEF 9012',
    usage_type: 'rental',
    estimated_daily_miles: 35.0,
    current_mileage: 28000,
    archived_at: null
  },
  {
    vehicle_id: '990e8400-e29b-41d4-a716-446655440004',
    display_label: 'Toyota RAV4',
    make: 'Toyota',
    model: 'RAV4',
    model_year: 2021,
    vin: '2T3BFRFV8KW045678',
    license_plate: 'GHI 3456',
    usage_type: 'personal',
    estimated_daily_miles: 30.0,
    current_mileage: 15000,
    archived_at: null
  }
];

export const mileageEntries = [
  {
    mileage_entry_id: 'aa0e8400-e29b-41d4-a716-446655440001',
    vehicle_id: '990e8400-e29b-41d4-a716-446655440001',
    odometer_miles: 45000,
    observed_at: '2024-01-15T10:45:00-07:00',
    entry_source: 'owner',
    comment: 'Initial reading'
  },
  {
    mileage_entry_id: 'aa0e8400-e29b-41d4-a716-446655440002',
    vehicle_id: '990e8400-e29b-41d4-a716-446655440001',
    odometer_miles: 45250,
    observed_at: '2024-02-01T09:30:00-07:00',
    entry_source: 'owner',
    comment: 'Regular update'
  },
  {
    mileage_entry_id: 'aa0e8400-e29b-41d4-a716-446655440003',
    vehicle_id: '990e8400-e29b-41d4-a716-446655440002',
    odometer_miles: 32000,
    observed_at: '2024-02-05T14:00:00-07:00',
    entry_source: 'employee',
    comment: 'Return from rental'
  }
];

export const serviceRecords = [
  {
    service_record_id: 'ff0e8400-e29b-41d4-a716-446655440001',
    vehicle_id: '990e8400-e29b-41d4-a716-446655440001',
    shop_name: 'Chico Auto Care',
    performed_on: '2024-01-20',
    odometer_miles: 45100,
    total_cost: 55.00,
    currency: 'USD',
    notes: 'Regular oil change, synthetic blend',
    items: [
      {
        service_type: 'Oil Change',
        description: 'Full synthetic oil change with filter',
        item_cost: 55.00
      }
    ]
  },
  {
    service_record_id: 'ff0e8400-e29b-41d4-a716-446655440002',
    vehicle_id: '990e8400-e29b-41d4-a716-446655440002',
    shop_name: 'Quick Lube Express',
    performed_on: '2024-02-05',
    odometer_miles: 32100,
    total_cost: 42.00,
    currency: 'USD',
    notes: 'Fleet oil change service',
    items: [
      {
        service_type: 'Oil Change',
        description: 'Conventional oil change with filter',
        item_cost: 42.00
      }
    ]
  },
  {
    service_record_id: 'ff0e8400-e29b-41d4-a716-446655440003',
    vehicle_id: '990e8400-e29b-41d4-a716-446655440001',
    shop_name: 'Chico Auto Care',
    performed_on: '2024-01-25',
    odometer_miles: 45200,
    total_cost: 30.00,
    currency: 'USD',
    notes: 'Tire rotation and balance',
    items: [
      {
        service_type: 'Tire Rotation',
        description: 'Tire rotation and balance check',
        item_cost: 30.00
      }
    ]
  }
];

export const maintenanceRules = [
  {
    maintenance_rule_id: 'bb0e8400-e29b-41d4-a716-446655440001',
    vehicle_id: '990e8400-e29b-41d4-a716-446655440001',
    service_type: 'Oil Change',
    baseline_miles: 45000,
    interval_miles: 5000,
    interval_months: 6,
    advance_miles: 500,
    advance_days: 30,
    is_enabled: true,
    due_miles: 49500,
    due_date: '2024-07-15',
    status: 'upcoming'
  },
  {
    maintenance_rule_id: 'bb0e8400-e29b-41d4-a716-446655440002',
    vehicle_id: '990e8400-e29b-41d4-a716-446655440001',
    service_type: 'Tire Rotation',
    baseline_miles: 45000,
    interval_miles: 7500,
    interval_months: 12,
    advance_miles: 500,
    advance_days: 30,
    is_enabled: true,
    due_miles: 52000,
    due_date: '2025-01-15',
    status: 'upcoming'
  },
  {
    maintenance_rule_id: 'bb0e8400-e29b-41d4-a716-446655440003',
    vehicle_id: '990e8400-e29b-41d4-a716-446655440002',
    service_type: 'Oil Change',
    baseline_miles: 32000,
    interval_miles: 5000,
    interval_months: 6,
    advance_miles: 500,
    advance_days: 30,
    is_enabled: true,
    due_miles: 36500,
    due_date: '2024-07-20',
    status: 'upcoming'
  }
];

export const shops = [
  {
    shop_id: 'cc0e8400-e29b-41d4-a716-446655440001',
    name: 'Chico Auto Care',
    address: '123 Main Street, Chico, CA 95926',
    locality: 'Chico, CA',
    phone: '530-555-0101',
    website_url: 'https://chicoautocare.example.com',
    average_rating: 4.5,
    review_count: 128,
    services: [
      { service_type: 'Oil Change', price_low: 45.00, price_high: 65.00 },
      { service_type: 'Tire Rotation', price_low: 25.00, price_high: 35.00 }
    ]
  },
  {
    shop_id: 'cc0e8400-e29b-41d4-a716-446655440002',
    name: 'Paradise Mechanics',
    address: '456 Oak Avenue, Paradise, CA 95969',
    locality: 'Paradise, CA',
    phone: '530-555-0202',
    website_url: 'https://paradisemechanics.example.com',
    average_rating: 4.2,
    review_count: 87,
    services: [
      { service_type: 'Oil Change', price_low: 50.00, price_high: 70.00 }
    ]
  },
  {
    shop_id: 'cc0e8400-e29b-41d4-a716-446655440003',
    name: 'Quick Lube Express',
    address: '789 Elm Street, Chico, CA 95926',
    locality: 'Chico, CA',
    phone: '530-555-0303',
    website_url: null,
    average_rating: 3.8,
    review_count: 45,
    services: [
      { service_type: 'Oil Change', price_low: 35.00, price_high: 50.00 }
    ]
  }
];

export const serviceEstimates = [
  {
    service_type: 'Oil Change',
    vehicle_make: 'Honda',
    vehicle_model: 'Civic',
    search_area: 'Chico, CA',
    price_low: 40.00,
    price_high: 70.00,
    currency: 'USD'
  },
  {
    service_type: 'Oil Change',
    vehicle_make: 'Toyota',
    vehicle_model: 'Camry',
    search_area: 'Chico, CA',
    price_low: 45.00,
    price_high: 75.00,
    currency: 'USD'
  },
  {
    service_type: 'Brake Service',
    vehicle_make: 'Ford',
    vehicle_model: 'F-150',
    search_area: 'Chico, CA',
    price_low: 150.00,
    price_high: 250.00,
    currency: 'USD'
  }
];

export const expenses = [
  {
    vehicle_id: '990e8400-e29b-41d4-a716-446655440001',
    vehicle_label: 'My Honda Civic',
    total_cost: 85.00,
    currency: 'USD',
    service_count: 2
  },
  {
    vehicle_id: '990e8400-e29b-41d4-a716-446655440002',
    vehicle_label: 'Toyota Camry Rental',
    total_cost: 42.00,
    currency: 'USD',
    service_count: 1
  }
];
