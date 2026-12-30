'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import {
  MapPin,
  Camera,
  CheckCircle2,
  Navigation,
  Clock,
  LogOut,
  X,
  User,
  History,
  Briefcase,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import { calcDistanceMeters, imgUrl, useApp, type AttendanceRecord } from '@/lib/store';

type SimpleTab = 'duty' | 'history' | 'profile';

export default function CandidatePage() {
  const { state, hydrated, loginCandidate, logoutCandidate, submitAttendance } = useApp();
  const [tab, setTab] = useState<SimpleTab>('duty');
  const [toast, setToast] = useState('');
  const [gps, setGps] = useState<{ lat: number; lng: number; accuracy: number; distanceM: number } | null>(null);
  const [selfie, setSelfie] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<AttendanceRecord | null>(null);
  const receiptRef = useRef<HTMLDialogElement>(null);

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

  const handleRealGps = () => {
    if (!navigator.geolocation) {
      notify('Browser GPS unavailable. Use Sim Inside/Outside buttons.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const dist = calcDistanceMeters(pos.coords.latitude, pos.coords.longitude, centre.lat, centre.lng);
        setGps({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: Math.round(pos.coords.accuracy), distanceM: dist });
        notify('Real GPS coordinates captured.');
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
      <main className="cand-layout">
        {/* Left: Easy Mobile Candidate View */}
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          {/* Candidate Header */}
          <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <img src={imgUrl(cand.photo)} alt={cand.name} style={{ width: 44, height: 44, borderRadius: 999, objectFit: 'cover', border: '1px solid var(--border)' }} />
              <div>
                <strong style={{ fontSize: 16, display: 'block' }}>{cand.name}</strong>
                <span className="mono" style={{ fontSize: 12, color: 'var(--ink-3)' }}>{cand.id} &bull; {cand.role}</span>
              </div>
            </div>
            <span className="pill pill-ok">{cand.completed}/{cand.duties} Duties</span>
          </div>

          {/* Simple 3-Tab Switcher */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', borderBottom: '1px solid var(--border)', background: 'var(--surface-2)' }}>
            {([
              ['duty', 'Today & Check-In', Briefcase],
              ['history', 'History', History],
              ['profile', 'Profile', User],
            ] as const).map(([id, lbl, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                style={{
                  border: 'none',
                  background: tab === id ? 'var(--surface)' : 'transparent',
                  color: tab === id ? 'var(--primary)' : 'var(--ink-2)',
                  padding: '12px 8px',
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  borderBottom: tab === id ? '2px solid var(--primary)' : '2px solid transparent',
                }}
              >
                <Icon size={15} /> {lbl}
              </button>
            ))}
          </div>

          <div style={{ padding: 20 }}>
            {/* TAB 1: DUTY + 1-2-3 CHECK-IN */}
            {tab === 'duty' && (
              <div className="rise-in" style={{ display: 'grid', gap: 16 }}>
                {/* Assigned Duty Box */}
                <div style={{ background: 'var(--surface-2)', borderRadius: 12, padding: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <span className="pill pill-primary">{assign.project}</span>
                    <a target="_blank" rel="noopener" href={`https://maps.google.com/?q=${centre.lat},${centre.lng}`} style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--primary)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <Navigation size={13} /> Open Map
                    </a>
                  </div>
                  <h2 style={{ margin: '6px 0 4px', fontSize: 18 }}>{centre.name}</h2>
                  <p style={{ margin: '0 0 10px', fontSize: 13, color: 'var(--ink-2)' }}>{centre.address}, {centre.city}</p>
                  <div style={{ display: 'flex', gap: 16, fontSize: 13 }}>
                    <span><strong>Report:</strong> {assign.reportingTime}</span>
                    <span><strong>Radius:</strong> {centre.radius}m</span>
                  </div>
                </div>

                {/* Simple 3-Step Check-in / Check-out */}
                {!nextEvent ? (
                  <div style={{ textAlign: 'center', padding: 20, border: '1px solid var(--border)', borderRadius: 12 }}>
                    <CheckCircle2 size={36} style={{ color: 'var(--ok)', margin: '0 auto 8px' }} />
                    <strong style={{ display: 'block', fontSize: 16 }}>Today&apos;s Check-in &amp; Check-out Done</strong>
                    <p style={{ margin: '4px 0 12px', fontSize: 13, color: 'var(--ink-3)' }}>Duplicate submissions are blocked. View receipts in History.</p>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => setTab('history')}>View History</button>
                  </div>
                ) : (
                  <div style={{ border: '1px solid var(--border)', borderRadius: 12, padding: 16, display: 'grid', gap: 12 }}>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>
                      Mark {nextEvent}
                    </div>

                    <div>
                      <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--ink-3)', marginBottom: 6 }}>Step 1: Get Location</div>
                      <div style={{ display: 'grid', gap: 8 }}>
                        <button type="button" className="btn btn-outline btn-sm" onClick={handleRealGps}>
                          <MapPin size={14} /> Capture Real Browser GPS
                        </button>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                          <button type="button" className="btn btn-ok btn-sm" onClick={() => setGps({ lat: centre.lat + 0.0003, lng: centre.lng + 0.0002, accuracy: 12, distanceM: 42 })}>
                            Sim Inside (42m)
                          </button>
                          <button type="button" className="btn btn-warn btn-sm" onClick={() => setGps({ lat: centre.lat + 0.0031, lng: centre.lng + 0.0018, accuracy: 38, distanceM: 380 })}>
                            Sim Outside (380m)
                          </button>
                        </div>
                      </div>
                      {gps && (
                        <div style={{ marginTop: 8, padding: 10, borderRadius: 8, background: 'var(--surface-2)', fontSize: 12.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span className="mono">{gps.distanceM}m (&plusmn;{gps.accuracy}m)</span>
                          <span className={`pill ${gps.distanceM <= centre.radius ? 'pill-ok' : 'pill-warn'}`}>
                            {gps.distanceM <= centre.radius ? 'Within Radius' : 'Will Flag Review'}
                          </span>
                        </div>
                      )}
                    </div>

                    <div>
                      <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--ink-3)', marginBottom: 6 }}>Step 2: Take Live Selfie</div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                        <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                          <Camera size={14} /> Camera / Photo
                          <input type="file" accept="image/*" capture="user" onChange={handleFileSelfie} className="visually-hidden" />
                        </label>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelfie(imgUrl(cand.photo))}>
                          Use Demo Selfie
                        </button>
                      </div>
                      {selfie && (
                        <img src={selfie} alt="Selfie preview" style={{ marginTop: 10, width: '100%', height: 170, objectFit: 'cover', borderRadius: 10, border: '1px solid var(--border)' }} />
                      )}
                    </div>

                    <button type="button" className="btn btn-primary" disabled={!gps || !selfie} onClick={handleSubmit}>
                      Confirm {nextEvent}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: HISTORY */}
            {tab === 'history' && (
              <div className="rise-in" style={{ display: 'grid', gap: 10 }}>
                <div style={{ fontSize: 12.5, color: 'var(--ink-3)' }}>Click any attendance item to view selfie &amp; GPS receipt.</div>
                {myRecords.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => { setReceipt(r); receiptRef.current?.showModal(); }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: 12,
                      borderRadius: 12,
                      border: '1px solid var(--border)',
                      background: 'var(--surface)',
                      cursor: 'pointer',
                      textAlign: 'left',
                      width: '100%',
                    }}
                  >
                    <img src={imgUrl(r.selfie)} alt={r.eventType} style={{ width: 52, height: 52, borderRadius: 10, objectFit: 'cover', flex: 'none' }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong>{r.eventType}</strong>
                        <span className={`pill ${r.status === 'Approved' ? 'pill-ok' : r.status === 'Review Required' ? 'pill-warn' : r.status === 'Rejected' ? 'pill-bad' : 'pill-primary'}`}>{r.status}</span>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--ink-2)', marginTop: 2 }}>{r.date} &bull; {r.timestamp} &bull; {r.distanceM}m</div>
                      <div style={{ fontSize: 11.5, color: 'var(--ink-3)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.remarks}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* TAB 3: PROFILE */}
            {tab === 'profile' && (
              <div className="rise-in" style={{ display: 'grid', gap: 12 }}>
                <div style={{ background: 'var(--surface-2)', borderRadius: 12, padding: 16, display: 'grid', gap: 6, fontSize: 14 }}>
                  <div><strong>Employee ID:</strong> {cand.id}</div>
                  <div><strong>Mobile:</strong> {cand.mobile}</div>
                  <div><strong>Role:</strong> {cand.role}</div>
                  <div><strong>Location:</strong> {cand.city}, {cand.state}</div>
                  <div><strong>Joined:</strong> {cand.joined}</div>
                </div>
                <button type="button" className="btn btn-outline btn-sm" onClick={logoutCandidate}>
                  <LogOut size={14} /> Sign Out Candidate
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right: Switch Candidate + Quick Admin Jump */}
        <div style={{ display: 'grid', gap: 18 }}>
          <div className="card">
            <h2 style={{ margin: '0 0 6px', fontSize: 19 }}>Switch Demo Staff Member</h2>
            <p style={{ margin: '0 0 14px', fontSize: 14, color: 'var(--ink-2)' }}>
              Test any role. New check-ins save locally in your browser and appear live in the Admin Panel.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 10 }}>
              {state.candidates.slice(0, 4).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => { loginCandidate(c.mobile); setTab('duty'); setGps(null); setSelfie(null); notify(`Switched to ${c.name}`); }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: 12,
                    borderRadius: 12,
                    border: `1px solid ${cand.id === c.id ? 'var(--primary)' : 'var(--border)'}`,
                    background: cand.id === c.id ? 'var(--primary-soft)' : 'var(--surface)',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <img src={imgUrl(c.photo)} alt={c.name} style={{ width: 40, height: 40, borderRadius: 999, objectFit: 'cover' }} />
                  <div>
                    <strong style={{ display: 'block', fontSize: 14 }}>{c.name}</strong>
                    <span style={{ fontSize: 12, color: 'var(--ink-3)' }}>{c.role}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <strong style={{ fontSize: 15, display: 'block' }}>Verify Check-ins in Central Admin</strong>
              <span style={{ fontSize: 13.5, color: 'var(--ink-2)' }}>Use username <code>admin</code> and password <code>admin@123</code>.</span>
            </div>
            <Link href="/admin" className="btn btn-primary btn-sm">Open Admin Panel</Link>
          </div>
        </div>
      </main>

      <dialog ref={receiptRef} className="app-dialog" aria-labelledby="rec-title">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h2 id="rec-title" style={{ margin: 0, fontSize: 18 }}>Attendance Evidence Receipt</h2>
          <button type="button" className="icon-btn" onClick={() => receiptRef.current?.close()} aria-label="Close"><X size={15} /></button>
        </div>
        {receipt && (
          <div style={{ display: 'grid', gap: 10 }}>
            <img src={imgUrl(receipt.selfie)} alt="Selfie evidence" style={{ width: '100%', maxHeight: 280, objectFit: 'cover', borderRadius: 12 }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong>{receipt.eventType} &bull; {receipt.date}</strong>
              <span className={`pill ${receipt.status === 'Approved' ? 'pill-ok' : receipt.status === 'Review Required' ? 'pill-warn' : 'pill-primary'}`}>{receipt.status}</span>
            </div>
            <div className="mono" style={{ fontSize: 12, background: 'var(--surface-2)', padding: 10, borderRadius: 10 }}>
              {receipt.centreName}<br />
              {receipt.timestamp} &bull; {receipt.distanceM}m (&plusmn;{receipt.accuracy}m)
            </div>
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ink-2)' }}>{receipt.remarks}</p>
          </div>
        )}
      </dialog>

      {toast && <div className="toast" role="status"><Clock size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />{toast}</div>}
    </>
  );
}
