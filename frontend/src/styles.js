// Shared inline-style objects, so each page does not redeclare its own.
export const page = { padding: '2rem', maxWidth: '1280px', margin: '0 auto' };
export const title = { fontSize: '1.9rem', margin: 0, color: '#1e293b' };
export const lede = { color: '#475569', marginTop: '0.4rem', maxWidth: '70ch' };
export const muted = { color: '#64748b', fontSize: '0.9rem' };
export const header = {
  display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end',
  gap: '1rem', flexWrap: 'wrap', marginBottom: '1.5rem'
};
export const grid = {
  display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '1.25rem'
};
export const card = {
  background: 'white', padding: '1.25rem', borderRadius: '8px',
  boxShadow: '0 1px 3px rgba(0,0,0,0.07)', border: '1px solid #e2e8f0'
};
export const cardTitle = { fontSize: '1.15rem', margin: '0 0 0.5rem', color: '#1e293b' };
export const row = { fontSize: '0.92rem', color: '#475569', margin: '0.2rem 0' };
export const button = {
  background: '#2563eb', color: 'white', padding: '0.6rem 1.1rem', borderRadius: '6px',
  textDecoration: 'none', fontWeight: 500, border: 'none', cursor: 'pointer', font: 'inherit',
  fontSize: '0.95rem', display: 'inline-block'
};
export const buttonSecondary = {
  ...button, background: 'white', color: '#334155', border: '1px solid #cbd5e1'
};
export const buttonDanger = { ...buttonSecondary, color: '#b91c1c', borderColor: '#fecaca' };
export const link = { color: '#2563eb', textDecoration: 'none', fontWeight: 500 };
export const badgeBase = {
  fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase',
  padding: '0.18rem 0.5rem', borderRadius: '999px', display: 'inline-block'
};
export const badge = { ...badgeBase, background: '#dbeafe', color: '#1e40af' };
export const badgeGreen = { ...badgeBase, background: '#dcfce7', color: '#166534' };
export const badgeAmber = { ...badgeBase, background: '#fef3c7', color: '#92400e' };
export const badgeRed = { ...badgeBase, background: '#fee2e2', color: '#991b1b' };
export const badgeGray = { ...badgeBase, background: '#f1f5f9', color: '#475569' };
export const errorBox = {
  padding: '1rem', background: '#fef2f2', border: '1px solid #fecaca',
  borderRadius: '6px', color: '#991b1b', marginBottom: '1.25rem'
};
export const infoBox = {
  padding: '1rem', background: '#eff6ff', border: '1px solid #bfdbfe',
  borderRadius: '6px', color: '#1e3a8a', marginBottom: '1.25rem'
};
export const emptyBox = {
  padding: '2rem', background: '#f8fafc', border: '1px dashed #cbd5e1',
  borderRadius: '8px', color: '#475569', textAlign: 'center'
};
export const table = { width: '100%', borderCollapse: 'collapse', background: 'white' };
export const th = {
  textAlign: 'left', padding: '0.7rem 0.75rem', borderBottom: '2px solid #e2e8f0',
  fontSize: '0.8rem', textTransform: 'uppercase', color: '#64748b', letterSpacing: '0.03em'
};
export const td = {
  padding: '0.7rem 0.75rem', borderBottom: '1px solid #f1f5f9',
  fontSize: '0.92rem', color: '#334155'
};
export const label = {
  display: 'block', fontSize: '0.88rem', fontWeight: 600,
  color: '#334155', marginBottom: '0.3rem'
};
export const input = {
  width: '100%', padding: '0.55rem 0.7rem', borderRadius: '6px',
  border: '1px solid #cbd5e1', fontSize: '0.95rem', font: 'inherit', boxSizing: 'border-box'
};
export const field = { marginBottom: '1rem' };
export const formGrid = {
  display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0 1rem'
};

// "an employee", "an owner", "a guest" - pick the article from the word so the
// role text does not read "as a employee".
export function withArticle(word) {
  if (!word) return word;
  const article = /^[aeiou]/i.test(word) ? 'an' : 'a';
  return `${article} ${word}`;
}
