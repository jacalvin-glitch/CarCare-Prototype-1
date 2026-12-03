import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Vehicles
export const getVehicles = async () => {
  const response = await api.get('/vehicles');
  return response.data;
};

export const getVehicle = async (id) => {
  const response = await api.get(`/vehicles/${id}`);
  return response.data;
};

export const createVehicle = async (vehicleData) => {
  const response = await api.post('/vehicles', vehicleData);
  return response.data;
};

// Mileage
export const getMileageEntries = async (vehicleId) => {
  const params = vehicleId ? { vehicle_id: vehicleId } : {};
  const response = await api.get('/mileage', { params });
  return response.data;
};

export const createMileageEntry = async (entryData) => {
  const response = await api.post('/mileage', entryData);
  return response.data;
};

// Service Records
export const getServiceRecords = async (vehicleId) => {
  const params = vehicleId ? { vehicle_id: vehicleId } : {};
  const response = await api.get('/service', { params });
  return response.data;
};

export const createServiceRecord = async (recordData) => {
  const response = await api.post('/service', recordData);
  return response.data;
};

// Shops
export const getShops = async (filters = {}) => {
  const response = await api.get('/shops', { params: filters });
  return response.data;
};

export const getShop = async (id) => {
  const response = await api.get(`/shops/${id}`);
  return response.data;
};

export default api;
