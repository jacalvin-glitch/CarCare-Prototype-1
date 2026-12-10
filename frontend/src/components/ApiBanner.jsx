import { useEffect, useState } from 'react';
import { API_BASE_URL, API_URL_CONFIGURED } from '../config';
import { getHealth } from '../api';

// Makes a misconfigured deployment obvious instead of showing empty pages.
// If VITE_API_URL was not set at build time, or the API cannot be reached,
// this says so and names the URL it tried.
function ApiBanner() {
  const [state, setState] = useState('checking');

  useEffect(() => {
    let cancelled = false;
    getHealth()
      .then((h) => {
        if (cancelled) return;
        setState(h.supabase_configured ? 'ok' : 'no-supabase');
      })
      .catch(() => { if (!cancelled) setState('unreachable'); });
    return () => { cancelled = true; };
  }, []);

  if (state === 'checking' || state === 'ok') return null;

  const message = state === 'unreachable'
    ? `The API at ${API_BASE_URL} is not responding. On the free hosting tier it `
      + `sleeps after inactivity and takes about 50 seconds to wake - reload shortly. `
      + (API_URL_CONFIGURED ? '' : '(Using the built-in default API URL; VITE_API_URL was not set at build time.)')
    : 'The API is running but has no Supabase credentials, so it cannot read the database.';

  return (
    <div style={bar} role="status">
      <strong>Live data unavailable.</strong> {message}
    </div>
  );
}

const bar = {
  background: '#fef3c7',
  borderBottom: '1px solid #fcd34d',
  color: '#78350f',
  padding: '0.7rem 1rem',
  fontSize: '0.9rem',
  textAlign: 'center'
};

export default ApiBanner;
