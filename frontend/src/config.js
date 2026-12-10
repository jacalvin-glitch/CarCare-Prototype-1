// Base URL of the API tier.
//
// Preference order:
//   1. VITE_API_URL, if set at BUILD time (Vite inlines it; changing it needs
//      a rebuild, not a restart). Set this in Amplify under
//      App settings > Environment variables when you can.
//   2. localhost, when the page is served from localhost - local development.
//   3. The deployed API, for any other host.
//
// Step 3 exists because this AWS account's service control policy denies the
// Amplify API (amplify:ListApps and friends), so environment variables cannot
// be set from the CLI, and the console is subject to the same policy. Baking
// in the production default keeps the deployed build working without one.
// It is a public URL, not a secret - the credentials live on the API server.
const PRODUCTION_API_URL = 'https://carcare-prototype-1.onrender.com/api';
const LOCAL_API_URL = 'http://localhost:3000/api';

const isLocalhost =
  typeof window !== 'undefined' &&
  ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || (isLocalhost ? LOCAL_API_URL : PRODUCTION_API_URL);

// True when the URL came from configuration rather than the built-in default.
export const API_URL_CONFIGURED = Boolean(import.meta.env.VITE_API_URL);

// Where the signed-in demo user is remembered between page loads.
export const AUTH_STORAGE_KEY = 'carcare.demo.user';
