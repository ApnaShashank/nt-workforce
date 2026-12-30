'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Palette, Check } from 'lucide-react';
import NtLogo from '@/components/NtLogo';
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
    <header className="topbar">
      <div className="topbar-inner">
        <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
          <NtLogo size={36} />
          <span style={{ fontWeight: 700, fontSize: 16, letterSpacing: '-0.02em' }}>NT TalentBridge</span>
        </Link>

        <nav className="nav-pills" aria-label="Primary navigation">
          <Link href="/" className={`nav-pill ${isActive('/') ? 'active' : ''}`}>Overview</Link>
          <Link href="/candidate" className={`nav-pill ${isActive('/candidate') ? 'active' : ''}`}>Candidate App</Link>
          <Link href="/admin" className={`nav-pill ${isActive('/admin') ? 'active' : ''}`}>Admin Panel</Link>
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div className="theme-wrap" ref={popRef}>
            <button
              type="button"
              className="icon-btn"
              aria-label="Change color theme"
              onClick={() => setOpenTheme((v) => !v)}
            >
              <Palette size={16} />
            </button>
            {openTheme && (
              <div className="theme-menu" role="menu">
                {THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className={`theme-option ${state.theme === t.id ? 'active' : ''}`}
                    onClick={() => { setTheme(t.id); setOpenTheme(false); }}
                  >
                    <span className="theme-dot" style={{ background: t.swatch }}>
                      <span className="theme-dot-inner" style={{ background: t.accent }} />
                    </span>
                    <span style={{ flex: 1 }}>
                      <strong style={{ display: 'block', fontSize: 13 }}>{t.name}</strong>
                      <span style={{ display: 'block', fontSize: 11, color: 'var(--mu)' }}>{t.desc}</span>
                    </span>
                    {state.theme === t.id && <Check size={14} style={{ color: 'var(--ac)' }} />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <Link href="/login" className="btn btn-dark btn-sm">Login</Link>
        </div>
      </div>
    </header>
  );
}
