'use client';

import Link from 'next/link';
import {
  ArrowUpRight,
  MapPin,
  Camera,
  ShieldCheck,
  Smartphone,
  FileSpreadsheet,
  CheckCircle2,
  Clock,
  Users,
  Building2,
  AlertTriangle,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import { imgUrl, useApp } from '@/lib/store';

export default function LandingPage() {
  const { state } = useApp();
  const pendingCount = state.attendance.filter(
    (a) => a.status === 'Submitted' || a.status === 'Review Required'
  ).length;

  return (
    <>
      <Navbar />

      <main className="container" style={{ paddingBottom: 72 }}>
        {/* ==================== HERO ==================== */}
        <section
          style={{
            padding: '48px 0 56px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: 36,
            alignItems: 'center',
          }}
        >
          <div className="fade-up">
            <span className="pill pill-mint" style={{ marginBottom: 18 }}>
              NT TalentBridge Enterprises &bull; SDRD v1.0
            </span>

            <h1
              style={{
                margin: '0 0 16px',
                fontSize: 'clamp(36px, 4.6vw, 54px)',
                fontWeight: 700,
                letterSpacing: '-0.03em',
                lineHeight: 1.08,
              }}
            >
              Calm, verified workforce tracking for exam centres.
            </h1>

            <p style={{ margin: '0 0 28px', fontSize: 16.5, color: 'var(--mu)', maxWidth: 520 }}>
              Built for 1,000+ deployed Invigilators, IT Support Staff, Server Managers, and CCTV Executives.
              Admin-created accounts, OTP sign-in, event-only GPS + selfie verification, and central approval.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 28 }}>
              <Link href="/login" className="btn btn-dark btn-lg">
                Sign in (Candidate / Admin) <ArrowUpRight size={17} />
              </Link>
              <Link href="/candidate" className="btn btn-surface btn-lg">
                <Smartphone size={17} /> Candidate App
              </Link>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: 14,
                paddingTop: 20,
                borderTop: '1px solid var(--border)',
                maxWidth: 480,
              }}
            >
              <div>
                <div style={{ fontSize: 24, fontWeight: 700 }}>1,000+</div>
                <div style={{ fontSize: 12.5, color: 'var(--mu)' }}>Target Staff</div>
              </div>
              <div>
                <div style={{ fontSize: 24, fontWeight: 700 }}>100–200m</div>
                <div style={{ fontSize: 12.5, color: 'var(--mu)' }}>GPS Radius</div>
              </div>
              <div>
                <div style={{ fontSize: 24, fontWeight: 700 }}>PWA</div>
                <div style={{ fontSize: 12.5, color: 'var(--mu)' }}>Android &amp; iOS</div>
              </div>
            </div>
          </div>

          {/* Right: Frosted Tactile App Preview Card */}
          <div className="card fade-up" style={{ padding: 26 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <div>
                <div style={{ fontSize: 12.5, color: 'var(--mu)', fontWeight: 600 }}>Live Operations Snapshot</div>
                <div style={{ fontSize: 20, fontWeight: 700 }}>Today&apos;s Active Centres</div>
              </div>
              <span className="pill pill-warn">{pendingCount} Pending</span>
            </div>

            <div style={{ display: 'grid', gap: 10, marginBottom: 18 }}>
              {state.centres.slice(0, 3).map((c) => (
                <div
                  key={c.id}
                  style={{
                    background: 'var(--surface-pure)',
                    border: '1px solid var(--border)',
                    borderRadius: 16,
                    padding: '12px 14px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{c.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--mu)' }}>
                      {c.city}, {c.state} &bull; Radius {c.radius}m
                    </div>
                  </div>
                  <span className="pill pill-ok">{c.assignedToday} Staff</span>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <Link href="/admin" className="btn btn-teal btn-sm" style={{ flex: 1 }}>
                Open Admin Panel
              </Link>
              <Link href="/login" className="btn btn-surface btn-sm" style={{ flex: 1 }}>
                Login Portal
              </Link>
            </div>
          </div>
        </section>

        {/* ==================== CORE CAPABILITIES ==================== */}
        <section className="scroll-reveal" style={{ paddingBlock: 32 }}>
          <div style={{ marginBottom: 22 }}>
            <h2 style={{ margin: '0 0 6px', fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em' }}>
              Everything in Phase 1
            </h2>
            <p style={{ margin: 0, color: 'var(--mu)', fontSize: 15 }}>
              Clean, fast, and practical — designed to replace manual WhatsApp attendance follow-ups.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
            {[
              { icon: Users, title: 'Admin-Only Accounts', desc: 'No open public signup. Create single accounts or Excel bulk import with duplicate mobile checks.' },
              { icon: MapPin, title: 'Event-Only GPS', desc: 'Captures coordinates & accuracy only when Check-in or Check-out is tapped. Zero background tracking.' },
              { icon: Camera, title: 'Live Selfie Evidence', desc: 'Requires live selfie at Check-in and Check-out, stored with server timestamps.' },
              { icon: ShieldCheck, title: 'Central Approval Queue', desc: 'Out-of-radius GPS entries flag as Review Required so admin inspects selfie before deciding.' },
              { icon: FileSpreadsheet, title: 'Excel & PDF Exports', desc: 'Daily, monthly, centre-wise, and candidate-wise attendance reports in 1 click.' },
              { icon: Clock, title: 'WhatsApp Alerts', desc: 'Automated triggers for duty allocation, before-duty reminders, approvals, and missing check-ins.' },
            ].map((item) => (
              <div key={item.title} className="card card-hover" style={{ padding: 20 }}>
                <div style={{ width: 40, height: 40, borderRadius: 12, background: 'var(--surface-subtle)', display: 'grid', placeItems: 'center', marginBottom: 14 }}>
                  <item.icon size={19} style={{ color: 'var(--ac)' }} />
                </div>
                <h3 style={{ margin: '0 0 6px', fontSize: 17, fontWeight: 700 }}>{item.title}</h3>
                <p style={{ margin: 0, fontSize: 13.5, color: 'var(--mu)' }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ==================== CAMPUS SPLIT ==================== */}
        <section className="scroll-reveal" style={{ paddingBlock: 28 }}>
          <div className="card" style={{ padding: 0, overflow: 'hidden', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
            <img
              src={imgUrl('/images/exam-centre.jpg')}
              alt="Examination centre campus"
              style={{ width: '100%', height: '100%', minHeight: 260, objectFit: 'cover' }}
            />
            <div style={{ padding: 32, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 14 }}>
              <span className="pill pill-ok" style={{ alignSelf: 'flex-start' }}>
                <Building2 size={13} /> Phase 1 Clarity
              </span>
              <h2 style={{ margin: 0, fontSize: 26, fontWeight: 700, letterSpacing: '-0.02em' }}>
                Built for Invigilators, IT Support, Server Managers &amp; CCTV Staff.
              </h2>
              <div style={{ display: 'grid', gap: 8, fontSize: 14, color: 'var(--mu)' }}>
                <div style={{ display: 'flex', gap: 8 }}>
                  <CheckCircle2 size={16} style={{ color: 'var(--ok)', flex: 'none', marginTop: 3 }} />
                  <span>All demo changes save locally in your browser so you can test freely.</span>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <AlertTriangle size={16} style={{ color: 'var(--warn)', flex: 'none', marginTop: 3 }} />
                  <span>Phase 1 excludes native app stores, AI face matching, payroll &amp; background GPS.</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 4 }}>
                <Link href="/login" className="btn btn-dark">Go to Login</Link>
                <Link href="/admin" className="btn btn-surface">Admin (admin / admin@123)</Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
