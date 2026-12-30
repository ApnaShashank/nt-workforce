'use client';

import Link from 'next/link';
import {
  ArrowRight,
  MapPin,
  Camera,
  ShieldCheck,
  Smartphone,
  FileSpreadsheet,
  CheckCircle2,
  Building2,
  Users,
  AlertCircle,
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

      <main className="wrap" style={{ paddingBottom: 72 }}>
        {/* ==================== HERO ==================== */}
        <section
          style={{
            padding: '52px 0 48px',
            borderBottom: '1px solid var(--border)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: 40,
            alignItems: 'center',
          }}
        >
          <div className="rise-in">
            <span className="pill pill-primary" style={{ marginBottom: 16 }}>
              NT TalentBridge Enterprises &bull; Examination Operations
            </span>

            <h1
              style={{
                margin: '0 0 16px',
                fontSize: 'clamp(34px, 4.4vw, 50px)',
                fontWeight: 800,
                letterSpacing: '-0.03em',
                lineHeight: 1.1,
              }}
            >
              Exam-day attendance without the WhatsApp chaos.
            </h1>

            <p style={{ margin: '0 0 26px', fontSize: 16.5, color: 'var(--ink-2)', maxWidth: 540 }}>
              Assign 1,000+ Invigilators, IT Support Staff, Server Managers, and CCTV Executives across India.
              Staff check in with event-only GPS + live selfie; Central Admin verifies and exports Excel/PDF in one place.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 28 }}>
              <Link href="/login" className="btn btn-primary btn-lg">
                Open Login Portal <ArrowRight size={17} />
              </Link>
              <Link href="/candidate" className="btn btn-outline btn-lg">
                <Smartphone size={17} /> Try Candidate App
              </Link>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, fontSize: 13.5, color: 'var(--ink-3)' }}>
              <div><strong style={{ display: 'block', fontSize: 18, color: 'var(--ink)' }}>1,000+</strong><span>Workforce Target</span></div>
              <div><strong style={{ display: 'block', fontSize: 18, color: 'var(--ink)' }}>100–200 m</strong><span>Centre GPS Radius</span></div>
              <div><strong style={{ display: 'block', fontSize: 18, color: 'var(--ink)' }}>PWA + Web</strong><span>Android &amp; iOS Ready</span></div>
            </div>
          </div>

          {/* Right: Clean Photo + Live Status Card */}
          <div className="card rise-in" style={{ padding: 0, overflow: 'hidden' }}>
            <img
              src={imgUrl('/images/exam-centre.jpg')}
              alt="Examination centre campus"
              style={{ width: '100%', height: 220, objectFit: 'cover' }}
            />
            <div style={{ padding: 22 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <strong style={{ fontSize: 16 }}>Live Pilot Centres</strong>
                <span className="pill pill-warn">{pendingCount} Pending Review</span>
              </div>
              <div style={{ display: 'grid', gap: 10, marginBottom: 16 }}>
                {state.centres.slice(0, 3).map((c) => (
                  <div
                    key={c.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '10px 12px',
                      background: 'var(--surface-2)',
                      borderRadius: 10,
                      fontSize: 13.5,
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700 }}>{c.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--ink-3)' }}>{c.city}, {c.state} &bull; {c.radius}m radius</div>
                    </div>
                    <span className="pill pill-ok">{c.assignedToday} Staff</span>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <Link href="/admin" className="btn btn-primary btn-sm" style={{ flex: 1 }}>Admin Panel</Link>
                <Link href="/candidate" className="btn btn-outline btn-sm" style={{ flex: 1 }}>Candidate App</Link>
              </div>
            </div>
          </div>
        </section>

        {/* ==================== 3-STEP SIMPLE FLOW ==================== */}
        <section className="scroll-fade" style={{ padding: '48px 0', borderBottom: '1px solid var(--border)' }}>
          <div style={{ marginBottom: 24 }}>
            <h2 style={{ margin: '0 0 6px', fontSize: 26, fontWeight: 800, letterSpacing: '-0.02em' }}>
              Simple 3-Step Daily Workflow
            </h2>
            <p style={{ margin: 0, color: 'var(--ink-2)', fontSize: 15 }}>
              Designed so first-time field staff and central admins can use it with zero training.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 18 }}>
            <div className="card card-lift">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <span className="pill pill-primary">Step 1</span>
                <Users size={19} style={{ color: 'var(--primary)' }} />
              </div>
              <h3 style={{ margin: '0 0 6px', fontSize: 17 }}>Admin Assigns Duty</h3>
              <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-2)' }}>
                Admin adds candidates (or imports Excel), sets centre GPS radius, and assigns shift &amp; reporting time.
              </p>
            </div>

            <div className="card card-lift">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <span className="pill pill-primary">Step 2</span>
                <Camera size={19} style={{ color: 'var(--primary)' }} />
              </div>
              <h3 style={{ margin: '0 0 6px', fontSize: 17 }}>Staff Checks In (GPS + Selfie)</h3>
              <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-2)' }}>
                Candidate signs in with Mobile + OTP, captures location &amp; live selfie at Check-in and Check-out.
              </p>
            </div>

            <div className="card card-lift">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <span className="pill pill-primary">Step 3</span>
                <ShieldCheck size={19} style={{ color: 'var(--primary)' }} />
              </div>
              <h3 style={{ margin: '0 0 6px', fontSize: 17 }}>Verify &amp; Export Reports</h3>
              <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-2)' }}>
                Admin reviews flagged GPS drifts, approves with remarks, and exports daily Excel &amp; PDF reports.
              </p>
            </div>
          </div>
        </section>

        {/* ==================== PHASE 1 SCOPE CLARITY ==================== */}
        <section className="scroll-fade" style={{ paddingTop: 48 }}>
          <div className="split-2">
            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                <Building2 size={18} style={{ color: 'var(--ok)' }} />
                <h2 style={{ margin: 0, fontSize: 19 }}>Included in Phase 1 Demo</h2>
              </div>
              <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 10, fontSize: 14, color: 'var(--ink-2)' }}>
                {[
                  'Admin-created candidate accounts + Mobile OTP sign-in',
                  'Responsive Candidate PWA (works on Android & iOS browsers)',
                  'Event-only GPS radius verification + live selfie capture',
                  'Central Admin queue with Approve / Reject / Flag & audit trail',
                  'Excel bulk candidate import + CSV/PDF attendance exports',
                  'WhatsApp Business notification triggers & delivery log',
                ].map((x) => (
                  <li key={x} style={{ display: 'flex', gap: 9 }}>
                    <CheckCircle2 size={16} style={{ color: 'var(--ok)', flex: 'none', marginTop: 3 }} />
                    <span>{x}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                <AlertCircle size={18} style={{ color: 'var(--warn)' }} />
                <h2 style={{ margin: 0, fontSize: 19 }}>Phase 1 Boundaries &amp; Notes</h2>
              </div>
              <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 10, fontSize: 14, color: 'var(--ink-2)' }}>
                {[
                  'Out-of-radius GPS is flagged Review Required (never auto-absent)',
                  'No continuous background GPS tracking or offline sync in Phase 1',
                  'No native Play Store / App Store apps, AI face match, or payroll',
                  'Demo saves all changes locally in your browser (localStorage)',
                  'SMS OTP (DLT) & WhatsApp API charges are separate in production',
                ].map((x) => (
                  <li key={x} style={{ display: 'flex', gap: 9 }}>
                    <MapPin size={16} style={{ color: 'var(--warn)', flex: 'none', marginTop: 3 }} />
                    <span>{x}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
