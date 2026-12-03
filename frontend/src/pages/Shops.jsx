import { useState, useEffect } from 'react';
import { shops as mockShops, serviceEstimates as mockServiceEstimates } from '../data/mockData';
import { getShops } from '../api';
import { USE_API } from '../config';

function Shops() {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('rating');
  const [selectedService, setSelectedService] = useState('');
  const [shops, setShops] = useState([]);
  const [serviceEstimates, setServiceEstimates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (USE_API) {
          const [shopsData] = await Promise.all([
            getShops()
          ]);
          setShops(shopsData);
          setServiceEstimates(mockServiceEstimates); // Service estimates not in API yet
        } else {
          setShops(mockShops);
          setServiceEstimates(mockServiceEstimates);
        }
        setLoading(false);
      } catch (err) {
        console.error('Error fetching shops:', err);
        setShops(mockShops);
        setServiceEstimates(mockServiceEstimates);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredShops = shops
    .filter(shop =>
      shop.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      shop.locality.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'rating') {
        return (b.average_rating || 0) - (a.average_rating || 0);
      } else if (sortBy === 'price_low') {
        const aPrice = a.ShopService?.[0]?.price_low || Infinity;
        const bPrice = b.ShopService?.[0]?.price_low || Infinity;
        return aPrice - bPrice;
      } else if (sortBy === 'price_high') {
        const aPrice = a.ShopService?.[0]?.price_high || Infinity;
        const bPrice = b.ShopService?.[0]?.price_high || Infinity;
        return aPrice - bPrice;
      }
      return 0;
    });

  const renderStars = (rating) => {
    if (!rating) return 'N/A';
    const fullStars = Math.floor(rating);
    const hasHalf = rating % 1 >= 0.5;
    let stars = '★'.repeat(fullStars);
    if (hasHalf) stars += '½';
    return stars;
  };

  if (loading) {
    return (
      <div style={pageStyle}>
        <h1 style={titleStyle}>Shop Search & Comparison</h1>
        <p style={subtitleStyle}>Loading...</p>
      </div>
    );
  }

  return (
    <div style={pageStyle}>
      <h1 style={titleStyle}>Shop Search & Comparison</h1>
      <p style={subtitleStyle}>Find and compare service shops in your area</p>

      {/* Search and Filter Controls */}
      <div style={controlsStyle}>
        <div style={searchGroupStyle}>
          <input
            type="text"
            placeholder="Search by name or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={searchInputStyle}
          />
        </div>

        <div style={filterGroupStyle}>
          <label style={labelStyle}>Sort by:</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            style={selectStyle}
          >
            <option value="rating">Rating (High to Low)</option>
            <option value="price_low">Price (Low to High)</option>
            <option value="price_high">Price (High to Low)</option>
          </select>
        </div>

        <div style={filterGroupStyle}>
          <label style={labelStyle}>Service Type:</label>
          <select
            value={selectedService}
            onChange={(e) => setSelectedService(e.target.value)}
            style={selectStyle}
          >
            <option value="">All Services</option>
            <option value="Oil Change">Oil Change</option>
            <option value="Tire Rotation">Tire Rotation</option>
            <option value="Brake Service">Brake Service</option>
          </select>
        </div>
      </div>

      {/* Service Estimates Section */}
      <div style={estimatesSectionStyle}>
        <h2 style={sectionTitleStyle}>General Price Estimates</h2>
        <div style={estimatesGridStyle}>
          {serviceEstimates.map((estimate) => (
            <div key={estimate.service_estimate_id} style={estimateCardStyle}>
              <h3 style={estimateTitleStyle}>{estimate.service_type}</h3>
              <p style={estimateVehicleStyle}>
                {estimate.vehicle_make} {estimate.vehicle_model}
              </p>
              <p style={estimateAreaStyle}>{estimate.search_area}</p>
              <p style={estimatePriceStyle}>
                ${estimate.price_low.toFixed(2)} - ${estimate.price_high.toFixed(2)} {estimate.currency}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Shops List */}
      <div style={shopsSectionStyle}>
        <h2 style={sectionTitleStyle}>
          Available Shops ({filteredShops.length})
        </h2>

        {filteredShops.length > 0 ? (
          <div style={shopsGridStyle}>
            {filteredShops.map((shop) => (
              <div key={shop.shop_id} style={shopCardStyle}>
                <div style={shopHeaderStyle}>
                  <h3 style={shopNameStyle}>{shop.name}</h3>
                  <div style={ratingStyle}>
                    <span style={starStyle}>{renderStars(shop.average_rating)}</span>
                    <span style={reviewCountStyle}>({shop.review_count} reviews)</span>
                  </div>
                </div>

                <p style={addressStyle}>{shop.address}</p>
                <p style={localityStyle}>{shop.locality}</p>

                {shop.phone && (
                  <p style={contactStyle}>
                    <strong>Phone:</strong> {shop.phone}
                  </p>
                )}

                {shop.website_url && (
                  <a
                    href={shop.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={websiteStyle}
                  >
                    Visit Website →
                  </a>
                )}

                <div style={servicesSectionStyle}>
                  <h4 style={servicesTitleStyle}>Services & Prices</h4>
                  {(shop.ShopService || shop.services || []).map((service, index) => (
                    <div key={index} style={serviceItemStyle}>
                      <p style={serviceNameStyle}>
                        {service.ServiceType?.name || service.service_type}
                      </p>
                      <p style={servicePriceStyle}>
                        ${service.price_low?.toFixed(2) || 'N/A'} - ${service.price_high?.toFixed(2) || 'N/A'}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={noResultsStyle}>
            <p>No shops found matching your search criteria.</p>
          </div>
        )}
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

const controlsStyle = {
  display: 'flex',
  gap: '1rem',
  marginBottom: '2rem',
  flexWrap: 'wrap',
  alignItems: 'flex-end'
};

const searchGroupStyle = {
  flex: '1',
  minWidth: '250px'
};

const searchInputStyle = {
  width: '100%',
  padding: '0.75rem',
  border: '1px solid #d1d5db',
  borderRadius: '6px',
  fontSize: '1rem',
  boxSizing: 'border-box'
};

const filterGroupStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.5rem'
};

const labelStyle = {
  fontSize: '0.9rem',
  fontWeight: '500',
  color: '#374151'
};

const selectStyle = {
  padding: '0.75rem',
  border: '1px solid #d1d5db',
  borderRadius: '6px',
  fontSize: '1rem',
  minWidth: '150px'
};

const estimatesSectionStyle = {
  marginBottom: '3rem'
};

const sectionTitleStyle = {
  fontSize: '1.5rem',
  marginBottom: '1rem',
  color: '#1e293b',
  borderBottom: '2px solid #e2e8f0',
  paddingBottom: '0.5rem'
};

const estimatesGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
  gap: '1rem'
};

const estimateCardStyle = {
  backgroundColor: '#f0f9ff',
  padding: '1.5rem',
  borderRadius: '8px',
  border: '1px solid #bae6fd'
};

const estimateTitleStyle = {
  fontSize: '1.1rem',
  marginBottom: '0.5rem',
  color: '#0369a1',
  margin: '0 0 0.5rem 0'
};

const estimateVehicleStyle = {
  fontSize: '0.9rem',
  color: '#075985',
  margin: '0.25rem 0'
};

const estimateAreaStyle = {
  fontSize: '0.85rem',
  color: '#0c4a6e',
  margin: '0.25rem 0'
};

const estimatePriceStyle = {
  fontSize: '1.25rem',
  fontWeight: '600',
  color: '#0c4a6e',
  margin: '0.5rem 0 0 0'
};

const shopsSectionStyle = {
  marginBottom: '2rem'
};

const shopsGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
  gap: '1.5rem'
};

const shopCardStyle = {
  backgroundColor: 'white',
  padding: '1.5rem',
  borderRadius: '8px',
  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  border: '1px solid #e2e8f0'
};

const shopHeaderStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
  marginBottom: '0.75rem'
};

const shopNameStyle = {
  fontSize: '1.25rem',
  margin: 0,
  color: '#1e293b',
  flex: '1'
};

const ratingStyle = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-end',
  marginLeft: '1rem'
};

const starStyle = {
  fontSize: '1.25rem',
  color: '#f59e0b'
};

const reviewCountStyle = {
  fontSize: '0.8rem',
  color: '#64748b'
};

const addressStyle = {
  fontSize: '0.95rem',
  color: '#374151',
  marginBottom: '0.25rem',
  margin: '0.25rem 0'
};

const localityStyle = {
  fontSize: '0.9rem',
  color: '#64748b',
  marginBottom: '0.5rem',
  margin: '0.25rem 0'
};

const contactStyle = {
  fontSize: '0.9rem',
  color: '#374151',
  marginBottom: '0.5rem',
  margin: '0.25rem 0'
};

const websiteStyle = {
  display: 'inline-block',
  fontSize: '0.9rem',
  color: '#2563eb',
  textDecoration: 'none',
  marginBottom: '1rem'
};

const servicesSectionStyle = {
  marginTop: '1rem',
  paddingTop: '1rem',
  borderTop: '1px solid #e2e8f0'
};

const servicesTitleStyle = {
  fontSize: '1rem',
  marginBottom: '0.75rem',
  color: '#1e293b',
  margin: '0 0 0.75rem 0'
};

const serviceItemStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  padding: '0.5rem 0',
  borderBottom: '1px solid #f1f5f9'
};

const serviceNameStyle = {
  fontSize: '0.9rem',
  color: '#374151',
  margin: 0
};

const servicePriceStyle = {
  fontSize: '0.9rem',
  fontWeight: '600',
  color: '#059669',
  margin: 0
};

const noResultsStyle = {
  backgroundColor: 'white',
  padding: '3rem',
  borderRadius: '8px',
  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  border: '1px solid #e2e8f0',
  textAlign: 'center',
  color: '#64748b'
};

export default Shops;
