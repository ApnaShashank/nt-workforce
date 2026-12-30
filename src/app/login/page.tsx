'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Smartphone, ShieldCheck, ArrowRight, KeyRound, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import Navbar from '@/components/Navbar';
import StickerCrew from '@/components/StickerCrew';
import { useApp } from '@/lib/store';

export default function LoginPage() {
  const router = useRouter();
  const { state, loginCandidate, loginAdmin } = useApp();

  // Candidate OTP Login state
  const [mobile, setMobile] = useState('9811240512');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('482910');
  const [candErr, setCandErr] = useState('');

  // Admin Login state
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [adminErr, setAdminErr] = useState('');

  const handleCandidateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCandErr('');
    const clean = mobile.replace(/\D/g, '');
    if (clean.length !== 10) {
      setCandErr('Enter a valid 10-digit registered mobile number.');
      return;
    }
    const exists = state.candidates.find((c) => c.mobile === clean && c.status === 'Active');
    if (!exists) {
      setCandErr('Mobile number not found. Only admin-created accounts can log in.');
      return;
    }
    if (!otpSent) {
      setOtpSent(true);
      return;
    }
    if (otp.trim().length !== 6) {
      setCandErr('Enter the 6-digit OTP (demo: 482910).');
      return;
    }
    const ok = loginCandidate(clean);
    if (ok) {
      router.push('/candidate');
    } else {
      setCandErr('Unable to sign in. Check mobile status in Admin Panel.');
    }
  };

  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAdminErr('');
    const ok = loginAdmin(username, password);
    if (ok) {
      router.push('/admin');
    } else {
      setAdminErr('Invalid credentials. Use username "admin" and password "admin@123".');
    }
  };

  return (
    <>
      <Navbar />
      <div className="login-shell">
        {/* Left: Playful Cartoon Sticker Welcome (ref2.jpg inspired) */}
        <div className="login-visual">
          <div>
            <Link href="/" className="btn btn-surface btn-sm" style={{ marginBottom: 24 }}>
              <ArrowLeft size={14} /> Back to Home
            </Link>
            <h1
              className="font-display"
              style={{
                margin: '8px 0 12px',
                fontSize: 'clamp(42px, 5vw, 64px)',
                fontWeight: 800,
                letterSpacing: '-0.05em',
                lineHeight: 0.98,
              }}
            >
              NT Workforce
            </h1>
            <p style={{ margin: 0, fontSize: 16, color: 'var(--ink-2)', maxWidth: 420 }}>
              One simple sign-in portal for exam-centre staff &amp; central operations admins.
              Saved securely on your device during this demo.
            </p>
          </div>

          <div style={{ margin: '28px 0' }}>
            <StickerCrew />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <span className="pill pill-neutral">Invigilators</span>
            <span className="pill pill-neutral">IT Support</span>
            <span className="pill pill-neutral">Server Managers</span>
            <span className="pill pill-neutral">CCTV Executives</span>
          </div>
        </div>

        {/* Right: BOTH Logins Stacked — Candidate on Top, Admin Panel Below */}
        <div className="login-form-side">
          <div className="login-stack">
            {/* 1. Candidate Login Card */}
            <section className="card fade-up" aria-labelledby="cand-login-h">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                <span style={{ width: 42, height: 42, borderRadius: 14, background: 'var(--accent-soft)', color: 'var(--accent)', display: 'grid', placeItems: 'center' }}>
                  <Smartphone size={20} />
                </span>
                <div>
                  <h2 id="cand-login-h" className="font-display" style={{ margin: 0, fontSize: 20 }}>Candidate Login</h2>
                  <p style={{ margin: 0, fontSize: 12.5, color: 'var(--ink-3)' }}>Registered mobile number + OTP</p>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
                <button
                  type="button"
                  className="btn btn-surface btn-sm"
                  onClick={() => { setMobile('9811240512'); setOtpSent(true); setCandErr(''); }}
                >
                  Rahul (9811240512)
                </button>
                <button
                  type="button"
                  className="btn btn-surface btn-sm"
                  onClick={() => { setMobile('9820411930'); setOtpSent(true); setCandErr(''); }}
                >
                  Priya (9820411930)
                </button>
                <button
                  type="button"
                  className="btn btn-surface btn-sm"
                  onClick={() => { setMobile('9711839201'); setOtpSent(true); setCandErr(''); }}
                >
                  Vikram (9711839201)
                </button>
              </div>

              <form onSubmit={handleCandidateSubmit} noValidate>
                <div className="field">
                  <label htmlFor="cand-mobile">Mobile Number</label>
                  <input
                    id="cand-mobile"
                    type="tel"
                    maxLength={10}
                    className="input"
                    placeholder="10-digit registered mobile"
                    value={mobile}
                    onChange={(e) => { setMobile(e.target.value); setCandErr(''); }}
                  />
                </div>

                {otpSent && (
                  <div className="field">
                    <label htmlFor="cand-otp">6-Digit OTP (Demo: 482910)</label>
                    <input
                      id="cand-otp"
                      type="text"
                      maxLength={6}
                      className="input font-mono"
                      placeholder="482910"
                      value={otp}
                      onChange={(e) => { setOtp(e.target.value); setCandErr(''); }}
                    />
                  </div>
                )}

                {candErr && (
                  <div style={{ background: 'var(--bad-bg)', color: 'var(--bad)', padding: '9px 12px', borderRadius: 12, fontSize: 13, fontWeight: 600, marginBottom: 12 }}>
                    {candErr}
                  </div>
                )}

                <button type="submit" className="btn btn-accent" style={{ width: '100%' }}>
                  {otpSent ? 'Verify OTP & Enter App' : 'Send Demo OTP'} <ArrowRight size={16} />
                </button>
              </form>
            </section>

            {/* 2. Admin Panel Login Card (Directly Below) */}
            <section className="card fade-up" aria-labelledby="admin-login-h" style={{ borderColor: 'var(--border-2)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ width: 42, height: 42, borderRadius: 14, background: 'var(--brand)', color: '#fff', display: 'grid', placeItems: 'center' }}>
                    <ShieldCheck size={20} />
                  </span>
                  <div>
                    <h2 id="admin-login-h" className="font-display" style={{ margin: 0, fontSize: 20 }}>Admin Panel Login</h2>
                    <p style={{ margin: 0, fontSize: 12.5, color: 'var(--ink-3)' }}>Central operations dashboard</p>
                  </div>
                </div>
                <button
                  type="button"
                  className="pill pill-neutral"
                  style={{ border: '1px solid var(--border)', cursor: 'pointer' }}
                  onClick={() => { setUsername('admin'); setPassword('admin@123'); setAdminErr(''); }}
                  title="Auto-fill demo admin login"
                >
                  <KeyRound size={12} /> Auto-fill
                </button>
              </div>

              <form onSubmit={handleAdminSubmit} noValidate>
                <div className="field">
                  <label htmlFor="admin-user">Admin Username</label>
                  <input
                    id="admin-user"
                    type="text"
                    className="input"
                    placeholder="admin"
                    autoComplete="username"
                    value={username}
                    onChange={(e) => { setUsername(e.target.value); setAdminErr(''); }}
                  />
                </div>
                <div className="field">
                  <label htmlFor="admin-pass">Password</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      id="admin-pass"
                      type={showPass ? 'text' : 'password'}
                      className="input"
                      placeholder="admin@123"
                      autoComplete="current-password"
                      style={{ paddingRight: 44 }}
                      value={password}
                      onChange={(e) => { setPassword(e.target.value); setAdminErr(''); }}
                    />
                    <button
                      type="button"
                      aria-label={showPass ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPass((v) => !v)}
                      style={{
                        position: 'absolute',
                        right: 10,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        border: 'none',
                        background: 'none',
                        color: 'var(--ink-3)',
                        cursor: 'pointer',
                      }}
                    >
                      {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>

                {adminErr && (
                  <div style={{ background: 'var(--bad-bg)', color: 'var(--bad)', padding: '9px 12px', borderRadius: 12, fontSize: 13, fontWeight: 600, marginBottom: 12 }}>
                    {adminErr}
                  </div>
                )}

                <button type="submit" className="btn btn-dark" style={{ width: '100%' }}>
                  Open Admin Panel <ArrowRight size={16} />
                </button>
                <div className="font-mono" style={{ marginTop: 10, fontSize: 11.5, color: 'var(--ink-3)', textAlign: 'center' }}>
                  Demo: admin / admin@123
                </div>
              </form>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
