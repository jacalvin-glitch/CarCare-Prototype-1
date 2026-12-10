import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createVehicle } from '../api';
import { USE_API } from '../config';

function AddVehicle() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    display_label: '',
    make: '',
    model: '',
    model_year: '',
    current_mileage: '',
    vin: '',
    license_plate: '',
    usage_type: 'personal',
    estimated_daily_miles: ''
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.display_label.trim()) {
      newErrors.display_label = 'Display label is required';
    }

    // Level 3: Make, model, year, and current mileage are now required
    if (!formData.make.trim()) {
      newErrors.make = 'Make is required';
    }

    if (!formData.model.trim()) {
      newErrors.model = 'Model is required';
    }

    if (!formData.model_year) {
      newErrors.model_year = 'Year is required';
    } else if (formData.model_year < 1900 || formData.model_year > new Date().getFullYear() + 1) {
      newErrors.model_year = 'Please enter a valid year';
    }

    if (!formData.current_mileage) {
      newErrors.current_mileage = 'Current odometer mileage is required';
    } else if (formData.current_mileage < 0) {
      newErrors.current_mileage = 'Mileage cannot be negative';
    }

    if (formData.estimated_daily_miles && formData.estimated_daily_miles < 0) {
      newErrors.estimated_daily_miles = 'Daily miles cannot be negative';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (validate()) {
      try {
        if (USE_API) {
          // Convert form data to API format
          const vehicleData = {
            garage_id: '660e8400-e29b-41d4-a716-446655440001', // Default garage ID from seed data
            display_label: formData.display_label,
            make: formData.make || null,
            model: formData.model || null,
            model_year: formData.model_year ? parseInt(formData.model_year) : null,
            vin: formData.vin || null,
            license_plate: formData.license_plate || null,
            usage_type: formData.usage_type,
            estimated_daily_miles: formData.estimated_daily_miles ? parseFloat(formData.estimated_daily_miles) : null
          };

          await createVehicle(vehicleData);
          alert('Vehicle added successfully!');
        } else {
          console.log('Submitting vehicle:', formData);
          alert('Vehicle added successfully! (This is a demo with mock data)');
        }
        navigate('/vehicles');
      } catch (error) {
        console.error('Error creating vehicle:', error);
        alert('Failed to add vehicle. Please try again.');
      }
    }
  };

  return (
    <div style={pageStyle}>
      <h1 style={titleStyle}>Add Vehicle</h1>
      <p style={subtitleStyle}>Enter vehicle details (VIN and other fields can be added later)</p>

      <form onSubmit={handleSubmit} style={formStyle}>
        <div style={formGroupStyle}>
          <label style={labelStyle}>
            Display Label <span style={requiredStyle}>*</span>
          </label>
          <input
            type="text"
            name="display_label"
            value={formData.display_label}
            onChange={handleChange}
            style={inputStyle}
            placeholder="e.g., My Honda Civic"
          />
          {errors.display_label && <span style={errorStyle}>{errors.display_label}</span>}
        </div>

        <div style={formRowStyle}>
          <div style={formGroupStyle}>
            <label style={labelStyle}>Make</label>
            <input
              type="text"
              name="make"
              value={formData.make}
              onChange={handleChange}
              style={inputStyle}
              placeholder="e.g., Honda"
            />
          </div>

          <div style={formGroupStyle}>
            <label style={labelStyle}>Model</label>
            <input
              type="text"
              name="model"
              value={formData.model}
              onChange={handleChange}
              style={inputStyle}
              placeholder="e.g., Civic"
            />
          </div>
        </div>

        <div style={formRowStyle}>
          <div style={formGroupStyle}>
            <label style={labelStyle}>Year <span style={requiredStyle}>*</span></label>
            <input
              type="number"
              name="model_year"
              value={formData.model_year}
              onChange={handleChange}
              style={inputStyle}
              placeholder="e.g., 2018"
              min="1900"
              max={new Date().getFullYear() + 1}
            />
            {errors.model_year && <span style={errorStyle}>{errors.model_year}</span>}
          </div>

          <div style={formGroupStyle}>
            <label style={labelStyle}>Current Odometer Mileage <span style={requiredStyle}>*</span></label>
            <input
              type="number"
              name="current_mileage"
              value={formData.current_mileage}
              onChange={handleChange}
              style={inputStyle}
              placeholder="e.g., 45000"
              min="0"
              step="1"
            />
            {errors.current_mileage && <span style={errorStyle}>{errors.current_mileage}</span>}
          </div>

          <div style={formGroupStyle}>
            <label style={labelStyle}>VIN (optional)</label>
            <input
              type="text"
              name="vin"
              value={formData.vin}
              onChange={handleChange}
              style={inputStyle}
              placeholder="e.g., 1HGEK8264JL012345"
            />
          </div>
        </div>

        <div style={formRowStyle}>
          <div style={formGroupStyle}>
            <label style={labelStyle}>License Plate</label>
            <input
              type="text"
              name="license_plate"
              value={formData.license_plate}
              onChange={handleChange}
              style={inputStyle}
              placeholder="e.g., ABC 1234"
            />
          </div>

          <div style={formGroupStyle}>
            <label style={labelStyle}>Usage Type</label>
            <select
              name="usage_type"
              value={formData.usage_type}
              onChange={handleChange}
              style={inputStyle}
            >
              <option value="personal">Personal</option>
              <option value="rental">Rental</option>
            </select>
          </div>
        </div>

        <div style={formGroupStyle}>
          <label style={labelStyle}>Estimated Daily Miles</label>
          <input
            type="number"
            name="estimated_daily_miles"
            value={formData.estimated_daily_miles}
            onChange={handleChange}
            style={inputStyle}
            placeholder="e.g., 25"
            step="0.1"
            min="0"
          />
          {errors.estimated_daily_miles && <span style={errorStyle}>{errors.estimated_daily_miles}</span>}
        </div>

        <div style={buttonGroupStyle}>
          <button type="submit" style={submitButtonStyle}>Add Vehicle</button>
          <button type="button" onClick={() => navigate('/vehicles')} style={cancelButtonStyle}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

const pageStyle = {
  padding: '2rem',
  maxWidth: '800px',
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

const formStyle = {
  backgroundColor: 'white',
  padding: '2rem',
  borderRadius: '8px',
  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  border: '1px solid #e2e8f0'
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

const errorStyle = {
  display: 'block',
  marginTop: '0.25rem',
  fontSize: '0.85rem',
  color: '#dc2626'
};

const buttonGroupStyle = {
  display: 'flex',
  gap: '1rem',
  marginTop: '2rem'
};

const submitButtonStyle = {
  backgroundColor: '#2563eb',
  color: 'white',
  padding: '0.75rem 2rem',
  borderRadius: '6px',
  fontSize: '1rem',
  fontWeight: '500',
  border: 'none',
  cursor: 'pointer'
};

const cancelButtonStyle = {
  backgroundColor: '#6b7280',
  color: 'white',
  padding: '0.75rem 2rem',
  borderRadius: '6px',
  fontSize: '1rem',
  fontWeight: '500',
  border: 'none',
  cursor: 'pointer'
};

export default AddVehicle;
