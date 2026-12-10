import { useState, useEffect } from 'react';
import { getShops } from '../api';
import * as s from '../styles';

// Live shop directory with the price ranges each shop quotes per service type.
// Shop data is public reference data, so this page looks the same signed in
// or out.
function Shops() {
  const [shops, setShops] = useState([]);
  const [locality, setLocality] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    const handle = setTimeout(() => {
      getShops(locality ? { locality } : {})
        .then((d) => { if (!cancelled) { setShops(Array.isArray(d) ? d : []); setLoading(false); } })
        .catch((err) => { if (!cancelled) { setError(err.message); setShops([]); setLoading(false); } });
    }, 250);
    return () => { cancelled = true; clearTimeout(handle); };
  }, [locality]);

  return (
    <div style={s.page}>
      <h1 style={s.title}>Shops</h1>
      <p style={s.lede}>Local shops, their ratings and the price ranges they quote.</p>

      <div style={{ margin: '1.25rem 0', maxWidth: '320px' }}>
        <label style={s.label} htmlFor="loc">Filter by town</label>
        <input id="loc" style={s.input} value={locality} placeholder="e.g. Chico"
          onChange={(e) => setLocality(e.target.value)} />
      </div>

      {error && (
        <div style={s.errorBox}>
          <strong>Could not load shops.</strong>
          <p style={{ margin: '0.4rem 0 0' }}>{error}</p>
        </div>
      )}

      {loading && <p style={s.muted}>Loading shops...</p>}
      {!loading && !error && shops.length === 0 && (
        <div style={s.emptyBox}><p style={{ margin: 0 }}>No shops match that town.</p></div>
      )}

      <div style={s.grid}>
        {shops.map((shop) => (
          <div key={shop.shop_id} style={s.card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', alignItems: 'flex-start' }}>
              <h2 style={s.cardTitle}>{shop.name}</h2>
              {shop.average_rating != null && (
                <span style={Number(shop.average_rating) >= 4 ? s.badgeGreen : s.badgeAmber}>
                  {Number(shop.average_rating).toFixed(1)}/5
                </span>
              )}
            </div>
            <p style={s.row}>{shop.address}</p>
            <p style={s.row}>{shop.phone || 'No phone listed'}</p>
            {shop.review_count != null && (
              <p style={{ ...s.row, ...s.muted }}>{shop.review_count} reviews</p>
            )}
            {(shop.ShopService || []).length > 0 && (
              <table style={{ ...s.table, marginTop: '0.75rem' }}>
                <tbody>
                  {shop.ShopService.map((ss) => (
                    <tr key={ss.service_type_id}>
                      <td style={{ ...s.td, padding: '0.4rem 0' }}>{ss.ServiceType?.name}</td>
                      <td style={{ ...s.td, padding: '0.4rem 0', textAlign: 'right' }}>
                        ${Number(ss.price_low).toFixed(0)}&ndash;${Number(ss.price_high).toFixed(0)}
                        <div style={s.muted}>{ss.price_kind}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {shop.website_url && (
              <p style={{ marginTop: '0.75rem', marginBottom: 0 }}>
                <a href={shop.website_url} target="_blank" rel="noreferrer" style={s.link}>Website &rarr;</a>
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default Shops;
