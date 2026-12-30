'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  ClipboardCheck,
  Users,
  Building2,
  CalendarPlus,
  FileSpreadsheet,
  TrendingUp,
  Bell,
  Shield,
  Settings,
  LogOut,
  Plus,
  Upload,
  Download,
  Printer,
  Check,
  X,
  Lock,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import {
  imgUrl,
  THEMES,
  useApp,
  type AttendanceRecord,
  type AttendanceStatus,
  type Candidate,
} from '@/lib/store';

type AdminTab =
  | 'overview'
  | 'approvals'
  | 'candidates'
  | 'centres'
  | 'assign'
  | 'reports'
  | 'performance'
  | 'notifications'
  | 'audit'
  | 'settings';

const SIDE_ITEMS: { id: AdminTab; label: string; Icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', Icon: LayoutDashboard },
  { id: 'approvals', label: 'Approvals', Icon: ClipboardCheck },
  { id: 'candidates', label: 'Candidates', Icon: Users },
  { id: 'centres', label: 'Centres', Icon: Building2 },
  { id: 'assign', label: 'Duty Assign', Icon: CalendarPlus },
  { id: 'reports', label: 'Reports', Icon: FileSpreadsheet },
  { id: 'performance', label: 'Performance', Icon: TrendingUp },
  { id: 'notifications', label: 'WhatsApp', Icon: Bell },
  { id: 'audit', label: 'Audit Logs', Icon: Shield },
  { id: 'settings', label: 'Settings', Icon: Settings },
];

