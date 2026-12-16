'use client';

import Link from 'next/link';

export default function AuthLayout({ theme = 'sage', children }) {
  return (
    <div
      className="auth-shell antialiased"
      data-theme={theme}
      style={{
        minHeight: '100dvh',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        background: 'var(--bg, #f6f4ee)',
        color: 'var(--ink, #1c2b22)',
      }}
    >
      {/* Left Panel: Editorial Brand & Animated Book Artwork */}
      <aside
        className="auth-brand-panel"
        style={{
          background: 'var(--accent, #1f3d2b)',
          color: '#f6f4ee',
          padding: '40px 48px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 700, fontSize: '1.25rem', letterSpacing: '0.02em' }}>
          <span style={{ display: 'inline-grid', placeItems: 'center', width: '32px', height: '32px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.25)' }}>K</span>
          <span>KALVI.</span>
        </div>

        <div style={{ display: 'grid', placeItems: 'center', padding: '32px 0' }} aria-hidden="true">
          <div className="hero-art" style={{ position: 'relative', transform: 'scale(1.05)' }}>
            <span className="orbit o1" />
            <span className="orbit o2" />
            <span className="spark s1">✦</span>
            <span className="spark s2">✧</span>
            <div className="book-art">
              <i />
              <i />
              <i />
              <div className="openbook">✦<span /></div>
            </div>
          </div>
        </div>

        <div style={{ maxWidth: '420px' }}>
          <h2 style={{ fontSize: '2rem', lineHeight: 1.15, marginBottom: '12px', color: '#ffffff' }}>
            Knowledge begins with a purpose.
          </h2>
          <p style={{ opacity: 0.9, fontSize: '1rem', marginBottom: '8px' }}>
            Create. Teach. Inspire.
          </p>
          <p style={{ opacity: 0.75, fontSize: '0.92rem', lineHeight: 1.5, marginBottom: '24px' }}>
            Manage your educational content and empower the next generation of learners.
          </p>
          <div style={{ fontSize: '0.8rem', opacity: 0.65, letterSpacing: '0.03em' }}>
            KALVI · Learning Management Platform
          </div>
        </div>
      </aside>

      {/* Right Panel: Centered Form */}
      <main
        className="auth-form-panel"
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '32px 24px',
          position: 'relative',
        }}
      >
        <div style={{ width: '100%', maxWidth: '440px' }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '20px' }}>
            <Link href="/" className="text-link" style={{ fontSize: '0.9rem' }}>
              ← Back to home
            </Link>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
