import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { vehicles as mockVehicles, serviceRecords as mockServiceRecords, shops as mockShops } from '../data/mockData';
import { getVehicles, getShops, getServiceRecords, createServiceRecord } from '../api';
import { USE_API } from '../config';

function Service() {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [shops, setShops] = useState([]);
  const [serviceRecords, setServiceRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    vehicle_id: '',
    shop_id: '',
    shop_name: '',
    performed_on: '',
    odometer_miles: '',
    total_cost: '',
    currency: 'USD',
    notes: ''
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (USE_API) {
          const [vehiclesData, shopsData, serviceData] = await Promise.all([
            getVehicles(),
            getShops(),
            getServiceRecords()
          ]);
          setVehicles(vehiclesData);
          setShops(shopsData);
          setServiceRecords(serviceData);
        } else {
          setVehicles(mockVehicles);
          setShops(mockShops);
          setServiceRecords(mockServiceRecords);
        }
        setLoading(false);
      } catch (err) {
        console.error('Error fetching data:', err);
        setVehicles(mockVehicles);
        setShops(mockShops);
        setServiceRecords(mockServiceRecords);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Auto-fill shop name when shop is selected
    if (name === 'shop_id') {
      const shop = shops.find(s => s.shop_id === value);
      if (shop) {
        setFormData(prev => ({
          ...prev,
          shop_name: shop.name
        }));
      }
    }

    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.vehicle_id) {
      newErrors.vehicle_id = 'Please select a vehicle';
    }

    if (!formData.performed_on) {
      newErrors.performed_on = 'Please enter the service date';
    }

    if (formData.odometer_miles && formData.odometer_miles < 0) {
      newErrors.odometer_miles = 'Mileage cannot be negative';
    }

    if (formData.total_cost && formData.total_cost < 0) {
      newErrors.total_cost = 'Cost cannot be negative';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (validate()) {
      try {
        if (USE_API) {
          const serviceData = {
            vehicle_id: formData.vehicle_id,
            recorded_by: '550e8400-e29b-41d4-a716-446655440001', // Default user ID from seed data
            shop_id: formData.shop_id || null,
            shop_name_snapshot: formData.shop_name || null,
            performed_on: formData.performed_on,
            odometer_miles: formData.odometer_miles ? parseInt(formData.odometer_miles) : null,
            total_cost: formData.total_cost ? parseFloat(formData.total_cost) : null,
            currency: formData.currency,
            notes: formData.notes || null,
            items: [] // Service items can be added later
          };

          await createServiceRecord(serviceData);
          alert('Service record added successfully!');

          // Refresh service records
          const updatedServices = await getServiceRecords();
          setServiceRecords(updatedServices);
        } else {
          console.log('Submitting service record:', formData);
          alert('Service record added successfully! (This is a demo with mock data)');
        }

        setFormData({
          vehicle_id: '',
          shop_id: '',
          shop_name: '',
          performed_on: '',
          odometer_miles: '',
          total_cost: '',
          currency: 'USD',
          notes: ''
        });
      } catch (error) {
        console.error('Error creating service record:', error);
        alert('Failed to add service record. Please try again.');
      }
    }
  };

  if (loading) {
    return (
      <div style={pageStyle}>
        <h1 style={titleStyle}>Log Service Visit</h1>
        <p style={subtitleStyle}>Loading...</p>
      </div>
    );
  }

  return (
    <div style={pageStyle}>
      <h1 style={titleStyle}>Log Service Visit</h1>
      <p style={subtitleStyle}>Record a completed service visit with details and receipts</p>

      <div style={gridStyle}>
        <div style={formCardStyle}>
          <form onSubmit={handleSubmit} style={formStyle}>
            <div style={formGroupStyle}>
              <label style={labelStyle}>
                Vehicle <span style={requiredStyle}>*</span>
              </label>
              <select
                name="vehicle_id"
                value={formData.vehicle_id}
                onChange={handleChange}
                style={inputStyle}
              >
                <option value="">Select a vehicle...</option>
                {vehicles.map((vehicle) => (
                  <option key={vehicle.vehicle_id} value={vehicle.vehicle_id}>
                    {vehicle.display_label} ({vehicle.make} {vehicle.model})
                  </option>
                ))}
              </select>
              {errors.vehicle_id && <span style={errorStyle}>{errors.vehicle_id}</span>}
            </div>

            <div style={formGroupStyle}>
              <label style={labelStyle}>Shop (optional)</label>
              <select
                name="shop_id"
                value={formData.shop_id}
                onChange={handleChange}
                style={inputStyle}
              >
                <option value="">Select a shop or enter manually...</option>
                {shops.map((shop) => (
                  <option key={shop.shop_id} value={shop.shop_id}>
                    {shop.name} - {shop.locality}
                  </option>
                ))}
              </select>
            </div>

            <div style={formGroupStyle}>
              <label style={labelStyle}>Or Enter Shop Name Manually</label>
              <input
                type="text"
                name="shop_name"
                value={formData.shop_name}
                onChange={handleChange}
                style={inputStyle}
                placeholder="e.g., Local Auto Shop"
              />
            </div>

            <div style={formRowStyle}>
              <div style={formGroupStyle}>
                <label style={labelStyle}>
                  Service Date <span style={requiredStyle}>*</span>
                </label>
                <input
                  type="date"
                  name="performed_on"
                  value={formData.performed_on}
                  onChange={handleChange}
                  style={inputStyle}
                />
                {errors.performed_on && <span style={errorStyle}>{errors.performed_on}</span>}
              </div>

              <div style={formGroupStyle}>
                <label style={labelStyle}>Odometer (miles)</label>
                <input
                  type="number"
                  name="odometer_miles"
                  value={formData.odometer_miles}
                  onChange={handleChange}
                  style={inputStyle}
                  placeholder="e.g., 45100"
                  min="0"
                  step="1"
                />
                {errors.odometer_miles && <span style={errorStyle}>{errors.odometer_miles}</span>}
              </div>
            </div>

            <div style={formRowStyle}>
              <div style={formGroupStyle}>
                <label style={labelStyle}>Total Cost</label>
                <input
                  type="number"
                  name="total_cost"
                  value={formData.total_cost}
                  onChange={handleChange}
                  style={inputStyle}
                  placeholder="e.g., 55.00"
                  min="0"
                  step="0.01"
                />
                {errors.total_cost && <span style={errorStyle}>{errors.total_cost}</span>}
              </div>

              <div style={formGroupStyle}>
                <label style={labelStyle}>Currency</label>
                <select
                  name="currency"
                  value={formData.currency}
                  onChange={handleChange}
                  style={inputStyle}
                >
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                </select>
              </div>
            </div>

            <div style={formGroupStyle}>
              <label style={labelStyle}>Notes</label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                style={textareaStyle}
                placeholder="Describe the work performed..."
                rows="3"
              />
            </div>

            <div style={formGroupStyle}>
              <label style={labelStyle}>Receipt Upload (demo only)</label>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                style={inputStyle}
                disabled
              />
              <p style={helpTextStyle}>Receipt upload will be available in production</p>
            </div>

            <button type="submit" style={submitButtonStyle}>Log Service Visit</button>
          </form>
        </div>

        <div style={historyCardStyle}>
          <h2 style={sectionTitleStyle}>Recent Service Records</h2>
          {serviceRecords.length > 0 ? (
            <div style={entriesListStyle}>
              {serviceRecords.map((record) => {
                const vehicle = vehicles.find(v => v.vehicle_id === record.vehicle_id);
                return (
                  <div key={record.service_record_id} style={entryStyle}>
                    <div style={entryHeaderStyle}>
                      <strong style={shopNameStyle}>{record.shop_name}</strong>
                      <span style={entryDateStyle}>
                        {new Date(record.performed_on).toLocaleDateString()}
                      </span>
                    </div>
                    <p style={vehicleNameStyle}>{vehicle?.display_label || 'Unknown'}</p>
                    {record.odometer_miles && (
                      <p style={mileageStyle}>
                        {record.odometer_miles.toLocaleString()} miles
                      </p>
                    )}
                    <p style={costStyle}>
                      ${record.total_cost?.toFixed(2) || 'N/A'} {record.currency}
                    </p>
                    {record.notes && <p style={commentStyle}>{record.notes}</p>}
                  </div>
                );
              })}
            </div>
          ) : (
            <p style={noDataStyle}>No service records yet</p>
          )}
        </div>
      </div>
    </div>
  );
}