export default function AdminPage() {
  const {
    state,
    hydrated,
    setTheme,
    loginAdmin,
    logoutAdmin,
    reviewAttendance,
    addCandidate,
    toggleCandidateStatus,
    bulkImportDemo,
    addCentre,
    assignDuty,
    toggleWhatsappRule,
    updateSettings,
    resetAll,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQ, setSearchQ] = useState('');
  const [toast, setToast] = useState('');

  const [u, setU] = useState('');
  const [p, setP] = useState('');
  const [gateErr, setGateErr] = useState('');

  const reviewRef = useRef<HTMLDialogElement>(null);
  const [reviewRec, setReviewRec] = useState<AttendanceRecord | null>(null);
  const [remarks, setRemarks] = useState('');

  const photoRef = useRef<HTMLDialogElement>(null);
  const [photoRec, setPhotoRec] = useState<AttendanceRecord | null>(null);

  const addCandRef = useRef<HTMLDialogElement>(null);
  const [ncName, setNcName] = useState('');
  const [ncMob, setNcMob] = useState('');
  const [ncRole, setNcRole] = useState<Candidate['role']>('Invigilator');
  const [ncCity, setNcCity] = useState('Delhi');
  const [ncState, setNcState] = useState('Delhi');
  const [ncErr, setNcErr] = useState('');

  const [ctName, setCtName] = useState('');
  const [ctAddr, setCtAddr] = useState('');
  const [ctCity, setCtCity] = useState('');
  const [ctState, setCtState] = useState('');
  const [ctRadius, setCtRadius] = useState(150);

  const [asgCand, setAsgCand] = useState('');
  const [asgCtr, setAsgCtr] = useState('');
  const [asgProj, setAsgProj] = useState('SSC CGL Tier-II 2026');
  const [asgDate, setAsgDate] = useState(new Date().toISOString().slice(0, 10));
  const [asgTime, setAsgTime] = useState('07:15 AM');
  const [asgShift, setAsgShift] = useState('Morning Shift (08:00 – 13:00)');

  const [compName, setCompName] = useState(state.companyName);
  const [defRad, setDefRad] = useState(state.defaultRadius);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  if (!hydrated) return null;

  if (!state.isAdminLoggedIn) {
    return (
      <>
        <Navbar />
        <div className="auth-stage" style={{ minHeight: 'calc(100vh - 64px)' }}>
          <div className="auth-card fade-up">
            <div style={{ width: 46, height: 46, borderRadius: 999, background: '#141414', color: '#bcd8d5', display: 'grid', placeItems: 'center' }}>
              <Lock size={20} />
            </div>
            <h1 className="auth-title">Admin login</h1>
            <p className="auth-sub">Manage staff, duties and attendance.</p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!loginAdmin(u, p)) setGateErr('Wrong username or password.');
              }}
            >
              <div style={{ marginBottom: 14 }}>
                <label className="field-label" htmlFor="gate-u">Username</label>
                <div className="pill-input-wrap">
                  <input id="gate-u" value={u} onChange={(e) => setU(e.target.value)} placeholder="Enter username" />
                </div>
              </div>
              <div style={{ marginBottom: 20 }}>
                <label className="field-label" htmlFor="gate-p">Password</label>
                <div className="pill-input-wrap">
                  <input id="gate-p" type="password" value={p} onChange={(e) => setP(e.target.value)} placeholder="Enter password" />
                </div>
              </div>
              <button type="submit" className="btn-full-pill">Sign in</button>
              {gateErr && <div style={{ color: 'var(--bad)', fontSize: 13, fontWeight: 600, marginTop: 12, textAlign: 'center' }}>{gateErr}</div>}
              <div style={{ textAlign: 'center', marginTop: 14 }}>
                <button type="button" className="btn btn-surface btn-sm" onClick={() => { setU('admin'); setP('admin@123'); setGateErr(''); }}>
                  Auto-fill (admin / admin@123)
                </button>
              </div>
            </form>
          </div>
        </div>
      </>
    );
  }

  const pendingAtt = state.attendance.filter((a) => a.status === 'Submitted' || a.status === 'Review Required');
  const approvedAtt = state.attendance.filter((a) => a.status === 'Approved');
  const filteredAtt = state.attendance.filter((a) => {
    const okSt = statusFilter === 'all' || a.status === statusFilter;
    const q = searchQ.trim().toLowerCase();
    const okQ = !q || a.candidateName.toLowerCase().includes(q) || a.centreName.toLowerCase().includes(q) || a.candidateId.toLowerCase().includes(q);
    return okSt && okQ;
  });

  const handleDecision = (status: AttendanceStatus) => {
    if (!reviewRec) return;
    if ((status === 'Rejected' || status === 'Review Required') && !remarks.trim()) {
      notify('Remarks are required when rejecting or flagging.');
      return;
    }
    reviewAttendance(reviewRec.id, status, remarks.trim());
    reviewRef.current?.close();
    setReviewRec(null);
    setRemarks('');
    notify(`Marked as ${status}.`);
  };

  const handleExportCsv = () => {
    const rows = [
      ['ID', 'Candidate', 'Role', 'Centre', 'Event', 'Date', 'Time', 'Distance(m)', 'Status', 'Remarks'],
      ...state.attendance.map((a) => [
        a.id, a.candidateName, a.candidateRole, `"${a.centreName}"`, a.eventType, a.date, a.timestamp, String(a.distanceM), a.status, `"${a.remarks}"`,
      ]),
    ];
    const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'NT_Workforce_Attendance_Report.csv';
    a.click();
    URL.revokeObjectURL(url);
    notify('CSV report downloaded.');
  };

  return (
    <>
      <Navbar />
      <div className="admin-shell">
        <aside className="admin-sidebar" aria-label="Admin navigation">
          {SIDE_ITEMS.map(({ id, label, Icon }) => (
            <button key={id} type="button" className={`side-btn ${tab === id ? 'active' : ''}`} onClick={() => setTab(id)}>
              <Icon size={16} />
              <span>{label}</span>
              {id === 'approvals' && pendingAtt.length > 0 && (
                <span className="pill pill-warn" style={{ marginLeft: 'auto', padding: '2px 7px', fontSize: 11 }}>{pendingAtt.length}</span>
              )}
            </button>
          ))}
          <div style={{ marginTop: 'auto', paddingTop: 12, borderTop: '1px solid var(--border)' }}>
            <button type="button" className="side-btn" onClick={logoutAdmin} style={{ color: 'var(--bad)' }}>
              <LogOut size={16} />
              <span>Logout Admin</span>
            </button>
          </div>
        </aside>

        <main className="admin-content">
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 14, marginBottom: 22 }}>
            <div>
              <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em' }}>
                {SIDE_ITEMS.find((x) => x.id === tab)?.label}
              </h1>
              <p style={{ margin: '2px 0 0', fontSize: 13.5, color: 'var(--mu)' }}>
                {state.companyName} &bull; Central Operations
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="btn btn-surface btn-sm" onClick={handleExportCsv}><Download size={14} /> Export CSV</button>
              <button type="button" className="btn btn-dark btn-sm" onClick={() => window.print()}><Printer size={14} /> Print / PDF</button>
            </div>
          </div>

          {tab === 'overview' && (
            <div className="fade-up" style={{ display: 'grid', gap: 20 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))', gap: 14 }}>
                <div className="card" style={{ background: '#141414', color: '#ffffff', border: 'none' }}>
                  <div style={{ fontSize: 12, color: '#bcd8d5', fontWeight: 600 }}>Registered Workforce</div>
                  <div style={{ fontSize: 34, fontWeight: 700, margin: '4px 0' }}>{1044 + state.candidates.length}</div>
                  <div style={{ fontSize: 12, opacity: 0.75 }}>4 Active States</div>
                </div>
                <div className="card">
                  <div style={{ fontSize: 12, color: 'var(--mu)', fontWeight: 600 }}>Assigned Today</div>
                  <div style={{ fontSize: 34, fontWeight: 700, margin: '4px 0' }}>488</div>
                  <span className="pill pill-mint">4 Exam Centres</span>
                </div>
                <div className="card">
                  <div style={{ fontSize: 12, color: 'var(--mu)', fontWeight: 600 }}>Pending Review</div>
                  <div style={{ fontSize: 34, fontWeight: 700, color: 'var(--warn)', margin: '4px 0' }}>{pendingAtt.length}</div>
                  <button type="button" className="pill pill-warn" style={{ border: 'none', cursor: 'pointer' }} onClick={() => setTab('approvals')}>Open Queue</button>
                </div>
                <div className="card">
                  <div style={{ fontSize: 12, color: 'var(--mu)', fontWeight: 600 }}>Approved Today</div>
                  <div style={{ fontSize: 34, fontWeight: 700, color: 'var(--ok)', margin: '4px 0' }}>{380 + approvedAtt.length}</div>
                  <span className="pill pill-ok">GPS + Selfie Verified</span>
                </div>
              </div>

              <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Recent Submissions</h2>
                  <button type="button" className="btn btn-surface btn-sm" onClick={() => setTab('approvals')}>View All</button>
                </div>
                <div style={{ display: 'grid', gap: 10 }}>
                  {state.attendance.slice(0, 4).map((a) => (
                    <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, borderRadius: 16, background: 'var(--surface-pure)', border: '1px solid var(--border)', flexWrap: 'wrap' }}>
                      <img src={imgUrl(a.selfie)} alt={a.candidateName} onClick={() => { setPhotoRec(a); photoRef.current?.showModal(); }} style={{ width: 46, height: 46, borderRadius: 12, objectFit: 'cover', cursor: 'pointer' }} />
                      <div style={{ flex: 1, minWidth: 160 }}>
                        <strong>{a.candidateName}</strong> <span style={{ fontSize: 12, color: 'var(--mu)' }}>({a.candidateRole})</span>
                        <div style={{ fontSize: 12, color: 'var(--mu)' }}>{a.centreName} &bull; {a.distanceM}m</div>
                      </div>
                      <span className={`pill ${a.status === 'Approved' ? 'pill-ok' : a.status === 'Review Required' ? 'pill-warn' : a.status === 'Rejected' ? 'pill-bad' : 'pill-neutral'}`}>{a.status}</span>
                      <button type="button" className="btn btn-dark btn-sm" onClick={() => { setReviewRec(a); setRemarks(''); reviewRef.current?.showModal(); }}>Review</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'approvals' && (
            <div className="fade-up" style={{ display: 'grid', gap: 14 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <select className="input" style={{ width: 'auto' }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                  <option value="all">All Statuses</option>
                  <option value="Submitted">Submitted</option>
                  <option value="Review Required">Review Required</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                </select>
                <input className="input" style={{ width: 250 }} placeholder="Search name, ID, centre..." value={searchQ} onChange={(e) => setSearchQ(e.target.value)} />
              </div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead><tr><th>Candidate</th><th>Event</th><th>Selfie</th><th>GPS &amp; Distance</th><th>Status</th><th>Action</th></tr></thead>
                  <tbody>
                    {filteredAtt.map((a) => (
                      <tr key={a.id}>
                        <td><strong>{a.candidateName}</strong><br /><span className="font-mono" style={{ fontSize: 11.5, color: 'var(--mu)' }}>{a.candidateId}</span></td>
                        <td>{a.eventType}<br /><span style={{ fontSize: 12, color: 'var(--mu)' }}>{a.date} &bull; {a.timestamp}</span></td>
                        <td><img src={imgUrl(a.selfie)} alt={a.candidateName} onClick={() => { setPhotoRec(a); photoRef.current?.showModal(); }} style={{ width: 44, height: 44, borderRadius: 10, objectFit: 'cover', cursor: 'pointer' }} /></td>
                        <td><span className="font-mono" style={{ fontSize: 12 }}>{a.distanceM}m / {a.radiusM}m</span><br /><span style={{ fontSize: 11.5, color: 'var(--mu)' }}>&plusmn;{a.accuracy}m</span></td>
                        <td><span className={`pill ${a.status === 'Approved' ? 'pill-ok' : a.status === 'Review Required' ? 'pill-warn' : a.status === 'Rejected' ? 'pill-bad' : 'pill-neutral'}`}>{a.status}</span><br /><span style={{ fontSize: 11.5, color: 'var(--mu)' }}>{a.remarks}</span></td>
                        <td><button type="button" className="btn btn-surface btn-sm" onClick={() => { setReviewRec(a); setRemarks(''); reviewRef.current?.showModal(); }}>Review</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'candidates' && (
            <div className="fade-up" style={{ display: 'grid', gap: 14 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <button type="button" className="btn btn-dark btn-sm" onClick={() => { setNcErr(''); addCandRef.current?.showModal(); }}><Plus size={14} /> Add Candidate</button>
                <button type="button" className="btn btn-surface btn-sm" onClick={() => notify(`Imported ${bulkImportDemo()} candidates from Excel.`)}><Upload size={14} /> Bulk Excel Import (+3)</button>
              </div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead><tr><th>Candidate</th><th>ID</th><th>Mobile</th><th>Role</th><th>City</th><th>Status</th><th>Action</th></tr></thead>
                  <tbody>
                    {state.candidates.map((c) => (
                      <tr key={c.id}>
                        <td style={{ display: 'flex', alignItems: 'center', gap: 10 }}><img src={imgUrl(c.photo)} alt={c.name} style={{ width: 34, height: 34, borderRadius: 999, objectFit: 'cover' }} /><strong>{c.name}</strong></td>
                        <td className="font-mono">{c.id}</td>
                        <td className="font-mono">{c.mobile}</td>
                        <td>{c.role}</td>
                        <td>{c.city}, {c.state}</td>
                        <td><span className={`pill ${c.status === 'Active' ? 'pill-ok' : 'pill-bad'}`}>{c.status}</span></td>
                        <td><button type="button" className="btn btn-surface btn-sm" onClick={() => toggleCandidateStatus(c.id)}>{c.status === 'Active' ? 'Deactivate' : 'Activate'}</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'centres' && (
            <div className="fade-up" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 18 }}>
              <div className="card">
                <h2 style={{ margin: '0 0 12px', fontSize: 18, fontWeight: 700 }}>Add Examination Centre</h2>
                <form onSubmit={(e) => { e.preventDefault(); if (!ctName || !ctCity) return; addCentre({ name: ctName, address: ctAddr || ctCity, city: ctCity, state: ctState || 'India', lat: 28.61 + Math.random() * 0.04, lng: 77.2 + Math.random() * 0.04, radius: ctRadius }); setCtName(''); setCtAddr(''); setCtCity(''); setCtState(''); notify('Centre added.'); }}>
                  <div className="field"><label>Centre Name</label><input className="input" value={ctName} onChange={(e) => setCtName(e.target.value)} required /></div>
                  <div className="field"><label>Address</label><input className="input" value={ctAddr} onChange={(e) => setCtAddr(e.target.value)} /></div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <div className="field"><label>City</label><input className="input" value={ctCity} onChange={(e) => setCtCity(e.target.value)} required /></div>
                    <div className="field"><label>State</label><input className="input" value={ctState} onChange={(e) => setCtState(e.target.value)} /></div>
                  </div>
                  <div className="field"><label>Radius (metres)</label><input type="number" className="input" value={ctRadius} onChange={(e) => setCtRadius(Number(e.target.value))} /></div>
                  <button type="submit" className="btn btn-dark" style={{ width: '100%' }}>Save Centre</button>
                </form>
              </div>
              <div style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
                {state.centres.map((c) => (
                  <div key={c.id} className="card" style={{ padding: 16 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong>{c.name}</strong>
                      <span className="pill pill-mint">{c.radius}m</span>
                    </div>
                    <div style={{ fontSize: 12.5, color: 'var(--mu)', marginTop: 4 }}>{c.address}, {c.city}, {c.state}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'assign' && (
            <div className="fade-up" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 18 }}>
              <div className="card">
                <h2 style={{ margin: '0 0 12px', fontSize: 18, fontWeight: 700 }}>Allocate Shift Duty</h2>
                <form onSubmit={(e) => { e.preventDefault(); const cid = asgCand || state.candidates[0].id; const ctrId = asgCtr || state.centres[0].id; const cand = state.candidates.find((x) => x.id === cid); assignDuty({ candidateId: cid, centreId: ctrId, project: asgProj, date: asgDate, shift: asgShift, reportingTime: asgTime, role: cand?.role || 'Invigilator' }); notify(`Duty assigned to ${cand?.name}.`); }}>
                  <div className="field"><label>Candidate</label><select className="input" value={asgCand} onChange={(e) => setAsgCand(e.target.value)}>{state.candidates.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.id})</option>)}</select></div>
                  <div className="field"><label>Centre</label><select className="input" value={asgCtr} onChange={(e) => setAsgCtr(e.target.value)}>{state.centres.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
                  <div className="field"><label>Project</label><input className="input" value={asgProj} onChange={(e) => setAsgProj(e.target.value)} /></div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <div className="field"><label>Date</label><input type="date" className="input" value={asgDate} onChange={(e) => setAsgDate(e.target.value)} /></div>
                    <div className="field"><label>Reporting</label><input className="input" value={asgTime} onChange={(e) => setAsgTime(e.target.value)} /></div>
                  </div>
                  <div className="field"><label>Shift</label><input className="input" value={asgShift} onChange={(e) => setAsgShift(e.target.value)} /></div>
                  <button type="submit" className="btn btn-dark" style={{ width: '100%' }}>Assign Duty</button>
                </form>
              </div>
              <div className="card">
                <h2 style={{ margin: '0 0 12px', fontSize: 18, fontWeight: 700 }}>Active Allocations</h2>
                <div style={{ display: 'grid', gap: 8 }}>
                  {state.assignments.map((a) => {
                    const cand = state.candidates.find((x) => x.id === a.candidateId);
                    const ctr = state.centres.find((x) => x.id === a.centreId);
                    return (
                      <div key={a.id} style={{ padding: 12, borderRadius: 14, background: 'var(--surface-pure)', border: '1px solid var(--border)', fontSize: 13 }}>
                        <strong>{cand?.name}</strong> &rarr; {ctr?.name}
                        <div style={{ fontSize: 12, color: 'var(--mu)' }}>{a.project} &bull; {a.date} &bull; {a.reportingTime}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'reports' && (
            <div className="fade-up" style={{ display: 'grid', gap: 14 }}>
              <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: 19, fontWeight: 700 }}>Daily &amp; Centre-wise Exports</h2>
                  <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--mu)' }}>Download Excel-ready CSV or print PDF directly.</p>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" className="btn btn-surface btn-sm" onClick={handleExportCsv}><Download size={14} /> CSV / Excel</button>
                  <button type="button" className="btn btn-dark btn-sm" onClick={() => window.print()}><Printer size={14} /> Print PDF</button>
                </div>
              </div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead><tr><th>Centre</th><th>City</th><th>Radius</th><th>Assigned</th></tr></thead>
                  <tbody>{state.centres.map((c) => <tr key={c.id}><td><strong>{c.name}</strong></td><td>{c.city}, {c.state}</td><td className="font-mono">{c.radius}m</td><td><strong>{c.assignedToday}</strong></td></tr>)}</tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'performance' && (
            <div className="fade-up" style={{ display: 'grid', gap: 10 }}>
              {state.candidates.map((c) => {
                const pct = c.duties ? Math.round((c.completed / c.duties) * 100) : 100;
                return (
                  <div key={c.id} className="card" style={{ padding: 16, display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                    <img src={imgUrl(c.photo)} alt={c.name} style={{ width: 42, height: 42, borderRadius: 999, objectFit: 'cover' }} />
                    <div style={{ minWidth: 160 }}><strong>{c.name}</strong><div style={{ fontSize: 12, color: 'var(--mu)' }}>{c.role} &bull; {c.completed}/{c.duties}</div></div>
                    <div style={{ flex: 1, minWidth: 120, height: 8, borderRadius: 999, background: 'var(--surface-subtle)', overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: 'var(--ac)', borderRadius: 999 }} />
                    </div>
                    <strong style={{ fontSize: 18 }}>{pct}%</strong>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'notifications' && (
            <div className="fade-up" style={{ display: 'grid', gap: 16 }}>
              <div className="card">
                <h2 style={{ margin: '0 0 12px', fontSize: 18, fontWeight: 700 }}>WhatsApp Triggers</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 8 }}>
                  {[['duty_assignment', 'Duty Assignment'], ['before_duty', 'Before-Duty Reminder'], ['checkin_ack', 'Check-in Ack'], ['approval_decision', 'Approval Decision'], ['missing_checkin', 'Missing Check-in'], ['duty_completion', 'Duty Completion']].map(([k, l]) => (
                    <button key={k} type="button" className="btn btn-surface" style={{ justifyContent: 'space-between' }} onClick={() => toggleWhatsappRule(k)}>
                      <span>{l}</span>
                      <span className={`pill ${state.whatsappEnabled[k] ? 'pill-ok' : 'pill-neutral'}`}>{state.whatsappEnabled[k] ? 'ON' : 'OFF'}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead><tr><th>Time</th><th>Trigger</th><th>Recipient</th><th>Summary</th><th>Status</th></tr></thead>
                  <tbody>{state.notifications.map((n) => <tr key={n.id}><td className="font-mono">{n.ts}</td><td><strong>{n.trigger}</strong></td><td>{n.recipient}</td><td>{n.summary}</td><td><span className="pill pill-ok">{n.delivery}</span></td></tr>)}</tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'audit' && (
            <div className="fade-up table-wrap">
              <table className="data-table">
                <thead><tr><th>Timestamp</th><th>Actor</th><th>Action</th><th>Entity</th><th>Details</th></tr></thead>
                <tbody>{state.auditLogs.map((l) => <tr key={l.id}><td className="font-mono">{l.ts}</td><td><strong>{l.actor}</strong></td><td className="font-mono">{l.action}</td><td className="font-mono">{l.entity}</td><td>{l.detail}</td></tr>)}</tbody>
              </table>
            </div>
          )}

          {tab === 'settings' && (
            <div className="fade-up" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 18 }}>
              <div className="card">
                <h2 style={{ margin: '0 0 12px', fontSize: 18, fontWeight: 700 }}>Organisation Settings</h2>
                <form onSubmit={(e) => { e.preventDefault(); updateSettings(compName, defRad); notify('Settings saved.'); }}>
                  <div className="field"><label>Company Name</label><input className="input" value={compName} onChange={(e) => setCompName(e.target.value)} /></div>
                  <div className="field"><label>Default GPS Radius (m)</label><input type="number" className="input" value={defRad} onChange={(e) => setDefRad(Number(e.target.value))} /></div>
                  <button type="submit" className="btn btn-dark">Save Settings</button>
                </form>
              </div>
              <div className="card">
                <h2 style={{ margin: '0 0 12px', fontSize: 18, fontWeight: 700 }}>Color Theme</h2>
                <div style={{ display: 'grid', gap: 6, marginBottom: 16 }}>
                  {THEMES.map((t) => (
                    <button key={t.id} type="button" className={`theme-option ${state.theme === t.id ? 'active' : ''}`} style={{ border: '1px solid var(--border)' }} onClick={() => setTheme(t.id)}>
                      <span className="theme-dot" style={{ background: t.swatch }}><span className="theme-dot-inner" style={{ background: t.accent }} /></span>
                      <span style={{ flex: 1 }}><strong>{t.name}</strong><br /><span style={{ fontSize: 11, color: 'var(--mu)' }}>{t.desc}</span></span>
                      {state.theme === t.id && <Check size={15} style={{ color: 'var(--ac)' }} />}
                    </button>
                  ))}
                </div>
                <button type="button" className="btn btn-bad btn-sm" onClick={() => { resetAll(); notify('Demo data reset.'); }}>Reset Demo Data</button>
              </div>
            </div>
          )}
        </main>
      </div>

      <dialog ref={reviewRef} className="app-dialog" aria-labelledby="rev-h">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <h2 id="rev-h" style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Review Attendance</h2>
          <button type="button" className="icon-btn" onClick={() => reviewRef.current?.close()} aria-label="Close"><X size={15} /></button>
        </div>
        {reviewRec && (
          <div style={{ display: 'grid', gap: 12 }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <img src={imgUrl(reviewRec.selfie)} alt={reviewRec.candidateName} style={{ width: 68, height: 68, borderRadius: 14, objectFit: 'cover' }} />
              <div style={{ fontSize: 13.5 }}><strong>{reviewRec.candidateName}</strong> ({reviewRec.candidateId})<br />{reviewRec.eventType} &bull; {reviewRec.distanceM}m / {reviewRec.radiusM}m</div>
            </div>
            <div className="field" style={{ marginBottom: 4 }}>
              <label>Remarks (required for Reject/Flag)</label>
              <textarea className="input" rows={3} value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Verified selfie & gate..." />
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-bad btn-sm" onClick={() => handleDecision('Rejected')}>Reject</button>
              <button type="button" className="btn btn-warn btn-sm" onClick={() => handleDecision('Review Required')}>Flag</button>
              <button type="button" className="btn btn-ok btn-sm" onClick={() => handleDecision('Approved')}>Approve</button>
            </div>
          </div>
        )}
      </dialog>

      <dialog ref={photoRef} className="app-dialog" aria-labelledby="ph-h">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <h2 id="ph-h" style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>Selfie Evidence</h2>
          <button type="button" className="icon-btn" onClick={() => photoRef.current?.close()} aria-label="Close"><X size={15} /></button>
        </div>
        {photoRec && <img src={imgUrl(photoRec.selfie)} alt={photoRec.candidateName} style={{ width: '100%', maxHeight: 320, objectFit: 'cover', borderRadius: 16 }} />}
      </dialog>

      <dialog ref={addCandRef} className="app-dialog" aria-labelledby="ac-h">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <h2 id="ac-h" style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Create Candidate</h2>
          <button type="button" className="icon-btn" onClick={() => addCandRef.current?.close()} aria-label="Close"><X size={15} /></button>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); setNcErr(''); if (ncMob.replace(/\D/g, '').length !== 10) { setNcErr('Enter valid 10-digit mobile.'); return; } const res = addCandidate({ name: ncName, mobile: ncMob, email: '', role: ncRole, city: ncCity, state: ncState }); if (!res.ok) { setNcErr(res.error || 'Error'); return; } setNcName(''); setNcMob(''); addCandRef.current?.close(); notify(`Created ${res.candidate?.name}`); }}>
          <div className="field"><label>Full Name</label><input className="input" required value={ncName} onChange={(e) => setNcName(e.target.value)} /></div>
          <div className="field"><label>Unique Mobile</label><input className="input" required maxLength={10} value={ncMob} onChange={(e) => setNcMob(e.target.value)} /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="field"><label>Role</label><select className="input" value={ncRole} onChange={(e) => setNcRole(e.target.value as Candidate['role'])}><option>Invigilator</option><option>IT Support Staff</option><option>Server Manager</option><option>CCTV Executive</option></select></div>
            <div className="field"><label>City</label><input className="input" value={ncCity} onChange={(e) => setNcCity(e.target.value)} /></div>
          </div>
          {ncErr && <div style={{ color: 'var(--bad)', fontSize: 13, marginBottom: 10 }}>{ncErr}</div>}
          <button type="submit" className="btn btn-dark" style={{ width: '100%' }}>Create Account</button>
        </form>
      </dialog>

      {toast && <div className="toast-banner" role="status">{toast}</div>}
    </>
  );
}
