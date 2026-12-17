import { useEffect, useState } from 'react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';
const APP_NAME = import.meta.env.VITE_APP_NAME || 'CampusNotes';

function App() {
  const [health, setHealth] = useState({ status: 'checking', message: 'Checking API connection...' });

  useEffect(() => {
    let active = true;

    async function checkApiHealth() {
      try {
        const response = await fetch(`${API_BASE_URL}/health`);
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const payload = await response.json();
        if (active) {
          setHealth({
            status: 'connected',
            message: payload.message || 'API connected',
          });
        }
      } catch (error) {
        if (active) {
          setHealth({
            status: 'disconnected',
            message: error.message || 'Unable to reach API',
          });
        }
      }
    }

    checkApiHealth();

    return () => {
      active = false;
    };
  }, []);

  const badgeColors = {
    checking: { bg: '#eff6ff', text: '#1d4ed8', border: '#bfdbfe' },
    connected: { bg: '#ecfdf5', text: '#047857', border: '#a7f3d0' },
    disconnected: { bg: '#fef2f2', text: '#b91c1c', border: '#fecaca' },
  }[health.status];

  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        padding: '2rem',
      }}
    >
      <section
        style={{
          maxWidth: '34rem',
          width: '100%',
          backgroundColor: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: '0.875rem',
          padding: '2rem',
          boxShadow: '0 1px 3px rgba(15, 23, 42, 0.06)',
        }}
      >
        <p
          style={{
            margin: 0,
            fontSize: '0.75rem',
            fontWeight: 600,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: '#4f46e5',
          }}
        >
          Phase 1 · Project Foundation
        </p>
        <h1 style={{ margin: '0.5rem 0 0.75rem', fontSize: '1.75rem', fontWeight: 700 }}>
          {APP_NAME}
        </h1>
        <p style={{ margin: '0 0 1.5rem', color: '#475569', lineHeight: 1.6 }}>
          Teacher–Student Notes Management System monorepo foundation is initialized and ready for
          database, authentication, and domain modules.
        </p>

        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.5rem 0.875rem',
            borderRadius: '9999px',
            fontSize: '0.875rem',
            fontWeight: 500,
            backgroundColor: badgeColors.bg,
            color: badgeColors.text,
            border: `1px solid ${badgeColors.border}`,
          }}
        >
          <span>API Status:</span>
          <span>{health.message}</span>
        </div>
      </section>
    </main>
  );
}

export default App;
