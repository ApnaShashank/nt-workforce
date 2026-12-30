'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Palette, Check, LogIn } from 'lucide-react';
import { THEMES, useApp } from '@/lib/store';

export default function Navbar() {
  const pathname = usePathname() || '/';
  const { state, setTheme } = useApp();
  const [openTheme, setOpenTheme] = useState(false);
  const popRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (popRef.current && !popRef.current.contains(e.target as Node)) setOpenTheme(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const isActive = (target: string) =>
    target === '/' ? pathname === '/' : pathname.startsWith(target);

  return (
    <header className="nav-bar">
      <div className="nav-inner">
        <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
          <span className="brand-mark">NT</span>
          <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
            <strong style={{ fontSize: 15, letterSpacing: '-0.01em' }}>NT TalentBridge</strong>
            <span style={{ fontSize: 11, color: 'var(--ink-3)', fontWeight: 500 }}>Workforce Ops</span>
          </span>
        </Link>

        <nav className="nav-tabs" aria-label="Main navigation">
          <Link href="/" className={`nav-tab ${isActive('/') ? 'active' : ''}`}>Overview</Link>
          <Link href="/candidate" className={`nav-tab ${isActive('/candidate') ? 'active' : ''}`}>Candidate App</Link>
          <Link href="/admin" className={`nav-tab ${isActive('/admin') ? 'active' : ''}`}>Admin Panel</Link>
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div className="theme-wrap" ref={popRef}>
            <button
              type="button"
              className="icon-btn"
              aria-label="Switch color theme"
              title="Switch color theme"
              onClick={() => setOpenTheme((v) => !v)}
            >
              <Palette size={17} />
            </button>
            {openTheme && (
              <div className="theme-menu" role="menu">
                <div style={{ padding: '4px 8px', fontSize: 11, fontWeight: 700, color: 'var(--ink-3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Theme
                </div>
                {THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className={`theme-opt ${state.theme === t.id ? 'active' : ''}`}
                    onClick={() => { setTheme(t.id); setOpenTheme(false); }}
                  >
                    <span className="theme-swatch" style={{ background: t.swatch }}>
                      <span style={{ width: 10, height: 10, borderRadius: 999, background: t.accent }} />
                    </span>
                    <span style={{ flex: 1 }}>
                      <strong style={{ display: 'block', fontSize: 13 }}>{t.name}</strong>
                      <span style={{ display: 'block', fontSize: 11, color: 'var(--ink-3)' }}>{t.desc}</span>
                    </span>
                    {state.theme === t.id && <Check size={14} style={{ color: 'var(--primary)' }} />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <Link href="/login" className="btn btn-primary btn-sm">
            <LogIn size={15} /> Login
          </Link>
        </div>
      </div>
    </header>
  );
}
