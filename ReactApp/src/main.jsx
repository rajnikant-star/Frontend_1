import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

function Product(props) {
  const styles = {
    card: {
      maxWidth: '340px',
      margin: '40px auto',
      padding: '24px',
      borderRadius: '12px',
      background: 'linear-gradient(145deg, #101828 0%, #1d2939 100%)',
      border: '2px solid #d4af37',
      boxShadow: '0 10px 25px rgba(0, 0, 0, 0.6), 0 0 15px rgba(212, 175, 55, 0.25)',
      textAlign: 'center',
      color: '#f4e4bc',
    },
    image: {
      width: '200px',
      borderRadius: '8px',
      border: '2px solid #b8860b',
      boxShadow: '0 6px 16px rgba(0, 0, 0, 0.7)',
      marginBottom: '18px',
    },
    title: {
      fontFamily: "'Cinzel', Georgia, serif",
      fontSize: '1.45rem',
      fontWeight: '700',
      color: '#f5d061',
      textShadow: '0 2px 6px rgba(245, 208, 97, 0.35)',
      letterSpacing: '0.5px',
      margin: '0 0 12px 0',
      lineHeight: '1.3',
    },
    divider: {
      height: '1px',
      width: '70%',
      margin: '0 auto 14px auto',
      background: 'linear-gradient(90deg, transparent, #d4af37, transparent)',
    },
    description: {
      fontFamily: "'Crimson Text', Georgia, serif",
      fontSize: '1.15rem',
      lineHeight: '1.6',
      color: '#e8dcc4',
      backgroundColor: 'rgba(244, 228, 188, 0.07)',
      padding: '12px 14px',
      borderRadius: '8px',
      borderLeft: '3px solid #d4af37',
      margin: '0',
      fontStyle: 'italic',
    },
  };

  return (
    <div style={styles.card}>
      <img
        src="https://images.unsplash.com/photo-1756443110105-3badce171bcc?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D"
        alt={props.name}
        style={styles.image}
      />

      <h1 style={styles.title}>{props.name}</h1>
      <div style={styles.divider}></div>
      <p style={styles.description}>{props.description}</p>
    </div>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Product
      name="Harry Potter and the Philosopher's Stone"
      description="First book in the Harry Potter series by J.K. Rowling."
    />
  </StrictMode>
);