const pageStyle = {
  padding: '2rem',
  maxWidth: '1200px',
  margin: '0 auto'
};

const titleStyle = {
  fontSize: '2rem',
  marginBottom: '0.5rem',
  color: '#1e293b'
};

const subtitleStyle = {
  fontSize: '1rem',
  color: '#64748b',
  marginBottom: '2rem'
};

const gridStyle = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: '2rem'
};

const formCardStyle = {
  backgroundColor: 'white',
  padding: '2rem',
  borderRadius: '8px',
  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  border: '1px solid #e2e8f0'
};

const formStyle = {
  margin: 0
};

const formGroupStyle = {
  marginBottom: '1.5rem'
};

const formRowStyle = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: '1rem'
};

const labelStyle = {
  display: 'block',
  marginBottom: '0.5rem',
  fontSize: '0.95rem',
  fontWeight: '500',
  color: '#374151'
};

const requiredStyle = {
  color: '#dc2626'
};

const inputStyle = {
  width: '100%',
  padding: '0.75rem',
  border: '1px solid #d1d5db',
  borderRadius: '6px',
  fontSize: '1rem',
  boxSizing: 'border-box'
};

const textareaStyle = {
  width: '100%',
  padding: '0.75rem',
  border: '1px solid #d1d5db',
  borderRadius: '6px',
  fontSize: '1rem',
  boxSizing: 'border-box',
  fontFamily: 'inherit',
  resize: 'vertical'
};

