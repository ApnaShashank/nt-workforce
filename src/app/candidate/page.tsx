'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import {
  Home,
  Briefcase,
  Camera,
  History,
  User,
  MapPin,
  Navigation,
  CheckCircle2,
  AlertTriangle,
  Clock,
  LogOut,
  ArrowUpRight,
  Bell,
  X,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import { calcDistanceMeters, imgUrl, useApp, type AttendanceRecord } from '@/lib/store';

type CandTab = 'home' | 'duty' | 'checkin' | 'history' | 'profile';

const DAYS = [
  { d: 'SUN', n: '27' },
  { d: 'MON', n: '28' },
  { d: 'TUE', n: '29' },
  { d: 'WED', n: '30' },
  { d: 'THU', n: '31' },
  { d: 'FRI', n: '1' },
  { d: 'SAT', n: '2' },
];

export default function CandidatePage() {
  const { state, hydrated, loginCandidate, logoutCandidate, submitAttendance } = useApp();
  const [tab, setTab] = useState<CandTab>('home');
  const [activeDay, setActiveDay] = useState(3);
  const [toast, setToast] = useState('');
  const [gps, setGps] = useState<{ lat: number; lng: number; accuracy: number; distanceM: number } | null>(null);
  const [selfie, setSelfie] = useState<string | null>(null);
  const [photoModal, setPhotoModal] = useState<AttendanceRecord | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const cand =
    state.candidates.find((c) => c.id === state.loggedCandidateId) ||
    state.candidates.find((c) => c.id === 'NT-1042') ||
    state.candidates[0];

  const today = new Date().toISOString().slice(0, 10);
  const assign =
    state.assignments.find((a) => a.candidateId === cand.id) || {
      id: 'ASG-201',
      candidateId: cand.id,
      project: 'SSC CGL Tier-II 2026',
      centreId: state.centres[0].id,
      date: today,
      shift: 'Morning Shift (08:00 – 13:00)',
      reportingTime: '07:15 AM',
      role: cand.role,
      status: 'Assigned' as const,
    };
  const centre = state.centres.find((x) => x.id === assign.centreId) || state.centres[0];
  const myRecords = state.attendance.filter((a) => a.candidateId === cand.id);
  const todayIn = myRecords.find((a) => a.date === today && a.eventType === 'Check-in');
  const todayOut = myRecords.find((a) => a.date === today && a.eventType === 'Check-out');
  const nextEvent: 'Check-in' | 'Check-out' | null = !todayIn ? 'Check-in' : !todayOut ? 'Check-out' : null;
  const completionPct = cand.duties ? Math.round((cand.completed / cand.duties) * 100) : 100;

  const openPhoto = (rec: AttendanceRecord) => {
    setPhotoModal(rec);
    dialogRef.current?.showModal();
  };

  const handleRealGps = () => {
    if (!navigator.geolocation) {
      notify('Geolocation unavailable. Use Inside/Outside simulation.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const dist = calcDistanceMeters(pos.coords.latitude, pos.coords.longitude, centre.lat, centre.lng);
        setGps({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: Math.round(pos.coords.accuracy), distanceM: dist });
        notify('Real browser GPS captured.');
      },
      () => notify('GPS permission blocked. Use Sim Inside/Outside buttons.')
    );
  };

  const handleFileSelfie = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setSelfie(String(reader.result));
    reader.readAsDataURL(file);
  };

  const handleSubmit = () => {
    if (!nextEvent || !gps || !selfie) return;
    const rec = submitAttendance({
      candidateId: cand.id,
      eventType: nextEvent,
      lat: gps.lat,
      lng: gps.lng,
      accuracy: gps.accuracy,
      distanceM: gps.distanceM,
      selfie,
    });
    if (rec) {
      setGps(null);
      setSelfie(null);
      setTab('history');
      notify(`${nextEvent} saved! Status: ${rec.status}`);
    }
  };

  if (!hydrated) return null;

  return (
    <>
      <Navbar />
      <div className="candidate-wrap">
        {/* ==================== MOBILE APP SHELL (ref1.jpg + ref3.png) ==================== */}
        <div className="app-phone">
          <div style={{ padding: '18px 20px 0', flex: 1 }}>
            {/* Top Bar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
              <div>
                <div style={{ fontSize: 12, color: 'var(--ink-3)', fontWeight: 600 }}>Good morning</div>
                <h1 className="font-display" style={{ margin: 0, fontSize: 22, fontWeight: 800, letterSpacing: '-0.02em' }}>
                  {cand.name}
                </h1>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <button
                  type="button"
                  className="icon-circle"
                  aria-label="Notifications"
                  onClick={() => notify('All shift reminders are active on WhatsApp.')}
                >
                  <Bell size={16} />
                </button>
                <img
                  src={imgUrl(cand.photo)}
                  alt={cand.name}
                  onClick={() => setTab('profile')}
                  style={{ width: 38, height: 38, borderRadius: 999, objectFit: 'cover', border: '2px solid var(--border)', cursor: 'pointer' }}
                />
              </div>
            </div>

            {/* Circular Day Strip (ref1.jpg) */}
            <div className="day-strip" role="group" aria-label="Duty calendar week">
              {DAYS.map((day, idx) => (
                <button
                  key={day.d}
                  type="button"
                  className={`day-pill ${activeDay === idx ? 'active' : ''}`}
                  onClick={() => setActiveDay(idx)}
                >
                  <span style={{ fontSize: 9.5, fontWeight: 700, opacity: activeDay === idx ? 0.8 : 0.6 }}>{day.d}</span>
                  <span style={{ fontSize: 13.5, fontWeight: 800 }}>{day.n}</span>
                </button>
              ))}
            </div>

            {/* ---------- TAB: HOME ---------- */}
            {tab === 'home' && (
              <div className="fade-up" style={{ display: 'grid', gap: 14 }}>
                {/* Radial Ring Hero Card (ref1.jpg) */}
                <div className="card" style={{ padding: 18, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontSize: 12, color: 'var(--ink-3)', fontWeight: 600 }}>Completed Duties</div>
                    <div className="font-display" style={{ fontSize: 34, fontWeight: 800, lineHeight: 1.1 }}>
                      {cand.completed}
                      <span style={{ fontSize: 16, color: 'var(--ink-3)', fontWeight: 600 }}>/{cand.duties}</span>
                    </div>
                    <div style={{ marginTop: 6 }}>
                      <span className="pill pill-ok">{completionPct}% Attendance</span>
                    </div>
                  </div>
                  <svg width="88" height="88" viewBox="0 0 90 90" aria-label={`${completionPct}% completed`}>
                    <circle cx="45" cy="45" r="34" fill="none" stroke="var(--surface-alt)" strokeWidth="9" />
                    <circle
                      cx="45"
                      cy="45"
                      r="34"
                      fill="none"
                      stroke="var(--accent-bright)"
                      strokeWidth="9"
                      strokeDasharray={`${Math.round((completionPct / 100) * 213)} 220`}
                      strokeLinecap="round"
                      transform="rotate(-90 45 45)"
                    />
                    <text x="45" y="50" textAnchor="middle" fill="var(--ink)" fontSize="15" fontWeight="800">
                      {completionPct}%
                    </text>
                  </svg>
                </div>

                {/* 3 Sparkline Mini Stat Cards (ref1.jpg) */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                  <div className="card" style={{ padding: 12, borderRadius: 20 }}>
                    <div style={{ fontSize: 10.5, color: 'var(--ink-3)', fontWeight: 700 }}>On-Time</div>
                    <div className="font-display" style={{ fontSize: 20, fontWeight: 800, color: 'var(--ok)', margin: '4px 0' }}>
                      {Math.max(0, cand.completed - cand.late)}
                    </div>
                    <svg viewBox="0 0 60 22" style={{ width: '100%', height: 20 }}>
                      <polyline fill="none" stroke="var(--ok)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" points="2,18 14,12 24,14 36,6 48,9 58,3" />
                    </svg>
                  </div>
                  <div className="card" style={{ padding: 12, borderRadius: 20 }}>
                    <div style={{ fontSize: 10.5, color: 'var(--ink-3)', fontWeight: 700 }}>Late</div>
                    <div className="font-display" style={{ fontSize: 20, fontWeight: 800, color: 'var(--warn)', margin: '4px 0' }}>
                      {cand.late}
                    </div>
                    <svg viewBox="0 0 60 22" style={{ width: '100%', height: 20 }}>
                      {[6, 14, 10, 18, 8, 12].map((h, i) => (
                        <rect key={i} x={i * 10 + 1} y={22 - h} width="5" height={h} rx="2" fill="var(--warn)" opacity={i === 3 ? 1 : 0.4} />
                      ))}
                    </svg>
                  </div>
                  <div className="card" style={{ padding: 12, borderRadius: 20 }}>
                    <div style={{ fontSize: 10.5, color: 'var(--ink-3)', fontWeight: 700 }}>Rejected</div>
                    <div className="font-display" style={{ fontSize: 20, fontWeight: 800, color: 'var(--accent-3)', margin: '4px 0' }}>
                      {cand.rejected}
                    </div>
                    <svg viewBox="0 0 60 22" style={{ width: '100%', height: 20 }}>
                      <path d="M2 12 Q16 2 30 12 T58 12" fill="none" stroke="var(--accent-3)" strokeWidth="2.4" strokeLinecap="round" />
                    </svg>
                  </div>
                </div>

                {/* Olive Today's Duty Tactile Card (ref3.png) */}
                <div className="card-olive" style={{ padding: 20 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                    <div>
                      <div style={{ fontSize: 11.5, opacity: 0.85, fontWeight: 700 }}>{assign.project}</div>
                      <h2 className="font-display" style={{ margin: '2px 0 0', fontSize: 19, fontWeight: 800 }}>{centre.name}</h2>
                      <div style={{ fontSize: 12, opacity: 0.85 }}>{centre.city}, {centre.state}</div>
                    </div>
                    <button
                      type="button"
                      aria-label="Open duty details"
                      onClick={() => setTab('duty')}
                      style={{ width: 36, height: 36, borderRadius: 999, border: 'none', background: '#111318', color: '#fff', display: 'grid', placeItems: 'center', cursor: 'pointer', flex: 'none' }}
                    >
                      <ArrowUpRight size={16} />
                    </button>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 10 }}>
                    <div>
                      <div style={{ fontSize: 11, opacity: 0.8 }}>Reporting Time</div>
                      <div className="font-display" style={{ fontSize: 24, fontWeight: 800 }}>{assign.reportingTime}</div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm"
                      style={{ background: '#fff', color: '#111318' }}
                      onClick={() => setTab(nextEvent ? 'checkin' : 'history')}
                    >
                      <Camera size={14} /> {nextEvent ? `Start ${nextEvent}` : 'All Submitted'}
                    </button>
                  </div>
                </div>

                {/* Recent Activity Preview */}
                <div className="card" style={{ padding: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <h3 style={{ margin: 0, fontSize: 14.5, fontWeight: 800 }}>Latest Attendance</h3>
                    <button type="button" onClick={() => setTab('history')} style={{ border: 'none', background: 'none', color: 'var(--accent)', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
                      View all
                    </button>
                  </div>
                  {myRecords.slice(0, 2).map((r) => (
                    <div
                      key={r.id}
                      onClick={() => openPhoto(r)}
                      style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 0', borderTop: '1px solid var(--border)', cursor: 'pointer' }}
                    >
                      <img src={imgUrl(r.selfie)} alt={r.eventType} style={{ width: 42, height: 42, borderRadius: 12, objectFit: 'cover' }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 13.5, fontWeight: 700 }}>{r.eventType} &bull; {r.date}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--ink-3)' }}>{r.timestamp} &bull; {r.distanceM}m</div>
                      </div>
                      <span className={`pill ${r.status === 'Approved' ? 'pill-ok' : r.status === 'Review Required' ? 'pill-warn' : r.status === 'Rejected' ? 'pill-bad' : 'pill-accent'}`}>
                        {r.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ---------- TAB: MY DUTY ---------- */}
            {tab === 'duty' && (
              <div className="fade-up" style={{ display: 'grid', gap: 14 }}>
                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                  <img src={imgUrl('/images/exam-centre.jpg')} alt={centre.name} style={{ width: '100%', height: 155, objectFit: 'cover' }} />
                  <div style={{ padding: 18 }}>
                    <span className="pill pill-accent" style={{ marginBottom: 8 }}>{assign.project}</span>
                    <h2 className="font-display" style={{ margin: '0 0 6px', fontSize: 20 }}>{centre.name}</h2>
                    <p style={{ margin: '0 0 12px', fontSize: 13, color: 'var(--ink-2)' }}>
                      {centre.address}, {centre.city}, {centre.state}
                    </p>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: 12.5, background: 'var(--surface-alt)', padding: 12, borderRadius: 14, marginBottom: 14 }}>
                      <div><span style={{ color: 'var(--ink-3)' }}>Job Role</span><div style={{ fontWeight: 800 }}>{assign.role}</div></div>
                      <div><span style={{ color: 'var(--ink-3)' }}>Reporting</span><div style={{ fontWeight: 800 }}>{assign.reportingTime}</div></div>
                      <div><span style={{ color: 'var(--ink-3)' }}>Shift</span><div style={{ fontWeight: 800 }}>{assign.shift.split(' ')[0]}</div></div>
                      <div><span style={{ color: 'var(--ink-3)' }}>GPS Radius</span><div style={{ fontWeight: 800 }}>{centre.radius} metres</div></div>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <a
                        className="btn btn-surface btn-sm"
                        style={{ flex: 1 }}
                        target="_blank"
                        rel="noopener"
                        href={`https://maps.google.com/?q=${centre.lat},${centre.lng}`}
                      >
                        <Navigation size={14} /> Directions
                      </a>
                      <button type="button" className="btn btn-dark btn-sm" style={{ flex: 1 }} onClick={() => setTab('checkin')}>
                        <Camera size={14} /> {nextEvent || 'Done'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ---------- TAB: GPS + SELFIE CHECK-IN / OUT ---------- */}
            {tab === 'checkin' && (
              <div className="fade-up" style={{ display: 'grid', gap: 14 }}>
                {!nextEvent ? (
                  <div className="card" style={{ textAlign: 'center', padding: 28 }}>
                    <CheckCircle2 size={42} style={{ color: 'var(--ok)', margin: '0 auto 10px' }} />
                    <h2 className="font-display" style={{ margin: '0 0 6px' }}>Today&apos;s Duty Submitted!</h2>
                    <p style={{ margin: '0 0 16px', fontSize: 13.5, color: 'var(--ink-2)' }}>
                      Both Check-in and Check-out are recorded. Duplicate entries are blocked automatically.
                    </p>
                    <button type="button" className="btn btn-dark btn-sm" onClick={() => setTab('history')}>View Attendance History</button>
                  </div>
                ) : (
                  <div className="card" style={{ padding: 18 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                      <span className="font-mono" style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--accent)' }}>
                        {nextEvent.toUpperCase()} VERIFICATION
                      </span>
                      <span className="pill pill-neutral">Radius {centre.radius}m</span>
                    </div>
                    <h2 className="font-display" style={{ margin: '0 0 14px', fontSize: 19 }}>{centre.name}</h2>

                    {/* Step 1: GPS */}
                    <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 6 }}>1. Capture Event-Only GPS</div>
                    <button type="button" className="btn btn-surface btn-sm" style={{ width: '100%', marginBottom: 8 }} onClick={handleRealGps}>
                      <MapPin size={15} /> Use Real Browser GPS
                    </button>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 10 }}>
                      <button
                        type="button"
                        className="btn btn-ok btn-sm"
                        onClick={() => setGps({ lat: centre.lat + 0.0003, lng: centre.lng + 0.0002, accuracy: 12, distanceM: 42 })}
                      >
                        Sim Inside (42m)
                      </button>
                      <button
                        type="button"
                        className="btn btn-warn btn-sm"
                        onClick={() => setGps({ lat: centre.lat + 0.0031, lng: centre.lng + 0.0018, accuracy: 39, distanceM: 380 })}
                      >
                        Sim Drift (380m)
                      </button>
                    </div>
                    {gps && (
                      <div style={{ background: 'var(--surface-alt)', borderRadius: 14, padding: 11, fontSize: 12, marginBottom: 14 }}>
                        <div className="font-mono">{gps.lat.toFixed(4)}, {gps.lng.toFixed(4)} &bull; &plusmn;{gps.accuracy}m</div>
                        <div style={{ marginTop: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <strong>Distance: {gps.distanceM}m</strong>
                          {gps.distanceM <= centre.radius ? (
                            <span className="pill pill-ok">Within Radius</span>
                          ) : (
                            <span className="pill pill-warn">Will Flag Review</span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Step 2: Selfie */}
                    <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 6 }}>2. Live Selfie Evidence</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 10 }}>
                      <label className="btn btn-surface btn-sm" style={{ cursor: 'pointer' }}>
                        <Camera size={14} /> Camera / Upload
                        <input type="file" accept="image/*" capture="user" onChange={handleFileSelfie} className="visually-hidden" />
                      </label>
                      <button type="button" className="btn btn-surface btn-sm" onClick={() => setSelfie(imgUrl(cand.photo))}>
                        Use Demo Selfie
                      </button>
                    </div>
                    {selfie && (
                      <img
                        src={selfie}
                        alt="Selfie preview"
                        style={{ width: '100%', height: 185, objectFit: 'cover', borderRadius: 16, border: '1px solid var(--border)', marginBottom: 14 }}
                      />
                    )}

                    <button
                      type="button"
                      className="btn btn-accent"
                      style={{ width: '100%' }}
                      disabled={!gps || !selfie}
                      onClick={handleSubmit}
                    >
                      Submit {nextEvent} &amp; Save Receipt
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* ---------- TAB: HISTORY ---------- */}
            {tab === 'history' && (
              <div className="fade-up" style={{ display: 'grid', gap: 10 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-3)' }}>
                  Tap any card to open full selfie &amp; GPS receipt
                </div>
                {myRecords.length === 0 && (
                  <div className="card"><p style={{ margin: 0, fontSize: 13, color: 'var(--ink-3)' }}>No records yet.</p></div>
                )}
                {myRecords.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    className="card card-hover"
                    onClick={() => openPhoto(r)}
                    style={{ padding: 14, display: 'flex', gap: 12, alignItems: 'center', textAlign: 'left', width: '100%', cursor: 'pointer' }}
                  >
                    <img src={imgUrl(r.selfie)} alt={`${r.eventType} selfie`} style={{ width: 54, height: 54, borderRadius: 14, objectFit: 'cover', flex: 'none' }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                        <strong style={{ fontSize: 14 }}>{r.eventType}</strong>
                        <span className={`pill ${r.status === 'Approved' ? 'pill-ok' : r.status === 'Review Required' ? 'pill-warn' : r.status === 'Rejected' ? 'pill-bad' : 'pill-accent'}`}>
                          {r.status}
                        </span>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--ink-2)', marginTop: 2 }}>{r.date} &bull; {r.timestamp} &bull; {r.distanceM}m</div>
                      <div style={{ fontSize: 11.5, color: 'var(--ink-3)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {r.remarks}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* ---------- TAB: PROFILE ---------- */}
            {tab === 'profile' && (
              <div className="fade-up" style={{ display: 'grid', gap: 14 }}>
                <div className="card" style={{ textAlign: 'center', padding: 24 }}>
                  <img src={imgUrl(cand.photo)} alt={cand.name} style={{ width: 84, height: 84, borderRadius: 999, objectFit: 'cover', margin: '0 auto 12px', border: '3px solid var(--accent-soft)' }} />
                  <h2 className="font-display" style={{ margin: '0 0 2px', fontSize: 21 }}>{cand.name}</h2>
                  <div style={{ fontSize: 13, color: 'var(--ink-3)', marginBottom: 12 }}>{cand.id} &bull; {cand.role}</div>
                  <div style={{ display: 'grid', gap: 8, textAlign: 'left', fontSize: 13, background: 'var(--surface-alt)', padding: 14, borderRadius: 16, marginBottom: 16 }}>
                    <div><strong>Mobile:</strong> {cand.mobile}</div>
                    <div><strong>Email:</strong> {cand.email}</div>
                    <div><strong>Base City:</strong> {cand.city}, {cand.state}</div>
                    <div><strong>Joined:</strong> {cand.joined}</div>
                  </div>
                  <button type="button" className="btn btn-surface btn-sm" style={{ width: '100%' }} onClick={() => { logoutCandidate(); }}>
                    <LogOut size={14} /> Sign Out Candidate
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Floating Bottom Dock (ref1.jpg style) */}
          <nav className="dock" aria-label="Candidate app navigation">
            {([
              { id: 'home', label: 'Home', Icon: Home },
              { id: 'duty', label: 'Duty', Icon: Briefcase },
              { id: 'checkin', label: 'Check', Icon: Camera },
              { id: 'history', label: 'History', Icon: History },
              { id: 'profile', label: 'Profile', Icon: User },
            ] as const).map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                className={`dock-btn ${tab === id ? 'active' : ''}`}
                onClick={() => setTab(id)}
              >
                <Icon size={18} />
                <span>{label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* ==================== RIGHT RAIL: QUICK DEMO CONTROLS ==================== */}
        <div style={{ display: 'grid', gap: 20 }}>
          <div className="card">
            <h2 className="font-display" style={{ margin: '0 0 6px', fontSize: 22 }}>Switch Demo Candidate</h2>
            <p style={{ margin: '0 0 14px', fontSize: 14, color: 'var(--ink-2)' }}>
              Test the experience from any staff role — every check-in saves locally and instantly appears in the Admin Panel.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
              {state.candidates.slice(0, 4).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className="card card-hover"
                  onClick={() => { loginCandidate(c.mobile); setTab('home'); setGps(null); setSelfie(null); notify(`Switched to ${c.name}`); }}
                  style={{
                    padding: 12,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    cursor: 'pointer',
                    textAlign: 'left',
                    borderColor: cand.id === c.id ? 'var(--accent)' : 'var(--border)',
                    background: cand.id === c.id ? 'var(--accent-soft)' : 'var(--surface)',
                  }}
                >
                  <img src={imgUrl(c.photo)} alt={c.name} style={{ width: 40, height: 40, borderRadius: 999, objectFit: 'cover' }} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 700 }}>{c.name}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--ink-3)' }}>{c.role}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 className="font-display" style={{ margin: '0 0 10px', fontSize: 19 }}>Live Sync with Central Admin</h3>
            <p style={{ margin: '0 0 16px', fontSize: 14, color: 'var(--ink-2)' }}>
              Submit a Check-in or Check-out inside the phone preview (try <strong>Sim Drift 380m</strong> to see automatic flagging),
              then jump to the Admin Panel to review your selfie and approve it.
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link href="/admin" className="btn btn-dark">Open Admin Panel</Link>
              <Link href="/login" className="btn btn-surface">Switch Login Portal</Link>
            </div>
          </div>
        </div>
      </div>

      {/* Selfie Receipt Modal */}
      <dialog ref={dialogRef} className="app-dialog" aria-labelledby="receipt-title">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h2 id="receipt-title" className="font-display" style={{ margin: 0, fontSize: 19 }}>
            Attendance Evidence Receipt
          </h2>
          <button type="button" className="icon-circle" onClick={() => dialogRef.current?.close()} aria-label="Close">
            <X size={16} />
          </button>
        </div>
        {photoModal && (
          <div style={{ display: 'grid', gap: 12 }}>
            <img src={imgUrl(photoModal.selfie)} alt="Evidence selfie" style={{ width: '100%', maxHeight: 300, objectFit: 'cover', borderRadius: 16 }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong>{photoModal.eventType} &bull; {photoModal.date}</strong>
              <span className={`pill ${photoModal.status === 'Approved' ? 'pill-ok' : photoModal.status === 'Review Required' ? 'pill-warn' : 'pill-accent'}`}>
                {photoModal.status}
              </span>
            </div>
            <div className="font-mono" style={{ fontSize: 12, background: 'var(--surface-alt)', padding: 12, borderRadius: 12 }}>
              Centre: {photoModal.centreName}<br />
              Time: {photoModal.timestamp} | Distance: {photoModal.distanceM}m (±{photoModal.accuracy}m)<br />
              Coords: {photoModal.lat.toFixed(5)}, {photoModal.lng.toFixed(5)}
            </div>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-2)' }}>
              <strong>Admin Remarks:</strong> {photoModal.remarks}
            </p>
          </div>
        )}
      </dialog>

      {toast && (
        <div className="toast-banner" role="status">
          <Clock size={15} /> {toast}
        </div>
      )}
    </>
  );
}
