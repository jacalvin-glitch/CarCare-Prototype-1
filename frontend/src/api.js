import axios from 'axios';
import { API_BASE_URL, AUTH_STORAGE_KEY } from './config';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' }
});

// Attach the signed-in demo user to every request. The server resolves this
// into a role and scopes the data; the client never decides what it may see.
api.interceptors.request.use((config) => {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (raw) {
      const user = JSON.parse(raw);
      if (user && user.user_id) config.headers['X-User-Id'] = user.user_id;
    }
  } catch {
    // localStorage unavailable or holding junk - continue anonymously.
  }
  return config;
});

// Turn axios errors into something a page can show a user.
function describe(error) {
  if (error.response) {
    const body = error.response.data;
    return new Error((body && (body.error || body.message)) || `Request failed (${error.response.status})`);
  }
  if (error.request) {
    return new Error(
      `Could not reach the API at ${API_BASE_URL}. ` +
      'Check that VITE_API_URL points at the deployed API and that the API is running.'
    );
  }
  return error;
}

async function unwrap(promise) {
  try {
    const response = await promise;
    return response.data;
  } catch (error) {
    throw describe(error);
  }
}

// Users / session
export const getUsers = () => unwrap(api.get('/users'));
export const getMe = () => unwrap(api.get('/users/me'));

// Vehicles
export const getVehicles = (params = {}) => unwrap(api.get('/vehicles', { params }));
export const getVehicle = (id) => unwrap(api.get(`/vehicles/${id}`));
export const createVehicle = (data) => unwrap(api.post('/vehicles', data));
export const archiveVehicle = (id, unarchive = false) =>
  unwrap(api.patch(`/vehicles/${id}/archive`, { unarchive }));

// Mileage
export const getMileageEntries = (vehicleId) =>
  unwrap(api.get('/mileage', { params: vehicleId ? { vehicle_id: vehicleId } : {} }));
export const createMileageEntry = (data) => unwrap(api.post('/mileage', data));

// Service
export const getServiceRecords = (vehicleId) =>
  unwrap(api.get('/service', { params: vehicleId ? { vehicle_id: vehicleId } : {} }));
export const createServiceRecord = (data) => unwrap(api.post('/service', data));
export const getServiceTypes = () => unwrap(api.get('/service/types/all'));

// Maintenance
export const getMaintenance = (params = {}) => unwrap(api.get('/maintenance', { params }));

// Shops
export const getShops = (filters = {}) => unwrap(api.get('/shops', { params: filters }));
export const getShop = (id) => unwrap(api.get(`/shops/${id}`));

// Health
export const getHealth = () => unwrap(api.get('/health'));

export default api;
