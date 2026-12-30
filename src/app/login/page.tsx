'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Palette, Check } from 'lucide-react';
import NtLogo from '@/components/NtLogo';
import { THEMES, useApp } from '@/lib/store';

export default function LoginPage() {
  const router = useRouter();
  const { state, setTheme, loginCandidate, loginAdmin } = useApp();

  const [mode, setMode] = useState<'candidate' | 'admin'>('candidate');
  const [openTheme, setOpenTheme] = useState(false);

  // Candidate Login state (4-digit OTP boxes + inline Verify)
  const [mobile, setMobile] = useState('');
  const [verified, setVerified] = useState(false);
  const [otpDigits, setOtpDigits] = useState(['', '', '', '']);
  const [candMsg, setCandMsg] = useState('');
  const [candErr, setCandErr] = useState('');
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Admin Login state
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [adminErr, setAdminErr] = useState('');

  const handleVerifyMobile = () => {
    setCandErr('');
    setCandMsg('');
    const clean = mobile.replace(/\D/g, '').slice(-10);
    if (clean.length !== 10) {
      setCandErr('Enter a valid 10-digit registered mobile number.');
      return;
    }
    const found = state.candidates.find((c) => c.mobile === clean && c.status === 'Active');
    if (!found) {
      setCandErr('Mobile number not registered. Ask Admin to add your account.');
      return;
    }
    setVerified(true);
    setCandMsg(`Demo OTP sent to ${clean}: 4829`);
    setTimeout(() => otpRefs.current[0]?.focus(), 50);
  };

  const handleOtpChange = (idx: number, val: string) => {
    const digit = val.replace(/\D/g, '').slice(-1);
    const next = [...otpDigits];
    next[idx] = digit;
    setOtpDigits(next);
    setCandErr('');
    if (digit && idx < 3) {
      otpRefs.current[idx + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    }
  };

  const handleCandidateSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!verified) return;
    const code = otpDigits.join('');
    if (code.length !== 4) {
      setCandErr('Enter all 4 OTP digits (demo: 4829).');
      return;
    }
    const ok = loginCandidate(mobile);
    if (ok) {
      router.push('/candidate');
    } else {
      setCandErr('Unable to sign in with this mobile number.');
    }
  };

  const handleAdminSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setAdminErr('');
    if (loginAdmin(username, password)) {
      router.push('/admin');
    } else {
      setAdminErr('Wrong username or password.');
    }
  };

  const otpComplete = verified && otpDigits.every((d) => d.length === 1);

  return (
    <div className="auth-stage">
      {/* Top Bar subtle controls */}
      <div
        style={{
          position: 'fixed',
          top: 18,
          left: 20,
          right: 20,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          pointerEvents: 'none',
          zIndex: 30,
        }}
      >
        <Link href="/" className="btn btn-surface btn-sm" style={{ pointerEvents: 'auto' }}>
          &larr; Overview
        </Link>
        <div className="theme-wrap" style={{ pointerEvents: 'auto' }}>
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
                  </span>
                  {state.theme === t.id && <Check size={14} style={{ color: 'var(--ac)' }} />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Exact Centered Warm-Stone Card */}
      <main className="auth-card fade-up">
        <NtLogo
          size={46}
          onClick={() => setMode((m) => (m === 'candidate' ? 'admin' : 'candidate'))}
        />

        {mode === 'candidate' ? (
          <div>
            <h1 className="auth-title">Candidate login</h1>
            <p className="auth-sub">
              Sign in to NT TalentBridge to view your duty and mark attendance.
            </p>

            <form onSubmit={handleCandidateSignIn} noValidate>
              <div style={{ marginBottom: 18 }}>
                <label className="field-label" htmlFor="cand-mobile-inp">Mobile number</label>
                <div className="pill-input-wrap">
                  <input
                    id="cand-mobile-inp"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="Enter mobile number"
                    value={mobile}
                    onChange={(e) => {
                      setMobile(e.target.value);
                      setVerified(false);
                      setCandErr('');
                      setCandMsg('');
                    }}
                  />
                  <button
                    type="button"
                    className="inline-pill-btn"
                    onClick={handleVerifyMobile}
                  >
                    {verified ? 'Verified' : 'Verify'}
                  </button>
                </div>
              </div>

              <div style={{ marginBottom: 8 }}>
                <span className="field-label">Enter OTP</span>
                <div className="otp-grid">
                  {otpDigits.map((d, idx) => (
                    <input
                      key={idx}
                      ref={(el) => { otpRefs.current[idx] = el; }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      aria-label={`OTP digit ${idx + 1}`}
                      className="otp-box"
                      disabled={!verified}
                      value={d}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    />
                  ))}
                </div>
              </div>

              {candMsg && (
                <div style={{ fontSize: 12.5, color: 'var(--ok)', fontWeight: 600, marginBottom: 12 }}>
                  {candMsg}
                </div>
              )}
              {candErr && (
                <div style={{ fontSize: 13, color: 'var(--bad)', fontWeight: 600, marginBottom: 12, textAlign: 'center' }}>
                  {candErr}
                </div>
              )}

              <button type="submit" className="btn-full-pill" disabled={!otpComplete}>
                Sign in
              </button>
            </form>

            <div style={{ textAlign: 'center', marginTop: 18 }}>
              <button
                type="button"
                className="link-under"
                onClick={() => { setMode('admin'); setAdminErr(''); }}
              >
                Admin login
              </button>
            </div>

            {/* Subtle Demo Helper */}
            <div style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-surface btn-sm"
                style={{ fontSize: 12, padding: '5px 11px' }}
                onClick={() => {
                  setMobile('9811240512');
                  setVerified(true);
                  setOtpDigits(['4', '8', '2', '9']);
                  setCandErr('');
                  setCandMsg('Demo filled: Rahul Sharma (OTP 4829)');
                }}
              >
                Demo: Rahul (9811240512)
              </button>
              <button
                type="button"
                className="btn btn-surface btn-sm"
                style={{ fontSize: 12, padding: '5px 11px' }}
                onClick={() => {
                  setMobile('9820411930');
                  setVerified(true);
                  setOtpDigits(['4', '8', '2', '9']);
                  setCandErr('');
                  setCandMsg('Demo filled: Priya Nair (OTP 4829)');
                }}
              >
                Demo: Priya (9820411930)
              </button>
            </div>
          </div>
        ) : (
          <div>
            <h1 className="auth-title">Admin login</h1>
            <p className="auth-sub">Manage staff, duties and attendance.</p>

            <form onSubmit={handleAdminSignIn} noValidate>
              <div style={{ marginBottom: 16 }}>
                <label className="field-label" htmlFor="adm-user">Username</label>
                <div className="pill-input-wrap">
                  <input
                    id="adm-user"
                    type="text"
                    placeholder="Enter username"
                    autoComplete="username"
                    value={username}
                    onChange={(e) => { setUsername(e.target.value); setAdminErr(''); }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: 22 }}>
                <label className="field-label" htmlFor="adm-pass">Password</label>
                <div className="pill-input-wrap">
                  <input
                    id="adm-pass"
                    type={showPass ? 'text' : 'password'}
                    placeholder="Enter password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); setAdminErr(''); }}
                  />
                  <button
                    type="button"
                    className="inline-pill-btn"
                    onClick={() => setShowPass((v) => !v)}
                  >
                    {showPass ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <button type="submit" className="btn-full-pill">
                Sign in
              </button>
            </form>

            {adminErr && (
              <div style={{ fontSize: 13.5, color: 'var(--bad)', fontWeight: 600, marginTop: 14, textAlign: 'center' }}>
                {adminErr}
              </div>
            )}

            <div style={{ textAlign: 'center', marginTop: 18 }}>
              <button
                type="button"
                className="link-under"
                onClick={() => { setMode('candidate'); setCandErr(''); }}
              >
                Back to candidate login
              </button>
            </div>

            <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'center' }}>
              <button
                type="button"
                className="btn btn-surface btn-sm"
                style={{ fontSize: 12, padding: '5px 12px' }}
                onClick={() => { setUsername('admin'); setPassword('admin@123'); setAdminErr(''); }}
              >
                Auto-fill Demo (admin / admin@123)
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
