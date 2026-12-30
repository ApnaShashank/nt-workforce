'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Smartphone, ShieldCheck, ArrowRight, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { useApp } from '@/lib/store';

export default function LoginPage() {
  const router = useRouter();
  const { state, loginCandidate, loginAdmin } = useApp();

  // Candidate OTP Login
  const [mobile, setMobile] = useState('9811240512');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('4829');
  const [candErr, setCandErr] = useState('');

  // Admin Login
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [adminErr, setAdminErr] = useState('');

  const handleCandidateLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setCandErr('');
    const clean = mobile.replace(/\D/g, '').slice(-10);
    if (clean.length !== 10) {
      setCandErr('Please enter a valid 10-digit mobile number.');
      return;
    }
    const found = state.candidates.find((c) => c.mobile === clean && c.status === 'Active');
    if (!found) {
      setCandErr('Mobile not registered. Ask Admin to create this account.');
      return;
    }
    if (!otpSent) {
      setOtpSent(true);
      return;
    }
    if (otp.trim().length < 4) {
      setCandErr('Enter the 4-digit OTP (demo: 4829).');
      return;
    }
    if (loginCandidate(clean)) router.push('/candidate');
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAdminErr('');
    if (loginAdmin(username, password)) {
      router.push('/admin');
    } else {
      setAdminErr('Invalid credentials. Use username "admin" and password "admin@123".');
    }
  };

  return (
    <>
      <Navbar />
      <main className="wrap" style={{ paddingBlock: 40, maxWidth: 960 }}>
        <div style={{ marginBottom: 24 }}>
          <Link href="/" className="btn btn-outline btn-sm" style={{ marginBottom: 14 }}>
            <ArrowLeft size={14} /> Back to Overview
          </Link>
          <h1 style={{ margin: '0 0 6px', fontSize: 30, fontWeight: 800, letterSpacing: '-0.02em' }}>
            Sign in to NT TalentBridge
          </h1>
          <p style={{ margin: 0, color: 'var(--ink-2)', fontSize: 15 }}>
            Choose Candidate App (for exam-centre staff) or Central Admin Panel below.
          </p>
        </div>

        <div style={{ display: 'grid', gap: 22 }}>
          {/* 1. Candidate Login */}
          <section className="card rise-in" aria-labelledby="cand-h">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ width: 42, height: 42, borderRadius: 12, background: 'var(--primary-soft)', color: 'var(--primary)', display: 'grid', placeItems: 'center' }}>
                  <Smartphone size={20} />
                </span>
                <div>
                  <h2 id="cand-h" style={{ margin: 0, fontSize: 19 }}>Candidate Login (Staff PWA)</h2>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-3)' }}>Registered mobile number + OTP</p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => { setMobile('9811240512'); setOtpSent(true); setOtp('4829'); setCandErr(''); }}>
                  Rahul (Invigilator)
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => { setMobile('9820411930'); setOtpSent(true); setOtp('4829'); setCandErr(''); }}>
                  Priya (IT Support)
                </button>
              </div>
            </div>

            <form onSubmit={handleCandidateLogin} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14, alignItems: 'end' }}>
              <div className="field" style={{ marginBottom: 0 }}>
                <label htmlFor="c-mob">Registered Mobile Number</label>
                <input id="c-mob" className="input" maxLength={10} value={mobile} onChange={(e) => { setMobile(e.target.value); setCandErr(''); }} placeholder="10-digit mobile" />
              </div>
              {otpSent && (
                <div className="field" style={{ marginBottom: 0 }}>
                  <label htmlFor="c-otp">4-Digit OTP (Demo: 4829)</label>
                  <input id="c-otp" className="input mono" maxLength={4} value={otp} onChange={(e) => { setOtp(e.target.value); setCandErr(''); }} placeholder="4829" />
                </div>
              )}
              <button type="submit" className="btn btn-primary" style={{ height: 42 }}>
                {otpSent ? 'Verify & Open App' : 'Get Demo OTP'} <ArrowRight size={16} />
              </button>
            </form>
            {candErr && <div style={{ marginTop: 10, color: 'var(--bad)', fontSize: 13, fontWeight: 600 }}>{candErr}</div>}
          </section>

          {/* 2. Admin Panel Login (Directly Below) */}
          <section className="card rise-in" aria-labelledby="adm-h" style={{ borderColor: 'var(--border-2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ width: 42, height: 42, borderRadius: 12, background: 'var(--ink)', color: 'var(--surface)', display: 'grid', placeItems: 'center' }}>
                  <ShieldCheck size={20} />
                </span>
                <div>
                  <h2 id="adm-h" style={{ margin: 0, fontSize: 19 }}>Admin Panel Login</h2>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-3)' }}>Username: <code>admin</code> &bull; Password: <code>admin@123</code></p>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => {
                  setUsername('admin');
                  setPassword('admin@123');
                  setAdminErr('');
                  if (loginAdmin('admin', 'admin@123')) router.push('/admin');
                }}
              >
                1-Click Fill &amp; Open Admin
              </button>
            </div>

            <form onSubmit={handleAdminLogin} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14, alignItems: 'end' }}>
              <div className="field" style={{ marginBottom: 0 }}>
                <label htmlFor="a-usr">Admin Username</label>
                <input id="a-usr" className="input" value={username} onChange={(e) => { setUsername(e.target.value); setAdminErr(''); }} placeholder="admin" autoComplete="username" />
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label htmlFor="a-pwd">Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="a-pwd"
                    type={showPass ? 'text' : 'password'}
                    className="input"
                    style={{ paddingRight: 42 }}
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); setAdminErr(''); }}
                    placeholder="admin@123"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPass((v) => !v)}
                    style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', border: 'none', background: 'none', cursor: 'pointer', color: 'var(--ink-3)' }}
                  >
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <button type="submit" className="btn btn-primary" style={{ height: 42 }}>
                Open Admin Panel <ArrowRight size={16} />
              </button>
            </form>
            {adminErr && <div style={{ marginTop: 10, color: 'var(--bad)', fontSize: 13, fontWeight: 600 }}>{adminErr}</div>}
          </section>
        </div>
      </main>
    </>
  );
}
