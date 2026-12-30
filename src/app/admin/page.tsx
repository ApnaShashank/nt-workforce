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

  // Inline Login Gate if not signed in
  const [u, setU] = useState('');
  const [p, setP] = useState('');
  const [gateErr, setGateErr] = useState('');

  // Review Dialog
  const reviewRef = useRef<HTMLDialogElement>(null);
  const [reviewRec, setReviewRec] = useState<AttendanceRecord | null>(null);
  const [remarks, setRemarks] = useState('');

  // Photo Dialog
  const photoRef = useRef<HTMLDialogElement>(null);
  const [photoRec, setPhotoRec] = useState<AttendanceRecord | null>(null);

  // Add Candidate Dialog
  const addCandRef = useRef<HTMLDialogElement>(null);
  const [ncName, setNcName] = useState('');
  const [ncMob, setNcMob] = useState('');
  const [ncRole, setNcRole] = useState<Candidate['role']>('Invigilator');
  const [ncCity, setNcCity] = useState('Delhi');
  const [ncState, setNcState] = useState('Delhi');
  const [ncErr, setNcErr] = useState('');

  // Add Centre form
  const [ctName, setCtName] = useState('');
  const [ctAddr, setCtAddr] = useState('');
  const [ctCity, setCtCity] = useState('');
  const [ctState, setCtState] = useState('');
  const [ctRadius, setCtRadius] = useState(150);

  // Duty Assign form
  const [asgCand, setAsgCand] = useState('');
  const [asgCtr, setAsgCtr] = useState('');
  const [asgProj, setAsgProj] = useState('SSC CGL Tier-II 2026');
  const [asgDate, setAsgDate] = useState(new Date().toISOString().slice(0, 10));
  const [asgTime, setAsgTime] = useState('07:15 AM');
  const [asgShift, setAsgShift] = useState('Morning Shift (08:00 – 13:00)');

  // Settings local
  const [compName, setCompName] = useState(state.companyName);
  const [defRad, setDefRad] = useState(state.defaultRadius);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  if (!hydrated) return null;

  // Protected Admin Gate
  if (!state.isAdminLoggedIn) {
    return (
      <>
        <Navbar />
        <div className="container" style={{ paddingBlock: 72, display: 'flex', justifyContent: 'center' }}>
          <div className="card fade-up" style={{ maxWidth: 440, width: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <span style={{ width: 44, height: 44, borderRadius: 14, background: 'var(--brand)', color: '#fff', display: 'grid', placeItems: 'center' }}>
                <Lock size={20} />
              </span>
              <div>
                <h1 className="font-display" style={{ margin: 0, fontSize: 22 }}>Admin Access Required</h1>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-3)' }}>Enter admin credentials to open Central Panel</p>
              </div>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!loginAdmin(u, p)) setGateErr('Use username "admin" and password "admin@123".');
              }}
            >
              <div className="field">
                <label htmlFor="gate-u">Username</label>
                <input id="gate-u" className="input" value={u} onChange={(e) => setU(e.target.value)} placeholder="admin" />
              </div>
              <div className="field">
                <label htmlFor="gate-p">Password</label>
                <input id="gate-p" type="password" className="input" value={p} onChange={(e) => setP(e.target.value)} placeholder="admin@123" />
              </div>
              {gateErr && <div style={{ color: 'var(--bad)', fontSize: 13, fontWeight: 600, marginBottom: 10 }}>{gateErr}</div>}
              <button type="submit" className="btn btn-dark" style={{ width: '100%', marginBottom: 10 }}>Sign In as Admin</button>
              <button type="button" className="btn btn-surface btn-sm" style={{ width: '100%' }} onClick={() => { setU('admin'); setP('admin@123'); setGateErr(''); }}>
                Auto-fill (admin / admin@123)
              </button>
            </form>
            <div style={{ marginTop: 14, textAlign: 'center', fontSize: 13 }}>
              <Link href="/login" style={{ color: 'var(--accent)', fontWeight: 700 }}>Go to full Dual Login Page</Link>
            </div>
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
    notify(`Marked as ${status}. Audit log updated.`);
  };

  const handleExportCsv = () => {
    const rows = [
      ['ID', 'Candidate', 'Role', 'Centre', 'Event', 'Date', 'Time', 'Distance(m)', 'Status', 'Remarks'],
      ...state.attendance.map((a) => [
        a.id,
        a.candidateName,
        a.candidateRole,
        `"${a.centreName}"`,
        a.eventType,
        a.date,
        a.timestamp,
        String(a.distanceM),
        a.status,
        `"${a.remarks}"`,
      ]),
    ];
    const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'NT_Workforce_Attendance_Report.csv';
    a.click();
    URL.revokeObjectURL(url);
    notify('Excel-compatible CSV report exported.');
  };

  return (
    <>
      <Navbar />
      <div className="admin-shell">
        {/* Sidebar */}
        <aside className="admin-sidebar" aria-label="Admin navigation">
          {SIDE_ITEMS.map(({ id, label, Icon }) => (
            <button key={id} type="button" className={`side-btn ${tab === id ? 'active' : ''}`} onClick={() => setTab(id)}>
              <Icon size={17} />
              <span>{label}</span>
              {id === 'approvals' && pendingAtt.length > 0 && (
                <span className="pill pill-warn" style={{ marginLeft: 'auto', padding: '2px 8px', fontSize: 11 }}>
                  {pendingAtt.length}
                </span>
              )}
            </button>
          ))}
          <div style={{ marginTop: 'auto', paddingTop: 12, borderTop: '1px solid var(--border)' }}>
            <button type="button" className="side-btn" onClick={logoutAdmin} style={{ color: 'var(--bad)' }}>
              <LogOut size={17} />
              <span>Logout Admin</span>
            </button>
          </div>
        </aside>

        {/* Main Panel Content */}
        <main className="admin-content">
          {/* Header Row */}
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 14, marginBottom: 24 }}>
            <div>
              <h1 className="font-display" style={{ margin: 0, fontSize: 28, letterSpacing: '-0.02em' }}>
                {SIDE_ITEMS.find((x) => x.id === tab)?.label}
              </h1>
              <p style={{ margin: '2px 0 0', fontSize: 13.5, color: 'var(--ink-3)' }}>
                {state.companyName} &bull; Central Operations Console
              </p>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-surface btn-sm" onClick={handleExportCsv}>
                <Download size={14} /> Export CSV
              </button>
              <button type="button" className="btn btn-dark btn-sm" onClick={() => window.print()}>
                <Printer size={14} /> Print / PDF
              </button>
            </div>
          </div>

          {/* ---------- 1. OVERVIEW ---------- */}
          {tab === 'overview' && (
            <div className="fade-up" style={{ display: 'grid', gap: 22 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 14 }}>
                <div className="card-olive" style={{ padding: 20 }}>
                  <div style={{ fontSize: 12, opacity: 0.85, fontWeight: 700 }}>Registered Workforce</div>
                  <div className="font-display" style={{ fontSize: 34, fontWeight: 800, margin: '6px 0' }}>{1044 + state.candidates.length}</div>
                  <div style={{ fontSize: 12, opacity: 0.85 }}>Active across 4 states</div>
                </div>
                <div className="card" style={{ padding: 20 }}>
                  <div style={{ fontSize: 12, color: 'var(--ink-3)', fontWeight: 700 }}>Assigned Today</div>
                  <div className="font-display" style={{ fontSize: 34, fontWeight: 800, margin: '6px 0' }}>488</div>
                  <span className="pill pill-accent">4 Centres</span>
                </div>
                <div className="card" style={{ padding: 20 }}>
                  <div style={{ fontSize: 12, color: 'var(--ink-3)', fontWeight: 700 }}>Pending Review</div>
                  <div className="font-display" style={{ fontSize: 34, fontWeight: 800, color: 'var(--warn)', margin: '6px 0' }}>{pendingAtt.length}</div>
                  <button type="button" className="pill pill-warn" style={{ border: 'none', cursor: 'pointer' }} onClick={() => setTab('approvals')}>Open Queue</button>
                </div>
                <div className="card" style={{ padding: 20 }}>
                  <div style={{ fontSize: 12, color: 'var(--ink-3)', fontWeight: 700 }}>Approved Today</div>
                  <div className="font-display" style={{ fontSize: 34, fontWeight: 800, color: 'var(--ok)', margin: '6px 0' }}>{380 + approvedAtt.length}</div>
                  <span className="pill pill-ok">Verified GPS + Selfie</span>
                </div>
              </div>

              <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <h2 className="font-display" style={{ margin: 0, fontSize: 19 }}>Latest Check-in Queue</h2>
                  <button type="button" className="btn btn-surface btn-sm" onClick={() => setTab('approvals')}>View All</button>
                </div>
                <div style={{ display: 'grid', gap: 10 }}>
                  {state.attendance.slice(0, 4).map((a) => (
                    <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: 12, borderRadius: 16, background: 'var(--surface-alt)', flexWrap: 'wrap' }}>
                      <img src={imgUrl(a.selfie)} alt={a.candidateName} onClick={() => { setPhotoRec(a); photoRef.current?.showModal(); }} style={{ width: 48, height: 48, borderRadius: 12, objectFit: 'cover', cursor: 'pointer' }} />
                      <div style={{ flex: 1, minWidth: 160 }}>
                        <strong>{a.candidateName}</strong> <span style={{ fontSize: 12, color: 'var(--ink-3)' }}>({a.candidateRole})</span>
                        <div style={{ fontSize: 12, color: 'var(--ink-2)' }}>{a.centreName} &bull; {a.distanceM}m</div>
                      </div>
                      <span className={`pill ${a.status === 'Approved' ? 'pill-ok' : a.status === 'Review Required' ? 'pill-warn' : a.status === 'Rejected' ? 'pill-bad' : 'pill-accent'}`}>{a.status}</span>
                      <button type="button" className="btn btn-dark btn-sm" onClick={() => { setReviewRec(a); setRemarks(''); reviewRef.current?.showModal(); }}>Review</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ---------- 2. ATTENDANCE APPROVAL ---------- */}
          {tab === 'approvals' && (
            <div className="fade-up" style={{ display: 'grid', gap: 16 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <select className="input" style={{ width: 'auto' }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter status">
                  <option value="all">All Statuses</option>
                  <option value="Submitted">Submitted</option>
                  <option value="Review Required">Review Required</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                </select>
                <input className="input" style={{ width: 260 }} placeholder="Search name, ID, centre..." value={searchQ} onChange={(e) => setSearchQ(e.target.value)} />
              </div>

              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Candidate</th>
                      <th>Event</th>
                      <th>Selfie</th>
                      <th>GPS &amp; Distance</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAtt.map((a) => (
                      <tr key={a.id}>
                        <td><strong>{a.candidateName}</strong><br /><span className="font-mono" style={{ fontSize: 11.5, color: 'var(--ink-3)' }}>{a.candidateId} &bull; {a.candidateRole}</span></td>
                        <td>{a.eventType}<br /><span style={{ fontSize: 12, color: 'var(--ink-3)' }}>{a.date} &bull; {a.timestamp}</span></td>
                        <td><img src={imgUrl(a.selfie)} alt={a.candidateName} onClick={() => { setPhotoRec(a); photoRef.current?.showModal(); }} style={{ width: 46, height: 46, borderRadius: 12, objectFit: 'cover', cursor: 'pointer', border: '1px solid var(--border)' }} /></td>
                        <td><span className="font-mono" style={{ fontSize: 12 }}>{a.distanceM}m / {a.radiusM}m</span><br /><span style={{ fontSize: 11.5, color: 'var(--ink-3)' }}>±{a.accuracy}m &bull; {a.centreName.split(',')[0]}</span></td>
                        <td><span className={`pill ${a.status === 'Approved' ? 'pill-ok' : a.status === 'Review Required' ? 'pill-warn' : a.status === 'Rejected' ? 'pill-bad' : 'pill-accent'}`}>{a.status}</span><br /><span style={{ fontSize: 11.5, color: 'var(--ink-3)' }}>{a.remarks}</span></td>
                        <td><button type="button" className="btn btn-surface btn-sm" onClick={() => { setReviewRec(a); setRemarks(''); reviewRef.current?.showModal(); }}>Review</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ---------- 3. CANDIDATES ---------- */}
          {tab === 'candidates' && (
            <div className="fade-up" style={{ display: 'grid', gap: 16 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <button type="button" className="btn btn-accent btn-sm" onClick={() => { setNcErr(''); addCandRef.current?.showModal(); }}>
                  <Plus size={15} /> Add New Candidate
                </button>
                <button type="button" className="btn btn-surface btn-sm" onClick={() => notify(`Imported ${bulkImportDemo()} candidates from Excel.`)}>
                  <Upload size={15} /> Simulate Excel Bulk Import (+3)
                </button>
              </div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Candidate</th>
                      <th>Emp ID</th>
                      <th>Mobile</th>
                      <th>Role</th>
                      <th>Location</th>
                      <th>Status</th>
                      <th>Toggle</th>
                    </tr>
                  </thead>
                  <tbody>
                    {state.candidates.map((c) => (
                      <tr key={c.id}>
                        <td style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <img src={imgUrl(c.photo)} alt={c.name} style={{ width: 36, height: 36, borderRadius: 999, objectFit: 'cover' }} />
                          <strong>{c.name}</strong>
                        </td>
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

          {/* ---------- 4. CENTRES ---------- */}
          {tab === 'centres' && (
            <div className="fade-up" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
              <div className="card">
                <h2 className="font-display" style={{ margin: '0 0 14px', fontSize: 19 }}>Add Examination Centre</h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!ctName || !ctCity) return;
                    addCentre({ name: ctName, address: ctAddr || ctCity, city: ctCity, state: ctState || 'India', lat: 28.6139 + Math.random() * 0.05, lng: 77.209 + Math.random() * 0.05, radius: ctRadius });
                    setCtName(''); setCtAddr(''); setCtCity(''); setCtState('');
                    notify('Examination centre added.');
                  }}
                >
                  <div className="field"><label>Centre Name</label><input className="input" value={ctName} onChange={(e) => setCtName(e.target.value)} required placeholder="e.g., Kendriya Vidyalaya No. 2" /></div>
                  <div className="field"><label>Street Address</label><input className="input" value={ctAddr} onChange={(e) => setCtAddr(e.target.value)} placeholder="Sector / Road" /></div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <div className="field"><label>City</label><input className="input" value={ctCity} onChange={(e) => setCtCity(e.target.value)} required placeholder="Noida" /></div>
                    <div className="field"><label>State</label><input className="input" value={ctState} onChange={(e) => setCtState(e.target.value)} placeholder="UP" /></div>
                  </div>
                  <div className="field"><label>Allowed GPS Radius (metres)</label><input type="number" className="input" value={ctRadius} onChange={(e) => setCtRadius(Number(e.target.value))} min={50} max={500} /></div>
                  <button type="submit" className="btn btn-accent" style={{ width: '100%' }}>Save Centre</button>
                </form>
              </div>
              <div style={{ display: 'grid', gap: 12, alignContent: 'start' }}>
                {state.centres.map((c) => (
                  <div key={c.id} className="card" style={{ padding: 18 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                      <strong style={{ fontSize: 15 }}>{c.name}</strong>
                      <span className="pill pill-accent">{c.radius}m radius</span>
                    </div>
                    <div style={{ fontSize: 12.5, color: 'var(--ink-2)' }}>{c.address}, {c.city}, {c.state}</div>
                    <div className="font-mono" style={{ fontSize: 11.5, color: 'var(--ink-3)', marginTop: 6 }}>{c.lat.toFixed(4)}, {c.lng.toFixed(4)}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ---------- 5. DUTY ASSIGNMENT ---------- */}
          {tab === 'assign' && (
            <div className="fade-up" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
              <div className="card">
                <h2 className="font-display" style={{ margin: '0 0 14px', fontSize: 19 }}>Allocate Shift Duty</h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const cid = asgCand || state.candidates[0].id;
                    const ctrId = asgCtr || state.centres[0].id;
                    const cand = state.candidates.find((x) => x.id === cid);
                    assignDuty({ candidateId: cid, centreId: ctrId, project: asgProj, date: asgDate, shift: asgShift, reportingTime: asgTime, role: cand?.role || 'Invigilator' });
                    notify(`Duty assigned to ${cand?.name} & WhatsApp alert logged.`);
                  }}
                >
                  <div className="field">
                    <label>Candidate</label>
                    <select className="input" value={asgCand} onChange={(e) => setAsgCand(e.target.value)}>
                      {state.candidates.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.id}) — {c.role}</option>)}
                    </select>
                  </div>
                  <div className="field">
                    <label>Examination Centre</label>
                    <select className="input" value={asgCtr} onChange={(e) => setAsgCtr(e.target.value)}>
                      {state.centres.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.city})</option>)}
                    </select>
                  </div>
                  <div className="field"><label>Project / Exam Name</label><input className="input" value={asgProj} onChange={(e) => setAsgProj(e.target.value)} /></div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <div className="field"><label>Date</label><input type="date" className="input" value={asgDate} onChange={(e) => setAsgDate(e.target.value)} /></div>
                    <div className="field"><label>Reporting Time</label><input className="input" value={asgTime} onChange={(e) => setAsgTime(e.target.value)} /></div>
                  </div>
                  <div className="field"><label>Shift</label><input className="input" value={asgShift} onChange={(e) => setAsgShift(e.target.value)} /></div>
                  <button type="submit" className="btn btn-dark" style={{ width: '100%' }}>Assign Duty &amp; Notify</button>
                </form>
              </div>
              <div className="card">
                <h2 className="font-display" style={{ margin: '0 0 12px', fontSize: 19 }}>Current Allocations</h2>
                <div style={{ display: 'grid', gap: 10 }}>
                  {state.assignments.map((a) => {
                    const cand = state.candidates.find((x) => x.id === a.candidateId);
                    const ctr = state.centres.find((x) => x.id === a.centreId);
                    return (
                      <div key={a.id} style={{ padding: 12, borderRadius: 14, background: 'var(--surface-alt)', fontSize: 13 }}>
                        <strong>{cand?.name || a.candidateId}</strong> &rarr; {ctr?.name || a.centreId}
                        <div style={{ fontSize: 12, color: 'var(--ink-3)', marginTop: 2 }}>{a.project} &bull; {a.date} &bull; {a.reportingTime}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ---------- 6. REPORTS ---------- */}
          {tab === 'reports' && (
            <div className="fade-up" style={{ display: 'grid', gap: 18 }}>
              <div className="card-blush" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
                <div>
                  <h2 className="font-display" style={{ margin: '0 0 4px', fontSize: 22 }}>Ready-to-Share Attendance Exports</h2>
                  <p style={{ margin: 0, opacity: 0.9, fontSize: 14 }}>Download Excel-compatible CSV or print formatted PDF reports directly.</p>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button type="button" className="btn" style={{ background: '#fff', color: '#111318' }} onClick={handleExportCsv}><Download size={15} /> CSV / Excel</button>
                  <button type="button" className="btn" style={{ background: '#111318', color: '#fff' }} onClick={() => window.print()}><Printer size={15} /> PDF Print</button>
                </div>
              </div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr><th>Centre</th><th>City</th><th>Radius</th><th>Assigned Today</th></tr>
                  </thead>
                  <tbody>
                    {state.centres.map((c) => (
                      <tr key={c.id}><td><strong>{c.name}</strong></td><td>{c.city}, {c.state}</td><td className="font-mono">{c.radius}m</td><td><strong>{c.assignedToday}</strong></td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ---------- 7. PERFORMANCE ---------- */}
          {tab === 'performance' && (
            <div className="fade-up" style={{ display: 'grid', gap: 12 }}>
              {state.candidates.map((c) => {
                const pct = c.duties ? Math.round((c.completed / c.duties) * 100) : 100;
                return (
                  <div key={c.id} className="card" style={{ padding: 18, display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                    <img src={imgUrl(c.photo)} alt={c.name} style={{ width: 46, height: 46, borderRadius: 999, objectFit: 'cover' }} />
                    <div style={{ minWidth: 160 }}>
                      <strong>{c.name}</strong>
                      <div style={{ fontSize: 12, color: 'var(--ink-3)' }}>{c.role} &bull; {c.completed}/{c.duties} duties</div>
                    </div>
                    <div style={{ flex: 1, minWidth: 140, height: 10, borderRadius: 999, background: 'var(--surface-alt)', overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: pct >= 90 ? 'var(--ok)' : 'var(--warn)', borderRadius: 999 }} />
                    </div>
                    <strong className="font-display" style={{ fontSize: 20, minWidth: 52, textAlign: 'right' }}>{pct}%</strong>
                  </div>
                );
              })}
            </div>
          )}

          {/* ---------- 8. WHATSAPP NOTIFICATIONS ---------- */}
          {tab === 'notifications' && (
            <div className="fade-up" style={{ display: 'grid', gap: 20 }}>
              <div className="card">
                <h2 className="font-display" style={{ margin: '0 0 12px', fontSize: 19 }}>6 WhatsApp Business Triggers</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 10 }}>
                  {[
                    ['duty_assignment', 'Duty Assignment'],
                    ['before_duty', 'Before-Duty Reminder'],
                    ['checkin_ack', 'Check-in Received'],
                    ['approval_decision', 'Approval / Rejection'],
                    ['missing_checkin', 'Missing Check-in Alert'],
                    ['duty_completion', 'Duty Completion Receipt'],
                  ].map(([key, lbl]) => (
                    <button
                      key={key}
                      type="button"
                      className="btn btn-surface"
                      style={{ justifyContent: 'space-between' }}
                      onClick={() => toggleWhatsappRule(key)}
                    >
                      <span>{lbl}</span>
                      <span className={`pill ${state.whatsappEnabled[key] ? 'pill-ok' : 'pill-neutral'}`}>
                        {state.whatsappEnabled[key] ? 'ON' : 'OFF'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead><tr><th>Time</th><th>Trigger</th><th>Recipient</th><th>Message</th><th>Status</th></tr></thead>
                  <tbody>
                    {state.notifications.map((n) => (
                      <tr key={n.id}>
                        <td className="font-mono">{n.ts}</td>
                        <td><strong>{n.trigger}</strong></td>
                        <td>{n.recipient}</td>
                        <td>{n.summary}</td>
                        <td><span className="pill pill-ok">{n.delivery}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ---------- 9. AUDIT LOGS ---------- */}
          {tab === 'audit' && (
            <div className="fade-up table-wrap">
              <table className="data-table">
                <thead><tr><th>Timestamp</th><th>Actor</th><th>Action</th><th>Entity</th><th>Details</th></tr></thead>
                <tbody>
                  {state.auditLogs.map((l) => (
                    <tr key={l.id}>
                      <td className="font-mono" style={{ whiteSpace: 'nowrap' }}>{l.ts}</td>
                      <td><strong>{l.actor}</strong></td>
                      <td className="font-mono" style={{ fontSize: 12 }}>{l.action}</td>
                      <td className="font-mono">{l.entity}</td>
                      <td>{l.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* ---------- 10. SETTINGS & THEME SWITCHER ---------- */}
          {tab === 'settings' && (
            <div className="fade-up" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
              <div className="card">
                <h2 className="font-display" style={{ margin: '0 0 14px', fontSize: 19 }}>Branding &amp; Rules</h2>
                <form onSubmit={(e) => { e.preventDefault(); updateSettings(compName, defRad); notify('Settings saved locally.'); }}>
                  <div className="field"><label>Company Name</label><input className="input" value={compName} onChange={(e) => setCompName(e.target.value)} /></div>
                  <div className="field"><label>Default GPS Radius (metres)</label><input type="number" className="input" value={defRad} onChange={(e) => setDefRad(Number(e.target.value))} /></div>
                  <button type="submit" className="btn btn-dark">Save Settings</button>
                </form>
              </div>
              <div className="card">
                <h2 className="font-display" style={{ margin: '0 0 14px', fontSize: 19 }}>Color Theme</h2>
                <div style={{ display: 'grid', gap: 8, marginBottom: 18 }}>
                  {THEMES.map((t) => (
                    <button key={t.id} type="button" className={`theme-option ${state.theme === t.id ? 'active' : ''}`} onClick={() => setTheme(t.id)} style={{ border: '1px solid var(--border)' }}>
                      <span className="theme-dot" style={{ background: t.swatch }}><span className="theme-dot-inner" style={{ background: t.accent }} /></span>
                      <span style={{ flex: 1 }}><strong>{t.name}</strong><br /><span style={{ fontSize: 11.5, color: 'var(--ink-3)' }}>{t.desc}</span></span>
                      {state.theme === t.id && <Check size={16} style={{ color: 'var(--accent)' }} />}
                    </button>
                  ))}
                </div>
                <button type="button" className="btn btn-bad btn-sm" onClick={() => { resetAll(); notify('All demo data reset to defaults.'); }}>
                  Reset All Demo Data
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Review Modal */}
      <dialog ref={reviewRef} className="app-dialog" aria-labelledby="admin-rev-title">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <h2 id="admin-rev-title" className="font-display" style={{ margin: 0, fontSize: 19 }}>Review Attendance</h2>
          <button type="button" className="icon-circle" onClick={() => reviewRef.current?.close()} aria-label="Close"><X size={16} /></button>
        </div>
        {reviewRec && (
          <div style={{ display: 'grid', gap: 12 }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <img src={imgUrl(reviewRec.selfie)} alt={reviewRec.candidateName} style={{ width: 72, height: 72, borderRadius: 14, objectFit: 'cover' }} />
              <div style={{ fontSize: 13.5 }}>
                <strong>{reviewRec.candidateName}</strong> ({reviewRec.candidateId})<br />
                {reviewRec.eventType} &bull; {reviewRec.distanceM}m vs {reviewRec.radiusM}m radius<br />
                <span style={{ color: 'var(--ink-3)' }}>{reviewRec.centreName}</span>
              </div>
            </div>
            <div className="field" style={{ marginBottom: 4 }}>
              <label htmlFor="admin-rev-rem">Admin Remarks (required for Reject/Flag)</label>
              <textarea id="admin-rev-rem" className="input" rows={3} value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Verified live selfie & centre gate location..." />
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-bad btn-sm" onClick={() => handleDecision('Rejected')}>Reject</button>
              <button type="button" className="btn btn-warn btn-sm" onClick={() => handleDecision('Review Required')}>Flag</button>
              <button type="button" className="btn btn-ok btn-sm" onClick={() => handleDecision('Approved')}>Approve</button>
            </div>
          </div>
        )}
      </dialog>

      {/* Photo Lightbox */}
      <dialog ref={photoRef} className="app-dialog" aria-labelledby="admin-photo-title">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <h2 id="admin-photo-title" className="font-display" style={{ margin: 0, fontSize: 18 }}>Selfie Evidence</h2>
          <button type="button" className="icon-circle" onClick={() => photoRef.current?.close()} aria-label="Close"><X size={16} /></button>
        </div>
        {photoRec && (
          <>
            <img src={imgUrl(photoRec.selfie)} alt={photoRec.candidateName} style={{ width: '100%', maxHeight: 340, objectFit: 'cover', borderRadius: 16, marginBottom: 10 }} />
            <div className="font-mono" style={{ fontSize: 12, color: 'var(--ink-2)' }}>
              {photoRec.candidateName} &bull; {photoRec.timestamp} &bull; {photoRec.distanceM}m (±{photoRec.accuracy}m)
            </div>
          </>
        )}
      </dialog>

      {/* Add Candidate Modal */}
      <dialog ref={addCandRef} className="app-dialog" aria-labelledby="add-c-title">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h2 id="add-c-title" className="font-display" style={{ margin: 0, fontSize: 19 }}>Create Candidate Account</h2>
          <button type="button" className="icon-circle" onClick={() => addCandRef.current?.close()} aria-label="Close"><X size={16} /></button>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setNcErr('');
            if (ncMob.replace(/\D/g, '').length !== 10) {
              setNcErr('Enter a valid 10-digit mobile number.');
              return;
            }
            const res = addCandidate({ name: ncName, mobile: ncMob, email: '', role: ncRole, city: ncCity, state: ncState });
            if (!res.ok) {
              setNcErr(res.error || 'Error creating candidate.');
              return;
            }
            setNcName(''); setNcMob('');
            addCandRef.current?.close();
            notify(`Created ${res.candidate?.name} (${res.candidate?.id}).`);
          }}
        >
          <div className="field"><label>Full Name</label><input className="input" required value={ncName} onChange={(e) => setNcName(e.target.value)} placeholder="e.g., Amit Verma" /></div>
          <div className="field"><label>Unique Mobile Number</label><input className="input" required maxLength={10} value={ncMob} onChange={(e) => setNcMob(e.target.value)} placeholder="98XXXXXXXX" /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="field">
              <label>Role</label>
              <select className="input" value={ncRole} onChange={(e) => setNcRole(e.target.value as Candidate['role'])}>
                <option>Invigilator</option>
                <option>IT Support Staff</option>
                <option>Server Manager</option>
                <option>CCTV Executive</option>
              </select>
            </div>
            <div className="field"><label>City</label><input className="input" value={ncCity} onChange={(e) => setNcCity(e.target.value)} /></div>
          </div>
          {ncErr && <div style={{ color: 'var(--bad)', fontSize: 13, fontWeight: 600, marginBottom: 10 }}>{ncErr}</div>}
          <button type="submit" className="btn btn-accent" style={{ width: '100%' }}>Create Account</button>
        </form>
      </dialog>

      {toast && <div className="toast-banner" role="status">{toast}</div>}
    </>
  );
}
