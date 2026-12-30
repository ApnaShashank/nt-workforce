'use client';

import Link from 'next/link';
import {
  ArrowUpRight,
  CheckCircle2,
  MapPin,
  Camera,
  ShieldCheck,
  Smartphone,
  FileSpreadsheet,
  MessageSquare,
  Clock,
  Users,
  Building2,
  AlertTriangle,
  ChevronDown,
  Lock,
  Sparkles,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import StickerCrew from '@/components/StickerCrew';
import { imgUrl, useApp } from '@/lib/store';

function DotPattern({ active = 22 }: { active?: number }) {
  return (
    <div className="dot-matrix" aria-hidden="true">
      {Array.from({ length: 36 }, (_, i) => (
        <span key={i} className={i < active ? 'on' : ''} />
      ))}
    </div>
  );
}

export default function LandingPage() {
  const { state } = useApp();
  const pendingCount = state.attendance.filter(
    (a) => a.status === 'Submitted' || a.status === 'Review Required'
  ).length;

  return (
    <>
      <Navbar />

      <main>
        {/* ==================== HERO ==================== */}
        <section className="hero-section">
          <div className="container">
            <div className="hero-grid">
              <div className="fade-up">
                <div className="hero-kicker">
                  <Sparkles size={14} style={{ color: 'var(--accent)' }} />
                  <span>NT TalentBridge Enterprises &bull; India-wide Exam Staffing</span>
                </div>

                <h1 className="hero-title font-display">
                  Every exam centre.
                  <br />
                  Verified on time.
                </h1>

                <p className="hero-subtitle">
                  A calm, reliable workforce platform built for <strong>1,000+ deployed staff</strong> —
                  Invigilators, IT Support, Server Managers &amp; CCTV Executives. Admin-controlled accounts,
                  OTP sign-in, event-based GPS + selfie check-in, and one-click approvals.
                </p>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 32 }}>
                  <Link href="/login" className="btn btn-dark btn-lg">
                    Login to Portal <ArrowUpRight size={17} />
                  </Link>
                  <Link href="/candidate" className="btn btn-surface btn-lg">
                    <Smartphone size={17} /> Try Candidate App
                  </Link>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                    gap: 16,
                    paddingTop: 22,
                    borderTop: '1px solid var(--border)',
                    maxWidth: 520,
                  }}
                >
                  <div>
                    <div className="font-display" style={{ fontSize: 28, fontWeight: 800 }}>1,000+</div>
                    <div style={{ fontSize: 12.5, color: 'var(--ink-3)', fontWeight: 600 }}>Target Workforce</div>
                  </div>
                  <div>
                    <div className="font-display" style={{ fontSize: 28, fontWeight: 800 }}>100–200m</div>
                    <div style={{ fontSize: 12.5, color: 'var(--ink-3)', fontWeight: 600 }}>Centre GPS Radius</div>
                  </div>
                  <div>
                    <div className="font-display" style={{ fontSize: 28, fontWeight: 800 }}>PWA</div>
                    <div style={{ fontSize: 12.5, color: 'var(--ink-3)', fontWeight: 600 }}>Android &amp; iOS Ready</div>
                  </div>
                </div>
              </div>

              {/* Hero Right: Tactile Phone Mockup inspired by ref1 + ref3 + floating stickers */}
              <div className="hero-stage fade-up">
                {/* Floating Sticker 1 */}
                <div
                  className="floating-sticker animate-float-1"
                  style={{ ['--r' as string]: '-5deg', top: 34, left: -52 }}
                >
                  <span style={{ width: 32, height: 32, borderRadius: 10, background: 'var(--ok-bg)', color: 'var(--ok)', display: 'grid', placeItems: 'center' }}>
                    <CheckCircle2 size={18} />
                  </span>
                  <div>
                    <div style={{ fontSize: 12.5 }}>GPS Verified</div>
                    <div style={{ fontSize: 11, color: 'var(--ink-3)' }}>29m from gate</div>
                  </div>
                </div>

                {/* Floating Sticker 2 */}
                <div
                  className="floating-sticker animate-float-2"
                  style={{ ['--r' as string]: '4deg', bottom: 48, right: -44 }}
                >
                  <span style={{ width: 32, height: 32, borderRadius: 10, background: 'var(--warn-bg)', color: 'var(--warn)', display: 'grid', placeItems: 'center' }}>
                    <AlertTriangle size={17} />
                  </span>
                  <div>
                    <div style={{ fontSize: 12.5 }}>{pendingCount} Pending</div>
                    <div style={{ fontSize: 11, color: 'var(--ink-3)' }}>Admin review queue</div>
                  </div>
                </div>

                {/* Phone Mockup */}
                <div className="phone-mock" aria-label="Candidate mobile app preview">
                  <div className="phone-notch" />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                    <div>
                      <div style={{ fontSize: 11.5, color: 'var(--ink-3)', fontWeight: 600 }}>Good morning</div>
                      <div className="font-display" style={{ fontSize: 19, fontWeight: 800 }}>Rahul Sharma</div>
                    </div>
                    <img
                      src={imgUrl('/images/rahul-selfie.jpg')}
                      alt="Rahul Sharma"
                      style={{ width: 38, height: 38, borderRadius: 999, objectFit: 'cover', border: '2px solid var(--border)' }}
                    />
                  </div>

                  {/* Mini Day Strip */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 4, marginBottom: 14 }}>
                    {[['M', '28'], ['T', '29'], ['W', '30'], ['T', '31'], ['F', '1'], ['S', '2'], ['S', '3']].map(([d, n], idx) => (
                      <div
                        key={n}
                        style={{
                          borderRadius: 999,
                          padding: '6px 2px',
                          textAlign: 'center',
                          fontSize: 10.5,
                          fontWeight: 700,
                          background: idx === 2 ? 'var(--brand)' : 'var(--surface-alt)',
                          color: idx === 2 ? '#fff' : 'var(--ink-2)',
                        }}
                      >
                        <div style={{ opacity: 0.7, fontSize: 9 }}>{d}</div>
                        <div>{n}</div>
                      </div>
                    ))}
                  </div>

                  {/* Ring Metric Card (ref1.jpg style) */}
                  <div
                    style={{
                      background: 'var(--surface-alt)',
                      borderRadius: 20,
                      padding: 14,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: 12,
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--ink-3)', fontWeight: 600 }}>Duty Completion</div>
                      <div className="font-display" style={{ fontSize: 28, fontWeight: 800, lineHeight: 1.15 }}>
                        17<span style={{ fontSize: 14, color: 'var(--ink-3)', fontWeight: 600 }}>/18</span>
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--ok)', fontWeight: 700, marginTop: 2 }}>94% on-time</div>
                    </div>
                    <svg width="72" height="72" viewBox="0 0 80 80">
                      <circle cx="40" cy="40" r="30" fill="none" stroke="var(--border-2)" strokeWidth="8" />
                      <circle cx="40" cy="40" r="30" fill="none" stroke="#84ab33" strokeWidth="8" strokeDasharray="128 200" strokeLinecap="round" transform="rotate(-90 40 40)" />
                      <circle cx="40" cy="40" r="30" fill="none" stroke="#ff5a36" strokeWidth="8" strokeDasharray="24 200" strokeDashoffset="-136" strokeLinecap="round" transform="rotate(-90 40 40)" />
                      <circle cx="40" cy="40" r="30" fill="none" stroke="#3b82f6" strokeWidth="8" strokeDasharray="18 200" strokeDashoffset="-166" strokeLinecap="round" transform="rotate(-90 40 40)" />
                    </svg>
                  </div>

                  {/* Olive Tactile Duty Card (ref3.png style) */}
                  <div className="card-olive" style={{ padding: 16, borderRadius: 22 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                      <div>
                        <div style={{ fontSize: 11, opacity: 0.85, fontWeight: 600 }}>Morning Shift</div>
                        <div className="font-display" style={{ fontSize: 16, fontWeight: 800 }}>DAV Public School</div>
                      </div>
                      <span style={{ width: 32, height: 32, borderRadius: 999, background: '#111318', color: '#fff', display: 'grid', placeItems: 'center' }}>
                        <ArrowUpRight size={15} />
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                      <div>
                        <div style={{ fontSize: 10.5, opacity: 0.8 }}>Reporting</div>
                        <div className="font-display" style={{ fontSize: 22, fontWeight: 800 }}>07:15 AM</div>
                      </div>
                      <DotPattern active={24} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==================== MARQUEE ==================== */}
        <div className="marquee-wrap" aria-label="Platform capabilities">
          <div className="marquee-track">
            {[
              'Admin-Created Accounts',
              'Mobile OTP Login',
              'Event-Only GPS Check-in',
              'Live Selfie Capture',
              'Manual Approval Queue',
              'Excel Bulk Import',
              'PDF & CSV Reports',
              'WhatsApp Business Alerts',
              'Immutable Audit History',
              'Admin-Created Accounts',
              'Mobile OTP Login',
              'Event-Only GPS Check-in',
              'Live Selfie Capture',
              'Manual Approval Queue',
              'Excel Bulk Import',
              'PDF & CSV Reports',
              'WhatsApp Business Alerts',
              'Immutable Audit History',
            ].map((item, i) => (
              <span key={i} className="marquee-item">
                <span style={{ width: 7, height: 7, borderRadius: 999, background: 'var(--accent)' }} />
                {item}
              </span>
            ))}
          </div>
        </div>

        {/* ==================== TACTILE FEATURE SHOWCASE (ref3.png inspired) ==================== */}
        <section id="features" className="container" style={{ paddingBlock: 76 }}>
          <div className="scroll-reveal" style={{ maxWidth: 640, marginBottom: 36 }}>
            <div className="font-mono" style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>
              Core Platform Modules
            </div>
            <h2 className="font-display" style={{ margin: '0 0 10px', fontSize: 'clamp(28px, 3.6vw, 42px)', letterSpacing: '-0.03em' }}>
              Designed for real exam-day pressure, not spreadsheets.
            </h2>
            <p style={{ margin: 0, color: 'var(--ink-2)', fontSize: 16 }}>
              Every card, queue, and alert mirrors the exact SDRD v1.0 specification from NT TalentBridge Enterprises.
            </p>
          </div>

          <div
            className="scroll-reveal"
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 20, marginBottom: 24 }}
          >
            <div className="card-olive" style={{ minHeight: 230, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span style={{ width: 42, height: 42, borderRadius: 14, background: 'rgba(255,255,255,0.18)', display: 'grid', placeItems: 'center' }}>
                  <MapPin size={21} />
                </span>
                <Link href="/candidate" style={{ width: 38, height: 38, borderRadius: 999, background: '#111318', color: '#fff', display: 'grid', placeItems: 'center' }} aria-label="Open Candidate App">
                  <ArrowUpRight size={17} />
                </Link>
              </div>
              <div>
                <h3 className="font-display" style={{ margin: '0 0 6px', fontSize: 22 }}>Event-Based GPS &amp; Selfie</h3>
                <p style={{ margin: '0 0 14px', fontSize: 13.5, opacity: 0.9 }}>
                  Checks radius (100–200m) only at Check-in &amp; Check-out. No battery-draining background tracking.
                </p>
                <DotPattern active={26} />
              </div>
            </div>

            <div className="card-blush" style={{ minHeight: 230, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span style={{ width: 42, height: 42, borderRadius: 14, background: 'rgba(255,255,255,0.18)', display: 'grid', placeItems: 'center' }}>
                  <ShieldCheck size={21} />
                </span>
                <Link href="/admin" style={{ width: 38, height: 38, borderRadius: 999, background: '#111318', color: '#fff', display: 'grid', placeItems: 'center' }} aria-label="Open Admin Panel">
                  <ArrowUpRight size={17} />
                </Link>
              </div>
              <div>
                <h3 className="font-display" style={{ margin: '0 0 6px', fontSize: 22 }}>Central Approval Queue</h3>
                <p style={{ margin: '0 0 14px', fontSize: 13.5, opacity: 0.9 }}>
                  Inspect full-size selfie, GPS drift accuracy, and distance. Approve, reject, or flag with remarks.
                </p>
                <DotPattern active={20} />
              </div>
            </div>

            <div className="card card-hover" style={{ minHeight: 230, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span style={{ width: 42, height: 42, borderRadius: 14, background: 'var(--accent-soft)', color: 'var(--accent)', display: 'grid', placeItems: 'center' }}>
                  <FileSpreadsheet size={21} />
                </span>
                <Link href="/admin" className="pill pill-accent">10 Screens</Link>
              </div>
              <div>
                <h3 className="font-display" style={{ margin: '0 0 6px', fontSize: 22 }}>Bulk Import &amp; Exports</h3>
                <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ink-2)' }}>
                  Import 1,000+ candidates with duplicate mobile checks. Export daily, state &amp; centre-wise Excel/PDF.
                </p>
              </div>
            </div>
          </div>

          {/* Campus Photo Split Showcase */}
          <div className="card scroll-reveal" style={{ padding: 0, overflow: 'hidden', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
            <div style={{ position: 'relative', minHeight: 280 }}>
              <img
                src={imgUrl('/images/exam-centre.jpg')}
                alt="Examination Centre Campus"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
            <div style={{ padding: 34, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 16 }}>
              <span className="pill pill-ok" style={{ alignSelf: 'flex-start' }}>
                <Building2 size={13} /> Multi-City Exam Operations
              </span>
              <h3 className="font-display" style={{ margin: 0, fontSize: 28, letterSpacing: '-0.02em' }}>
                Built for Invigilators, IT Support, Server Managers &amp; CCTV Staff.
              </h3>
              <p style={{ margin: 0, color: 'var(--ink-2)', fontSize: 15 }}>
                Poor indoor GPS inside basement server rooms? The system never auto-marks anyone absent —
                it cleanly flags out-of-radius entries as <strong>Review Required</strong> for human verification.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <Link href="/login" className="btn btn-accent">Try Interactive Demo</Link>
                <Link href="/admin" className="btn btn-surface">Admin Login (admin)</Link>
              </div>
            </div>
          </div>
        </section>

        {/* ==================== 12-STEP WORKFLOW ==================== */}
        <section id="workflow" style={{ background: 'var(--surface)', borderBlock: '1px solid var(--border)', paddingBlock: 72 }}>
          <div className="container">
            <div className="scroll-reveal" style={{ marginBottom: 34, maxWidth: 620 }}>
              <div className="font-mono" style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>
                End-to-End Flow
              </div>
              <h2 className="font-display" style={{ margin: 0, fontSize: 'clamp(28px, 3.4vw, 38px)' }}>
                From account creation to verified payout report
              </h2>
            </div>

            <div className="scroll-reveal" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 16 }}>
              {[
                { num: '01', icon: Users, title: 'Admin Creates Accounts', desc: 'Single entry or Excel bulk import with duplicate mobile prevention.' },
                { num: '02', icon: MapPin, title: 'Register Centres', desc: 'Save address, latitude/longitude, and configurable 100–200m radius.' },
                { num: '03', icon: Clock, title: 'Assign Shifts & Roles', desc: 'Allocate project, date, reporting time, and send WhatsApp alert.' },
                { num: '04', icon: Lock, title: 'Candidate OTP Sign-In', desc: 'Registered mobile number + OTP inside installable mobile PWA.' },
                { num: '05', icon: Camera, title: 'GPS + Selfie Check-In', desc: 'Live selfie, device accuracy, and server timestamp captured once.' },
                { num: '06', icon: MessageSquare, title: 'Review & Audit Trail', desc: 'Central admin approves/rejects/flags with immutable remarks.' },
              ].map((step) => (
                <div key={step.num} className="card card-hover" style={{ padding: 20, background: 'var(--bg)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                    <span className="font-mono" style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent)' }}>STEP {step.num}</span>
                    <step.icon size={18} style={{ color: 'var(--ink-3)' }} />
                  </div>
                  <h3 style={{ margin: '0 0 6px', fontSize: 16, fontWeight: 800 }}>{step.title}</h3>
                  <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ink-2)' }}>{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ==================== PHASE 1 CLARITY + FAQ ==================== */}
        <section className="container" style={{ paddingBlock: 72 }}>
          <div className="scroll-reveal" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 22, marginBottom: 56 }}>
            <div className="card">
              <span className="pill pill-ok" style={{ marginBottom: 12 }}>Phase 1 Included</span>
              <h3 className="font-display" style={{ margin: '0 0 14px', fontSize: 22 }}>Ready for Pilot Handover</h3>
              <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 10, fontSize: 14, color: 'var(--ink-2)' }}>
                {[
                  'Admin-only candidate registration + Mobile OTP login',
                  'Installable Android & iOS Progressive Web App (PWA)',
                  'GPS coordinates + accuracy + selfie at Check-in & Check-out',
                  'Central approval queue with mandatory Reject/Flag remarks',
                  'Excel bulk import & daily/centre-wise CSV/PDF exports',
                  'Official WhatsApp Business API notification hooks (6 triggers)',
                ].map((x) => (
                  <li key={x} style={{ display: 'flex', gap: 10 }}>
                    <CheckCircle2 size={17} style={{ color: 'var(--ok)', flex: 'none', marginTop: 2 }} />
                    <span>{x}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="card">
              <span className="pill pill-warn" style={{ marginBottom: 12 }}>Exclusions &amp; Third-Party</span>
              <h3 className="font-display" style={{ margin: '0 0 14px', fontSize: 22 }}>Transparent Expectations</h3>
              <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 10, fontSize: 14, color: 'var(--ink-2)' }}>
                {[
                  'No separate Play Store / App Store native apps in Phase 1',
                  'No continuous background GPS tracking or offline sync',
                  'No AI face recognition, payroll processing, or biometric hardware',
                  'No state-level supervisors / multi-admin RBAC in Phase 1',
                  'SMS OTP (DLT) & WhatsApp per-message charges are billed directly',
                  'Cloud database, hosting & private selfie storage scale with usage',
                ].map((x) => (
                  <li key={x} style={{ display: 'flex', gap: 10 }}>
                    <AlertTriangle size={17} style={{ color: 'var(--warn)', flex: 'none', marginTop: 2 }} />
                    <span>{x}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div style={{ maxWidth: 780, margin: '0 auto', display: 'grid', gap: 12 }} className="scroll-reveal">
            <h2 className="font-display" style={{ margin: '0 0 8px', fontSize: 28, textAlign: 'center' }}>Common Questions</h2>
            {[
              {
                q: 'How does the demo save data right now?',
                a: 'Everything you create (new candidates, assigned duties, check-in selfies, and approvals) is saved locally inside your browser (localStorage). When ready for production, this Next.js codebase connects cleanly to Supabase/Firebase + private object storage.',
              },
              {
                q: 'How do I log in as Admin or Candidate?',
                a: 'Click Login in the top navigation bar. On the Login page you have both Candidate Mobile + OTP (use 9811240512 or 9820411930 with OTP 482910) and Admin Panel below it (username: admin, password: admin@123).',
              },
              {
                q: 'What if GPS drifts inside an examination building?',
                a: 'Submissions outside the centre radius (100–200m) are never auto-rejected. They automatically receive the Review Required badge so Central Admin can inspect the selfie and accuracy before approving.',
              },
            ].map((item) => (
              <details key={item.q} className="faq-item">
                <summary>
                  <span>{item.q}</span>
                  <ChevronDown size={18} style={{ color: 'var(--ink-3)', flex: 'none' }} />
                </summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* ==================== CTA WITH STICKERS ==================== */}
        <section className="container" style={{ paddingBottom: 72 }}>
          <div
            className="card scroll-reveal"
            style={{
              background: 'var(--sticker-bg)',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              alignItems: 'center',
              gap: 32,
              padding: 40,
            }}
          >
            <div>
              <h2 className="font-display" style={{ margin: '0 0 12px', fontSize: 'clamp(28px, 3.6vw, 40px)', letterSpacing: '-0.03em' }}>
                Ready to test both Candidate &amp; Admin portals?
              </h2>
              <p style={{ margin: '0 0 24px', color: 'var(--ink-2)', fontSize: 15.5 }}>
                Switch themes anytime from the palette button above, add new staff, capture a check-in selfie,
                and review it live in the Central Admin Panel.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                <Link href="/login" className="btn btn-dark btn-lg">Open Login Page</Link>
                <Link href="/candidate" className="btn btn-surface btn-lg">Candidate App</Link>
              </div>
            </div>
            <StickerCrew compact />
          </div>
        </section>
      </main>

      <footer style={{ borderTop: '1px solid var(--border)', background: 'var(--surface)', padding: '28px 0' }}>
        <div className="container" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 14, fontSize: 13, color: 'var(--ink-3)' }}>
          <div><strong style={{ color: 'var(--ink)' }}>NT TalentBridge Enterprises</strong> &bull; NT Workforce Management System (Next.js Pilot)</div>
          <div style={{ display: 'flex', gap: 18 }}>
            <Link href="/login">Login</Link>
            <Link href="/candidate">Candidate App</Link>
            <Link href="/admin">Admin Panel</Link>
          </div>
        </div>
      </footer>
    </>
  );
}
