'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import SignOutButton from './SignOutButton';

const adminNav = [
  ['/admin', '⌂', 'Overview'],
  ['/admin/questions', '▤', 'Questions'],
  ['/admin/quizzes', '◎', 'Quizzes'],
  ['/admin/books', '▥', 'Digital Library'],
  ['/admin/thirukkural', '❋', 'Thirukkural'],
  ['/admin/import-export', '⇄', 'Import / Export'],
  ['/admin/users', '☺', 'Users & Roles'],
  ['/admin/settings', '⚙', 'Settings'],
  ['/admin/audit-logs', '✎', 'Audit Logs'],
];

const themes = [
  ['sage', 'Sage & ivory'],
  ['dark', 'Midnight black'],
  ['red', 'Terracotta red'],
  ['blue', 'Ocean blue'],
  ['yellow', 'Golden yellow'],
];

export default function AdminShell({ title, eyebrow = 'ADMIN PORTAL', children }) {
  const pathname = usePathname();
  const [theme, setTheme] = useState('sage');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('kalvi-theme');
      if (themes.some(([id]) => id === saved)) setTheme(saved);
    } catch {}
  }, []);

  function changeTheme(t) {
    setTheme(t);
    try {
      localStorage.setItem('kalvi-theme', t);
    } catch {}
  }

  return (
    <div className="shell antialiased" data-theme={theme}>
      <aside className="sidebar">
        <Link href="/" className="brand" style={{ textDecoration: 'none' }}>
          <span className="logo">K</span>
          <span>KALVI<small>ADMIN PORTAL</small></span>
        </Link>
        <div className="nav-label">MANAGEMENT</div>
        <nav>
          {adminNav.map(([href, icon, label]) => (
            <Link
              key={href}
              href={href}
              className={pathname === href ? 'selected' : ''}
              style={{ textDecoration: 'none' }}
            >
              <span>{icon}</span>
              {label}
            </Link>
          ))}
        </nav>
        <div className="side-foot">
          <div className="avatar">A</div>
          <div>
            <strong>Owner / Admin</strong>
            <Link href="/">Public Site ↗</Link>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <span className="eyebrow">{eyebrow}</span>
            <h1>{title}</h1>
          </div>
          <div className="header-actions">
            <label className="theme-control">
              <span>Appearance</span>
              <select aria-label="Choose color theme" value={theme} onChange={(e) => changeTheme(e.target.value)}>
                {themes.map(([id, label]) => (
                  <option key={id} value={id}>{label}</option>
                ))}
              </select>
            </label>
            <SignOutButton />
          </div>
        </header>
        <div className="page">{children}</div>
      </main>
    </div>
  );
}
