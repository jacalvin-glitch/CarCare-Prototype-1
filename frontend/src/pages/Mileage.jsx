import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { vehicles as mockVehicles, mileageEntries as mockMileageEntries } from '../data/mockData';
import { getVehicles, getMileageEntries, createMileageEntry } from '../api';
import { USE_API } from '../config';

function Mileage() {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [mileageEntries, setMileageEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    vehicle_id: '',
    odometer_miles: '',
    comment: ''
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (USE_API) {
          const [vehiclesData, mileageData] = await Promise.all([
            getVehicles(),
            getMileageEntries()
          ]);
          setVehicles(vehiclesData);
          setMileageEntries(mileageData);
        } else {
          setVehicles(mockVehicles);
          setMileageEntries(mockMileageEntries);
        }
        setLoading(false);
      } catch (err) {
        console.error('Error fetching data:', err);
        setVehicles(mockVehicles);
        setMileageEntries(mockMileageEntries);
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

    if (!formData.odometer_miles || formData.odometer_miles < 0) {
      newErrors.odometer_miles = 'Please enter a valid mileage';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (validate()) {
      try {
        if (USE_API) {
          const mileageData = {
            vehicle_id: formData.vehicle_id,
            entered_by: '550e8400-e29b-41d4-a716-446655440001', // Default user ID from seed data
            odometer_miles: parseInt(formData.odometer_miles),
            observed_at: new Date().toISOString(),
            entry_source: 'owner',
            comment: formData.comment || null
          };

          await createMileageEntry(mileageData);
          alert('Mileage recorded successfully!');

          // Refresh mileage entries
          const updatedMileage = await getMileageEntries();
          setMileageEntries(updatedMileage);
        } else {
          console.log('Submitting mileage:', formData);
          alert('Mileage recorded successfully! (This is a demo with mock data)');
        }

        setFormData({
          vehicle_id: '',
          odometer_miles: '',
          comment: ''
        });
      } catch (error) {
        console.error('Error creating mileage entry:', error);
        alert('Failed to record mileage. Please try again.');
      }
    }
  };

  if (loading) {
    return (
      <div style={pageStyle}>
        <h1 style={titleStyle}>Record Mileage</h1>
        <p style={subtitleStyle}>Loading...</p>
      </div>
    );
  }

  return (
    <div style={pageStyle}>
      <h1 style={titleStyle}>Record Mileage</h1>
      <p style={subtitleStyle}>Enter the current odometer reading for a vehicle</p>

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
              <label style={labelStyle}>
                Odometer Reading (miles) <span style={requiredStyle}>*</span>
              </label>
              <input
                type="number"
                name="odometer_miles"
                value={formData.odometer_miles}
                onChange={handleChange}
                style={inputStyle}
                placeholder="e.g., 45250"
                min="0"
                step="1"
              />
              {errors.odometer_miles && <span style={errorStyle}>{errors.odometer_miles}</span>}
            </div>

            <div style={formGroupStyle}>
              <label style={labelStyle}>Comment (optional)</label>
              <textarea
                name="comment"
                value={formData.comment}
                onChange={handleChange}
                style={textareaStyle}
                placeholder="e.g., Return from rental, regular update"
                rows="3"
              />
            </div>

            <button type="submit" style={submitButtonStyle}>Record Mileage</button>
          </form>
        </div>

        <div style={historyCardStyle}>
          <h2 style={sectionTitleStyle}>Recent Mileage Entries</h2>
          {mileageEntries.length > 0 ? (
            <div style={entriesListStyle}>
              {mileageEntries.map((entry) => {
                const vehicle = vehicles.find(v => v.vehicle_id === entry.vehicle_id);
                return (
                  <div key={entry.mileage_entry_id} style={entryStyle}>
                    <div style={entryHeaderStyle}>
                      <strong style={vehicleNameStyle}>{vehicle?.display_label || 'Unknown'}</strong>
                      <span style={entryDateStyle}>
                        {new Date(entry.observed_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p style={mileageStyle}>
                      {entry.odometer_miles.toLocaleString()} miles
                    </p>
                    <p style={metaStyle}>Source: {entry.entry_source}</p>
                    {entry.comment && <p style={commentStyle}>{entry.comment}</p>}
                  </div>
                );
              })}
            </div>
          ) : (
            <p style={noDataStyle}>No mileage entries recorded yet</p>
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
  maxHeight: '400px',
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

const vehicleNameStyle = {
  fontSize: '1rem',
  color: '#1e293b'
};

const entryDateStyle = {
  fontSize: '0.85rem',
  color: '#64748b'
};

const mileageStyle = {
  fontSize: '1.25rem',
  fontWeight: '600',
  color: '#059669',
  margin: '0.5rem 0'
};

const metaStyle = {
  fontSize: '0.85rem',
  color: '#64748b',
  margin: '0.25rem 0'
};

const commentStyle = {
  fontSize: '0.9rem',
  color: '#64748b',
  fontStyle: 'italic',
  margin: '0.25rem 0'
};

const noDataStyle = {
  color: '#64748b',
  fontStyle: 'italic'
};

export default Mileage;