const errorStyle = {
  display: 'block',
  marginTop: '0.25rem',
  fontSize: '0.85rem',
  color: '#dc2626'
};

const helpTextStyle = {
  fontSize: '0.85rem',
  color: '#64748b',
  marginTop: '0.25rem',
  fontStyle: 'italic'
};

const submitButtonStyle = {
  backgroundColor: '#2563eb',
  color: 'white',
  padding: '0.75rem 2rem',
  borderRadius: '6px',
  fontSize: '1rem',
  fontWeight: '500',
  border: 'none',
  cursor: 'pointer',
  width: '100%'
};

const historyCardStyle = {
  backgroundColor: 'white',
  padding: '2rem',
  borderRadius: '8px',
  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  border: '1px solid #e2e8f0'
};

const sectionTitleStyle = {
  fontSize: '1.25rem',
  marginBottom: '1rem',
  color: '#1e293b',
  borderBottom: '2px solid #e2e8f0',
  paddingBottom: '0.5rem'
};

const entriesListStyle = {
  maxHeight: '500px',
  overflowY: 'auto'
};

const entryStyle = {
  padding: '1rem',
  borderBottom: '1px solid #e2e8f0',
  marginBottom: '0.5rem'
};

const entryHeaderStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  marginBottom: '0.5rem'
};

const shopNameStyle = {
  fontSize: '1rem',
  color: '#1e293b'
};

const entryDateStyle = {
  fontSize: '0.85rem',
  color: '#64748b'
};

const vehicleNameStyle = {
  fontSize: '0.9rem',
  color: '#64748b',
  marginBottom: '0.25rem',
  margin: '0.25rem 0'
};

const mileageStyle = {
  fontSize: '0.9rem',
  color: '#64748b',
  marginBottom: '0.25rem',
  margin: '0.25rem 0'
};

const costStyle = {
  fontSize: '1.1rem',
  fontWeight: '600',
  color: '#059669',
  margin: '0.5rem 0'
};

const commentStyle = {
  fontSize: '0.85rem',
  color: '#64748b',
  fontStyle: 'italic',
  margin: '0.25rem 0'
};

const noDataStyle = {
  color: '#64748b',
  fontStyle: 'italic'
};

export default Service;
