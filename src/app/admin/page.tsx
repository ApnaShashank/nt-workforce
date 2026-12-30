'use client';

import { useRef, useState } from 'react';
import {
  Plus,
  Upload,
  Download,
  Printer,
  Check,
  X,
  Lock,
  LogOut,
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

type AdminTab = 'approvals' | 'candidates' | 'centres' | 'reports' | 'settings';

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

  const [tab, setTab] = useState<AdminTab>('approvals');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQ, setSearchQ] = useState('');
  const [toast, setToast] = useState('');

  // Login gate
  const [u, setU] = useState('');
  const [p, setP] = useState('');
  const [gateErr, setGateErr] = useState('');

  // Modals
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
  const [ncErr, setNcErr] = useState('');

  // Centre & Duty state
  const [ctName, setCtName] = useState('');
  const [ctCity, setCtCity] = useState('');
  const [ctRadius, setCtRadius] = useState(150);
  const [asgCand, setAsgCand] = useState('');
  const [asgCtr, setAsgCtr] = useState('');
  const [asgProj, setAsgProj] = useState('SSC CGL Tier-II 2026');
  const [asgDate, setAsgDate] = useState(new Date().toISOString().slice(0, 10));
  const [asgTime, setAsgTime] = useState('07:15 AM');

  // Settings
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
        <main className="wrap" style={{ paddingBlock: 64, display: 'flex', justifyContent: 'center' }}>
          <div className="card rise-in" style={{ maxWidth: 420, width: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <span style={{ width: 42, height: 42, borderRadius: 12, background: 'var(--primary-soft)', color: 'var(--primary)', display: 'grid', placeItems: 'center' }}>
                <Lock size={20} />
              </span>
              <div>
                <h1 style={{ margin: 0, fontSize: 21 }}>Admin Panel Login</h1>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-3)' }}>Username: <code>admin</code> &bull; Password: <code>admin@123</code></p>
              </div>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); if (!loginAdmin(u, p)) setGateErr('Invalid username or password.'); }}>
              <div className="field"><label htmlFor="adm-u">Username</label><input id="adm-u" className="input" value={u} onChange={(e) => setU(e.target.value)} placeholder="admin" /></div>
              <div className="field"><label htmlFor="adm-p">Password</label><input id="adm-p" type="password" className="input" value={p} onChange={(e) => setP(e.target.value)} placeholder="admin@123" /></div>
              {gateErr && <div style={{ color: 'var(--bad)', fontSize: 13, fontWeight: 600, marginBottom: 10 }}>{gateErr}</div>}
              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginBottom: 8 }}>Sign In</button>
              <button type="button" className="btn btn-outline btn-sm" style={{ width: '100%' }} onClick={() => loginAdmin('admin', 'admin@123')}>
                1-Click Fill &amp; Open Admin
              </button>
            </form>
          </div>
        </main>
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
      ...state.attendance.map((a) => [a.id, a.candidateName, a.candidateRole, `"${a.centreName}"`, a.eventType, a.date, a.timestamp, String(a.distanceM), a.status, `"${a.remarks}"`]),
    ];
    const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'NT_Workforce_Report.csv';
    a.click();
    URL.revokeObjectURL(url);
    notify('Excel CSV downloaded.');
  };

  return (
    <>
      <Navbar />
      <main className="wrap" style={{ paddingBlock: 28 }}>
        {/* Header */}
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 14, marginBottom: 22 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800 }}>Central Admin Panel</h1>
            <p style={{ margin: '2px 0 0', fontSize: 13.5, color: 'var(--ink-3)' }}>{state.companyName} &bull; Live Operations</p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleExportCsv}><Download size={14} /> Export CSV</button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => window.print()}><Printer size={14} /> Print PDF</button>
            <button type="button" className="btn btn-bad btn-sm" onClick={logoutAdmin}><LogOut size={14} /> Logout</button>
          </div>
        </div>

        {/* KPI Strip */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14, marginBottom: 24 }}>
          <div className="card" style={{ padding: 16 }}><div style={{ fontSize: 12, color: 'var(--ink-3)', fontWeight: 600 }}>Registered Staff</div><div style={{ fontSize: 28, fontWeight: 800 }}>{1044 + state.candidates.length}</div></div>
          <div className="card" style={{ padding: 16 }}><div style={{ fontSize: 12, color: 'var(--ink-3)', fontWeight: 600 }}>Assigned Today</div><div style={{ fontSize: 28, fontWeight: 800 }}>488</div></div>
          <div className="card" style={{ padding: 16 }}><div style={{ fontSize: 12, color: 'var(--ink-3)', fontWeight: 600 }}>Pending Review</div><div style={{ fontSize: 28, fontWeight: 800, color: 'var(--warn)' }}>{pendingAtt.length}</div></div>
          <div className="card" style={{ padding: 16 }}><div style={{ fontSize: 12, color: 'var(--ink-3)', fontWeight: 600 }}>Approved Today</div><div style={{ fontSize: 28, fontWeight: 800, color: 'var(--ok)' }}>{380 + approvedAtt.length}</div></div>
        </div>

        {/* Clean 5-Tab Bar */}
        <div className="admin-tabs" role="tablist">
          {([
            ['approvals', `Approvals (${pendingAtt.length})`],
            ['candidates', `Candidates (${state.candidates.length})`],
            ['centres', 'Centres & Duties'],
            ['reports', 'Reports & WhatsApp'],
            ['settings', 'Settings & Theme'],
          ] as const).map(([id, lbl]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} className={`admin-tab ${tab === id ? 'active' : ''}`} onClick={() => setTab(id)}>
              {lbl}
            </button>
          ))}
        </div>

        {/* TAB 1: APPROVALS */}
        {tab === 'approvals' && (
          <div className="rise-in" style={{ display: 'grid', gap: 14 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <select className="input" style={{ width: 'auto' }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="all">All Statuses</option>
                <option value="Submitted">Submitted</option>
                <option value="Review Required">Review Required</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
              <input className="input" style={{ width: 260 }} placeholder="Search name, ID, centre..." value={searchQ} onChange={(e) => setSearchQ(e.target.value)} />
            </div>
            <div className="table-wrap">
              <table className="tbl">
                <thead><tr><th>Candidate</th><th>Event</th><th>Selfie</th><th>GPS Distance</th><th>Status</th><th>Action</th></tr></thead>
                <tbody>
                  {filteredAtt.map((a) => (
                    <tr key={a.id}>
                      <td><strong>{a.candidateName}</strong><br /><span className="mono" style={{ fontSize: 11.5, color: 'var(--ink-3)' }}>{a.candidateId} &bull; {a.candidateRole}</span></td>
                      <td>{a.eventType}<br /><span style={{ fontSize: 12, color: 'var(--ink-3)' }}>{a.date} &bull; {a.timestamp}</span></td>
                      <td><img src={imgUrl(a.selfie)} alt={a.candidateName} onClick={() => { setPhotoRec(a); photoRef.current?.showModal(); }} style={{ width: 46, height: 46, borderRadius: 10, objectFit: 'cover', cursor: 'pointer', border: '1px solid var(--border)' }} /></td>
                      <td><span className="mono" style={{ fontSize: 12 }}>{a.distanceM}m / {a.radiusM}m</span><br /><span style={{ fontSize: 11.5, color: 'var(--ink-3)' }}>{a.centreName.split(',')[0]}</span></td>
                      <td><span className={`pill ${a.status === 'Approved' ? 'pill-ok' : a.status === 'Review Required' ? 'pill-warn' : a.status === 'Rejected' ? 'pill-bad' : 'pill-primary'}`}>{a.status}</span><br /><span style={{ fontSize: 11.5, color: 'var(--ink-3)' }}>{a.remarks}</span></td>
                      <td><button type="button" className="btn btn-primary btn-sm" onClick={() => { setReviewRec(a); setRemarks(''); reviewRef.current?.showModal(); }}>Review</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: CANDIDATES */}
        {tab === 'candidates' && (
          <div className="rise-in" style={{ display: 'grid', gap: 14 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => { setNcErr(''); addCandRef.current?.showModal(); }}><Plus size={14} /> Add Candidate</button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => notify(`Imported ${bulkImportDemo()} candidates from Excel.`)}><Upload size={14} /> Bulk Excel Import (+3)</button>
            </div>
            <div className="table-wrap">
              <table className="tbl">
                <thead><tr><th>Candidate</th><th>ID</th><th>Mobile</th><th>Role</th><th>City</th><th>Performance</th><th>Status</th><th>Action</th></tr></thead>
                <tbody>
                  {state.candidates.map((c) => (
                    <tr key={c.id}>
                      <td style={{ display: 'flex', alignItems: 'center', gap: 10 }}><img src={imgUrl(c.photo)} alt={c.name} style={{ width: 34, height: 34, borderRadius: 999, objectFit: 'cover' }} /><strong>{c.name}</strong></td>
                      <td className="mono">{c.id}</td>
                      <td className="mono">{c.mobile}</td>
                      <td>{c.role}</td>
                      <td>{c.city}, {c.state}</td>
                      <td>{c.duties ? Math.round((c.completed / c.duties) * 100) : 100}% ({c.completed}/{c.duties})</td>
                      <td><span className={`pill ${c.status === 'Active' ? 'pill-ok' : 'pill-bad'}`}>{c.status}</span></td>
                      <td><button type="button" className="btn btn-outline btn-sm" onClick={() => toggleCandidateStatus(c.id)}>{c.status === 'Active' ? 'Deactivate' : 'Activate'}</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: CENTRES & DUTIES */}
        {tab === 'centres' && (
          <div className="rise-in split-2">
            <div className="card">
              <h2 style={{ margin: '0 0 12px', fontSize: 18 }}>Assign Shift Duty</h2>
              <form onSubmit={(e) => { e.preventDefault(); const cid = asgCand || state.candidates[0].id; const ctrId = asgCtr || state.centres[0].id; const cand = state.candidates.find((x) => x.id === cid); assignDuty({ candidateId: cid, centreId: ctrId, project: asgProj, date: asgDate, shift: 'Morning Shift', reportingTime: asgTime, role: cand?.role || 'Invigilator' }); notify(`Assigned ${cand?.name} & logged WhatsApp alert.`); }}>
                <div className="field"><label>Candidate</label><select className="input" value={asgCand} onChange={(e) => setAsgCand(e.target.value)}>{state.candidates.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.id})</option>)}</select></div>
                <div className="field"><label>Centre</label><select className="input" value={asgCtr} onChange={(e) => setAsgCtr(e.target.value)}>{state.centres.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
                <div className="field"><label>Project</label><input className="input" value={asgProj} onChange={(e) => setAsgProj(e.target.value)} /></div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <div className="field"><label>Date</label><input type="date" className="input" value={asgDate} onChange={(e) => setAsgDate(e.target.value)} /></div>
                  <div className="field"><label>Reporting</label><input className="input" value={asgTime} onChange={(e) => setAsgTime(e.target.value)} /></div>
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Assign Duty &amp; Notify</button>
              </form>
            </div>

            <div className="card">
              <h2 style={{ margin: '0 0 12px', fontSize: 18 }}>Examination Centres</h2>
              <form style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 8, marginBottom: 14 }} onSubmit={(e) => { e.preventDefault(); if (!ctName || !ctCity) return; addCentre({ name: ctName, address: ctCity, city: ctCity, state: 'India', lat: 28.61 + Math.random() * 0.04, lng: 77.2 + Math.random() * 0.04, radius: ctRadius }); setCtName(''); setCtCity(''); notify('Centre added.'); }}>
                <input className="input" placeholder="New centre name" value={ctName} onChange={(e) => setCtName(e.target.value)} required />
                <input className="input" placeholder="City" value={ctCity} onChange={(e) => setCtCity(e.target.value)} required />
                <button type="submit" className="btn btn-primary btn-sm">Add</button>
              </form>
              <div style={{ display: 'grid', gap: 8 }}>
                {state.centres.map((c) => (
                  <div key={c.id} style={{ padding: 12, borderRadius: 10, background: 'var(--surface-2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div><strong style={{ fontSize: 14 }}>{c.name}</strong><div style={{ fontSize: 12, color: 'var(--ink-3)' }}>{c.city}, {c.state}</div></div>
                    <span className="pill pill-primary">{c.radius}m</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: REPORTS & WHATSAPP */}
        {tab === 'reports' && (
          <div className="rise-in" style={{ display: 'grid', gap: 18 }}>
            <div className="card">
              <h2 style={{ margin: '0 0 12px', fontSize: 18 }}>WhatsApp Business Notification Triggers</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 8 }}>
                {[['duty_assignment', 'Duty Assignment'], ['before_duty', 'Before-Duty Reminder'], ['checkin_ack', 'Check-in Ack'], ['approval_decision', 'Approval Decision'], ['missing_checkin', 'Missing Check-in'], ['duty_completion', 'Duty Completion']].map(([k, l]) => (
                  <button key={k} type="button" className="btn btn-outline" style={{ justifyContent: 'space-between' }} onClick={() => toggleWhatsappRule(k)}>
                    <span>{l}</span>
                    <span className={`pill ${state.whatsappEnabled[k] ? 'pill-ok' : 'pill-neutral'}`}>{state.whatsappEnabled[k] ? 'ON' : 'OFF'}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="table-wrap">
              <table className="tbl">
                <thead><tr><th>Time</th><th>Trigger</th><th>Recipient</th><th>Message</th><th>Delivery</th></tr></thead>
                <tbody>{state.notifications.map((n) => <tr key={n.id}><td className="mono">{n.ts}</td><td><strong>{n.trigger}</strong></td><td>{n.recipient}</td><td>{n.summary}</td><td><span className="pill pill-ok">{n.delivery}</span></td></tr>)}</tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: SETTINGS & THEME */}
        {tab === 'settings' && (
          <div className="rise-in split-2">
            <div className="card">
              <h2 style={{ margin: '0 0 12px', fontSize: 18 }}>Organisation Rules</h2>
              <form onSubmit={(e) => { e.preventDefault(); updateSettings(compName, defRad); notify('Settings saved.'); }}>
                <div className="field"><label>Company Name</label><input className="input" value={compName} onChange={(e) => setCompName(e.target.value)} /></div>
                <div className="field"><label>Default GPS Radius (m)</label><input type="number" className="input" value={defRad} onChange={(e) => setDefRad(Number(e.target.value))} /></div>
                <button type="submit" className="btn btn-primary">Save Settings</button>
              </form>
            </div>
            <div className="card">
              <h2 style={{ margin: '0 0 12px', fontSize: 18 }}>Color Theme</h2>
              <div style={{ display: 'grid', gap: 6, marginBottom: 16 }}>
                {THEMES.map((t) => (
                  <button key={t.id} type="button" className={`theme-opt ${state.theme === t.id ? 'active' : ''}`} style={{ border: '1px solid var(--border)' }} onClick={() => setTheme(t.id)}>
                    <span className="theme-swatch" style={{ background: t.swatch }}><span style={{ width: 10, height: 10, borderRadius: 999, background: t.accent }} /></span>
                    <span style={{ flex: 1 }}><strong>{t.name}</strong><br /><span style={{ fontSize: 11, color: 'var(--ink-3)' }}>{t.desc}</span></span>
                    {state.theme === t.id && <Check size={15} style={{ color: 'var(--primary)' }} />}
                  </button>
                ))}
              </div>
              <button type="button" className="btn btn-bad btn-sm" onClick={() => { resetAll(); notify('Demo data reset.'); }}>Reset All Demo Data</button>
            </div>
          </div>
        )}
      </main>

      {/* Modals */}
      <dialog ref={reviewRef} className="app-dialog" aria-labelledby="r-h">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <h2 id="r-h" style={{ margin: 0, fontSize: 18 }}>Review Attendance</h2>
          <button type="button" className="icon-btn" onClick={() => reviewRef.current?.close()} aria-label="Close"><X size={15} /></button>
        </div>
        {reviewRec && (
          <div style={{ display: 'grid', gap: 12 }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <img src={imgUrl(reviewRec.selfie)} alt={reviewRec.candidateName} style={{ width: 68, height: 68, borderRadius: 12, objectFit: 'cover' }} />
              <div style={{ fontSize: 13.5 }}><strong>{reviewRec.candidateName}</strong> ({reviewRec.candidateId})<br />{reviewRec.eventType} &bull; {reviewRec.distanceM}m / {reviewRec.radiusM}m</div>
            </div>
            <div className="field" style={{ marginBottom: 4 }}><label>Remarks (required for Reject/Flag)</label><textarea className="input" rows={3} value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Verified selfie & gate..." /></div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-bad btn-sm" onClick={() => handleDecision('Rejected')}>Reject</button>
              <button type="button" className="btn btn-warn btn-sm" onClick={() => handleDecision('Review Required')}>Flag</button>
              <button type="button" className="btn btn-ok btn-sm" onClick={() => handleDecision('Approved')}>Approve</button>
            </div>
          </div>
        )}
      </dialog>

      <dialog ref={photoRef} className="app-dialog" aria-labelledby="p-h">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <h2 id="p-h" style={{ margin: 0, fontSize: 17 }}>Selfie Evidence</h2>
          <button type="button" className="icon-btn" onClick={() => photoRef.current?.close()} aria-label="Close"><X size={15} /></button>
        </div>
        {photoRec && <img src={imgUrl(photoRec.selfie)} alt={photoRec.candidateName} style={{ width: '100%', maxHeight: 320, objectFit: 'cover', borderRadius: 12 }} />}
      </dialog>

      <dialog ref={addCandRef} className="app-dialog" aria-labelledby="c-h">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <h2 id="c-h" style={{ margin: 0, fontSize: 18 }}>Add Candidate</h2>
          <button type="button" className="icon-btn" onClick={() => addCandRef.current?.close()} aria-label="Close"><X size={15} /></button>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); setNcErr(''); if (ncMob.replace(/\D/g, '').length !== 10) { setNcErr('Enter valid 10-digit mobile.'); return; } const res = addCandidate({ name: ncName, mobile: ncMob, email: '', role: ncRole, city: ncCity, state: 'India' }); if (!res.ok) { setNcErr(res.error || 'Error'); return; } setNcName(''); setNcMob(''); addCandRef.current?.close(); notify(`Created ${res.candidate?.name}`); }}>
          <div className="field"><label>Full Name</label><input className="input" required value={ncName} onChange={(e) => setNcName(e.target.value)} /></div>
          <div className="field"><label>Unique Mobile</label><input className="input" required maxLength={10} value={ncMob} onChange={(e) => setNcMob(e.target.value)} /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="field"><label>Role</label><select className="input" value={ncRole} onChange={(e) => setNcRole(e.target.value as Candidate['role'])}><option>Invigilator</option><option>IT Support Staff</option><option>Server Manager</option><option>CCTV Executive</option></select></div>
            <div className="field"><label>City</label><input className="input" value={ncCity} onChange={(e) => setNcCity(e.target.value)} /></div>
          </div>
          {ncErr && <div style={{ color: 'var(--bad)', fontSize: 13, marginBottom: 10 }}>{ncErr}</div>}
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Create Account</button>
        </form>
      </dialog>

      {toast && <div className="toast" role="status">{toast}</div>}
    </>
  );
}
