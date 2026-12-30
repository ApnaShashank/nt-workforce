'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Palette, Check, LogIn, ShieldCheck, Smartphone } from 'lucide-react';
import { THEMES, useApp } from '@/lib/store';

export default function Navbar() {
  const pathname = usePathname() || '/';
  const { state, setTheme } = useApp();
  const [openTheme, setOpenTheme] = useState(false);
  const popRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (popRef.current && !popRef.current.contains(e.target as Node)) {
        setOpenTheme(false);
      }
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const isActive = (target: string) =>
    target === '/' ? pathname === '/' : pathname.startsWith(target);

  return (
    <header className="site-nav">
      <div className="site-nav-inner">
        <Link href="/" className="brand-link">
          <span className="brand-badge font-display">NT</span>
          <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.12 }}>
            <span style={{ fontSize: 15, fontWeight: 800 }}>NT Workforce</span>
            <span style={{ fontSize: 11, color: 'var(--ink-3)', fontWeight: 600 }}>TalentBridge</span>
          </span>
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          <Link href="/" className={`nav-link ${isActive('/') ? 'nav-link-active' : ''}`}>
            Home
          </Link>
          <Link href="/#workflow" className="nav-link">
            How It Works
          </Link>
          <Link href="/#features" className="nav-link">
            Features
          </Link>
          <Link href="/candidate" className={`nav-link ${isActive('/candidate') ? 'nav-link-active' : ''}`}>
            Candidate App
          </Link>
          <Link href="/admin" className={`nav-link ${isActive('/admin') ? 'nav-link-active' : ''}`}>
            Admin Panel
          </Link>
        </nav>

        <div className="nav-right">
          <div className="theme-wrap" ref={popRef}>
            <button
              type="button"
              className="icon-circle"
              aria-label="Change color theme"
              title="Change color theme"
              onClick={() => setOpenTheme((v) => !v)}
            >
              <Palette size={17} />
            </button>
            {openTheme && (
              <div className="theme-menu" role="menu" aria-label="Select color theme">
                <div style={{ padding: '6px 10px 4px', fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--ink-3)' }}>
                  Color Theme
                </div>
                {THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={state.theme === t.id}
                    className={`theme-option ${state.theme === t.id ? 'active' : ''}`}
                    onClick={() => {
                      setTheme(t.id);
                      setOpenTheme(false);
                    }}
                  >
                    <span className="theme-dot" style={{ background: t.swatch }}>
                      <span className="theme-dot-inner" style={{ background: t.accent }} />
                    </span>
                    <span style={{ flex: 1 }}>
                      <span style={{ display: 'block', fontSize: 13, fontWeight: 700 }}>{t.name}</span>
                      <span style={{ display: 'block', fontSize: 11.5, color: 'var(--ink-3)' }}>{t.desc}</span>
                    </span>
                    {state.theme === t.id && <Check size={15} style={{ color: 'var(--accent)' }} />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {state.isAdminLoggedIn && !pathname.startsWith('/admin') ? (
            <Link href="/admin" className="btn btn-dark btn-sm">
              <ShieldCheck size={15} /> Admin
            </Link>
          ) : state.loggedCandidateId && !pathname.startsWith('/candidate') ? (
            <Link href="/candidate" className="btn btn-accent btn-sm">
              <Smartphone size={15} /> My App
            </Link>
          ) : (
            <Link href="/login" className="btn btn-dark btn-sm">
              <LogIn size={15} /> Login
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
