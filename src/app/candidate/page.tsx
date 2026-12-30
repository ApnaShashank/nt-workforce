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
  Clock,
  LogOut,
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
      <div className="candidate-grid">
        {/* ==================== MOBILE PWA FRAME ==================== */}
        <div className="phone-frame">
          <div style={{ padding: '20px 20px 0', flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: 12, color: 'var(--mu)', fontWeight: 600 }}>{cand.id} &bull; {cand.role}</div>
                <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, letterSpacing: '-0.02em' }}>{cand.name}</h1>
              </div>
              <img
                src={imgUrl(cand.photo)}
                alt={cand.name}
                onClick={() => setTab('profile')}
                style={{ width: 40, height: 40, borderRadius: 999, objectFit: 'cover', border: '1.5px solid var(--border)', cursor: 'pointer' }}
              />
            </div>

            {/* Clean Day Strip */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 6, marginBottom: 16 }}>
              {DAYS.map((day, idx) => (
                <button
                  key={day.d}
                  type="button"
                  onClick={() => setActiveDay(idx)}
                  style={{
                    borderRadius: 14,
                    padding: '7px 2px',
                    border: '1px solid var(--border)',
                    background: activeDay === idx ? '#141414' : 'var(--surface-pure)',
                    color: activeDay === idx ? '#ffffff' : 'var(--tx)',
                    cursor: 'pointer',
                    display: 'grid',
                    placeItems: 'center',
                    gap: 2,
                  }}
                >
                  <span style={{ fontSize: 9.5, fontWeight: 600, opacity: 0.7 }}>{day.d}</span>
                  <span style={{ fontSize: 13, fontWeight: 700 }}>{day.n}</span>
                </button>
              ))}
            </div>

            {tab === 'home' && (
              <div className="fade-up" style={{ display: 'grid', gap: 12 }}>
                <div style={{ background: 'var(--surface-pure)', border: '1px solid var(--border)', borderRadius: 20, padding: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontSize: 12, color: 'var(--mu)', fontWeight: 600 }}>Completed Duties</div>
                    <div style={{ fontSize: 30, fontWeight: 700, lineHeight: 1.15 }}>
                      {cand.completed}<span style={{ fontSize: 15, color: 'var(--mu)' }}>/{cand.duties}</span>
                    </div>
                    <span className="pill pill-ok" style={{ marginTop: 6 }}>{completionPct}% On-time</span>
                  </div>
                  <svg width="76" height="76" viewBox="0 0 90 90">
                    <circle cx="45" cy="45" r="34" fill="none" stroke="var(--surface-subtle)" strokeWidth="8" />
                    <circle
                      cx="45"
                      cy="45"
                      r="34"
                      fill="none"
                      stroke="var(--ac)"
                      strokeWidth="8"
                      strokeDasharray={`${Math.round((completionPct / 100) * 213)} 220`}
                      strokeLinecap="round"
                      transform="rotate(-90 45 45)"
                    />
                    <text x="45" y="50" textAnchor="middle" fill="var(--tx)" fontSize="15" fontWeight="700">{completionPct}%</text>
                  </svg>
                </div>

                <div style={{ background: '#141414', color: '#ffffff', borderRadius: 22, padding: 18 }}>
                  <div style={{ fontSize: 11.5, color: '#bcd8d5', fontWeight: 600 }}>{assign.project}</div>
                  <h2 style={{ margin: '3px 0 2px', fontSize: 18, fontWeight: 700 }}>{centre.name}</h2>
                  <div style={{ fontSize: 12.5, opacity: 0.78, marginBottom: 14 }}>{centre.city}, {centre.state} &bull; {assign.reportingTime}</div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="btn btn-sm"
                      style={{ background: '#bcd8d5', color: '#141414', flex: 1 }}
                      onClick={() => setTab(nextEvent ? 'checkin' : 'history')}
                    >
                      <Camera size={14} /> {nextEvent ? `Mark ${nextEvent}` : 'Completed'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      style={{ background: 'rgba(255,255,255,0.14)', color: '#fff' }}
                      onClick={() => setTab('duty')}
                    >
                      Details
                    </button>
                  </div>
                </div>

                <div style={{ background: 'var(--surface-pure)', border: '1px solid var(--border)', borderRadius: 20, padding: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <strong style={{ fontSize: 14 }}>Recent Attendance</strong>
                    <button type="button" onClick={() => setTab('history')} style={{ border: 'none', background: 'none', color: 'var(--ac)', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>All</button>
                  </div>
                  {myRecords.slice(0, 2).map((r) => (
                    <div key={r.id} onClick={() => openPhoto(r)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderTop: '1px solid var(--border)', cursor: 'pointer' }}>
                      <img src={imgUrl(r.selfie)} alt={r.eventType} style={{ width: 40, height: 40, borderRadius: 10, objectFit: 'cover' }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 700 }}>{r.eventType} &bull; {r.date}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--mu)' }}>{r.timestamp} &bull; {r.distanceM}m</div>
                      </div>
                      <span className={`pill ${r.status === 'Approved' ? 'pill-ok' : r.status === 'Review Required' ? 'pill-warn' : r.status === 'Rejected' ? 'pill-bad' : 'pill-neutral'}`}>{r.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'duty' && (
              <div className="fade-up" style={{ background: 'var(--surface-pure)', border: '1px solid var(--border)', borderRadius: 22, overflow: 'hidden' }}>
                <img src={imgUrl('/images/exam-centre.jpg')} alt={centre.name} style={{ width: '100%', height: 150, objectFit: 'cover' }} />
                <div style={{ padding: 16 }}>
                  <span className="pill pill-mint" style={{ marginBottom: 8 }}>{assign.project}</span>
                  <h2 style={{ margin: '0 0 4px', fontSize: 19, fontWeight: 700 }}>{centre.name}</h2>
                  <p style={{ margin: '0 0 12px', fontSize: 13, color: 'var(--mu)' }}>{centre.address}, {centre.city}</p>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 12.5, background: 'var(--surface-subtle)', padding: 12, borderRadius: 14, marginBottom: 14 }}>
                    <div><span style={{ color: 'var(--mu)' }}>Role</span><div style={{ fontWeight: 700 }}>{assign.role}</div></div>
                    <div><span style={{ color: 'var(--mu)' }}>Reporting</span><div style={{ fontWeight: 700 }}>{assign.reportingTime}</div></div>
                    <div><span style={{ color: 'var(--mu)' }}>Shift</span><div style={{ fontWeight: 700 }}>{assign.shift.split(' ')[0]}</div></div>
                    <div><span style={{ color: 'var(--mu)' }}>Radius</span><div style={{ fontWeight: 700 }}>{centre.radius}m</div></div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <a className="btn btn-surface btn-sm" style={{ flex: 1 }} target="_blank" rel="noopener" href={`https://maps.google.com/?q=${centre.lat},${centre.lng}`}>
                      <Navigation size={14} /> Map
                    </a>
                    <button type="button" className="btn btn-dark btn-sm" style={{ flex: 1 }} onClick={() => setTab('checkin')}>
                      <Camera size={14} /> {nextEvent || 'Done'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {tab === 'checkin' && (
              <div className="fade-up" style={{ background: 'var(--surface-pure)', border: '1px solid var(--border)', borderRadius: 22, padding: 18 }}>
                {!nextEvent ? (
                  <div style={{ textAlign: 'center', padding: 18 }}>
                    <CheckCircle2 size={38} style={{ color: 'var(--ok)', margin: '0 auto 10px' }} />
                    <h2 style={{ margin: '0 0 6px', fontSize: 18 }}>Today&apos;s Duty Complete</h2>
                    <p style={{ margin: '0 0 14px', fontSize: 13, color: 'var(--mu)' }}>Check-in and Check-out already submitted.</p>
                    <button type="button" className="btn btn-dark btn-sm" onClick={() => setTab('history')}>View History</button>
                  </div>
                ) : (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <span className="font-mono" style={{ fontSize: 11.5, color: 'var(--ac)', fontWeight: 600 }}>{nextEvent.toUpperCase()}</span>
                      <span className="pill pill-neutral">Max {centre.radius}m</span>
                    </div>
                    <h2 style={{ margin: '0 0 14px', fontSize: 18, fontWeight: 700 }}>{centre.name}</h2>

                    <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--mu)', marginBottom: 6 }}>1. Location Verification</div>
                    <button type="button" className="btn btn-surface btn-sm" style={{ width: '100%', marginBottom: 8 }} onClick={handleRealGps}>
                      <MapPin size={14} /> Capture Real Browser GPS
                    </button>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 10 }}>
                      <button type="button" className="btn btn-ok btn-sm" onClick={() => setGps({ lat: centre.lat + 0.0003, lng: centre.lng + 0.0002, accuracy: 12, distanceM: 42 })}>Sim Inside (42m)</button>
                      <button type="button" className="btn btn-warn btn-sm" onClick={() => setGps({ lat: centre.lat + 0.0031, lng: centre.lng + 0.0018, accuracy: 39, distanceM: 380 })}>Sim Drift (380m)</button>
                    </div>
                    {gps && (
                      <div style={{ background: 'var(--surface-subtle)', borderRadius: 12, padding: 10, fontSize: 12, marginBottom: 12 }}>
                        <div className="font-mono">{gps.lat.toFixed(4)}, {gps.lng.toFixed(4)} (&plusmn;{gps.accuracy}m)</div>
                        <div style={{ marginTop: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <strong>{gps.distanceM}m from centre</strong>
                          <span className={`pill ${gps.distanceM <= centre.radius ? 'pill-ok' : 'pill-warn'}`}>
                            {gps.distanceM <= centre.radius ? 'Inside' : 'Review Flag'}
                          </span>
                        </div>
                      </div>
                    )}

                    <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--mu)', marginBottom: 6 }}>2. Live Selfie</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 10 }}>
                      <label className="btn btn-surface btn-sm" style={{ cursor: 'pointer' }}>
                        <Camera size={14} /> Camera
                        <input type="file" accept="image/*" capture="user" onChange={handleFileSelfie} className="visually-hidden" />
                      </label>
                      <button type="button" className="btn btn-surface btn-sm" onClick={() => setSelfie(imgUrl(cand.photo))}>Sample Selfie</button>
                    </div>
                    {selfie && <img src={selfie} alt="Selfie preview" style={{ width: '100%', height: 170, objectFit: 'cover', borderRadius: 14, marginBottom: 12 }} />}

                    <button type="button" className="btn btn-dark" style={{ width: '100%' }} disabled={!gps || !selfie} onClick={handleSubmit}>
                      Submit {nextEvent}
                    </button>
                  </>
                )}
              </div>
            )}

            {tab === 'history' && (
              <div className="fade-up" style={{ display: 'grid', gap: 10 }}>
                {myRecords.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => openPhoto(r)}
                    style={{
                      background: 'var(--surface-pure)',
                      border: '1px solid var(--border)',
                      borderRadius: 18,
                      padding: 12,
                      display: 'flex',
                      gap: 12,
                      alignItems: 'center',
                      textAlign: 'left',
                      width: '100%',
                      cursor: 'pointer',
                    }}
                  >
                    <img src={imgUrl(r.selfie)} alt={r.eventType} style={{ width: 50, height: 50, borderRadius: 12, objectFit: 'cover', flex: 'none' }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong style={{ fontSize: 13.5 }}>{r.eventType}</strong>
                        <span className={`pill ${r.status === 'Approved' ? 'pill-ok' : r.status === 'Review Required' ? 'pill-warn' : r.status === 'Rejected' ? 'pill-bad' : 'pill-neutral'}`}>{r.status}</span>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--mu)' }}>{r.date} &bull; {r.timestamp} &bull; {r.distanceM}m</div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {tab === 'profile' && (
              <div className="fade-up" style={{ background: 'var(--surface-pure)', border: '1px solid var(--border)', borderRadius: 22, padding: 20, textAlign: 'center' }}>
                <img src={imgUrl(cand.photo)} alt={cand.name} style={{ width: 76, height: 76, borderRadius: 999, objectFit: 'cover', margin: '0 auto 10px' }} />
                <h2 style={{ margin: '0 0 2px', fontSize: 20, fontWeight: 700 }}>{cand.name}</h2>
                <div style={{ fontSize: 13, color: 'var(--mu)', marginBottom: 14 }}>{cand.id} &bull; {cand.role}</div>
                <div style={{ textAlign: 'left', fontSize: 13, background: 'var(--surface-subtle)', padding: 12, borderRadius: 14, display: 'grid', gap: 4, marginBottom: 14 }}>
                  <div><strong>Mobile:</strong> {cand.mobile}</div>
                  <div><strong>Email:</strong> {cand.email}</div>
                  <div><strong>City:</strong> {cand.city}, {cand.state}</div>
                </div>
                <button type="button" className="btn btn-surface btn-sm" style={{ width: '100%' }} onClick={logoutCandidate}>
                  <LogOut size={14} /> Sign Out
                </button>
              </div>
            )}
          </div>

          <nav className="dock" aria-label="Candidate tabs">
            {([
              { id: 'home', label: 'Home', Icon: Home },
              { id: 'duty', label: 'Duty', Icon: Briefcase },
              { id: 'checkin', label: 'Check', Icon: Camera },
              { id: 'history', label: 'History', Icon: History },
              { id: 'profile', label: 'Profile', Icon: User },
            ] as const).map(({ id, label, Icon }) => (
              <button key={id} type="button" className={`dock-btn ${tab === id ? 'active' : ''}`} onClick={() => setTab(id)}>
                <Icon size={17} />
                <span>{label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* ==================== RIGHT RAIL ==================== */}
        <div style={{ display: 'grid', gap: 18 }}>
          <div className="card">
            <h2 style={{ margin: '0 0 6px', fontSize: 20, fontWeight: 700 }}>Switch Demo Candidate</h2>
            <p style={{ margin: '0 0 14px', fontSize: 13.5, color: 'var(--mu)' }}>
              Every Check-in &amp; Selfie saves locally and syncs immediately to the Central Admin Panel.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 10 }}>
              {state.candidates.slice(0, 4).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => { loginCandidate(c.mobile); setTab('home'); setGps(null); setSelfie(null); notify(`Switched to ${c.name}`); }}
                  style={{
                    padding: 12,
                    borderRadius: 16,
                    border: `1px solid ${cand.id === c.id ? 'var(--tx)' : 'var(--border)'}`,
                    background: cand.id === c.id ? 'var(--surface-subtle)' : 'var(--surface-pure)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <img src={imgUrl(c.photo)} alt={c.name} style={{ width: 38, height: 38, borderRadius: 999, objectFit: 'cover' }} />
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 700 }}>{c.name}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--mu)' }}>{c.role}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <strong style={{ fontSize: 15 }}>Review Submissions in Admin</strong>
              <div style={{ fontSize: 13, color: 'var(--mu)' }}>Login with username <code>admin</code> &amp; password <code>admin@123</code>.</div>
            </div>
            <Link href="/admin" className="btn btn-dark btn-sm">Open Admin Panel</Link>
          </div>
        </div>
      </div>

      <dialog ref={dialogRef} className="app-dialog" aria-labelledby="receipt-t">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h2 id="receipt-t" style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Attendance Receipt</h2>
          <button type="button" className="icon-btn" onClick={() => dialogRef.current?.close()} aria-label="Close"><X size={15} /></button>
        </div>
        {photoModal && (
          <div style={{ display: 'grid', gap: 10 }}>
            <img src={imgUrl(photoModal.selfie)} alt="Evidence" style={{ width: '100%', maxHeight: 280, objectFit: 'cover', borderRadius: 16 }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong>{photoModal.eventType} &bull; {photoModal.date}</strong>
              <span className={`pill ${photoModal.status === 'Approved' ? 'pill-ok' : photoModal.status === 'Review Required' ? 'pill-warn' : 'pill-neutral'}`}>{photoModal.status}</span>
            </div>
            <div className="font-mono" style={{ fontSize: 12, background: 'var(--surface-subtle)', padding: 10, borderRadius: 12 }}>
              {photoModal.centreName}<br />
              {photoModal.timestamp} &bull; {photoModal.distanceM}m (&plusmn;{photoModal.accuracy}m)
            </div>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--mu)' }}>{photoModal.remarks}</p>
          </div>
        )}
      </dialog>

      {toast && <div className="toast-banner" role="status"><Clock size={14} /> {toast}</div>}
    </>
  );
}
