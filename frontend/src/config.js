// Base URL of the API tier.
//
// Set VITE_API_URL in the environment. On AWS Amplify this goes in
// App settings > Environment variables; locally it goes in frontend/.env.
// Vite only exposes variables prefixed with VITE_, and it inlines them at
// BUILD time - so changing it in Amplify requires a redeploy, not a restart.
//
// The fallback is localhost, which is only useful in development. A deployed
// build without VITE_API_URL set will try to call the visitor's own machine,
// so the app warns about that in the console and on screen.
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export const API_URL_CONFIGURED = Boolean(import.meta.env.VITE_API_URL);

// Where the signed-in demo user is remembered between page loads.
export const AUTH_STORAGE_KEY = 'carcare.demo.user';
