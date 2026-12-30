'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

export type ThemeId = 'studio' | 'navy' | 'coral' | 'midnight';

export interface Candidate {
  id: string;
  name: string;
  mobile: string;
  email: string;
  role: 'Invigilator' | 'IT Support Staff' | 'Server Manager' | 'CCTV Executive';
  city: string;
  state: string;
  duties: number;
  completed: number;
  late: number;
  rejected: number;
  status: 'Active' | 'Inactive';
  photo: string;
  joined: string;
}

export interface Centre {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  lat: number;
  lng: number;
  radius: number;
  status: 'Active' | 'Maintenance';
  assignedToday: number;
}

export interface DutyAssignment {
  id: string;
  candidateId: string;
  project: string;
  centreId: string;
  date: string;
  shift: string;
  reportingTime: string;
  role: string;
  status: 'Assigned' | 'Check-in Done' | 'Completed';
}

export type AttendanceStatus =
  | 'Submitted'
  | 'Approved'
  | 'Rejected'
  | 'Review Required';

export interface AttendanceRecord {
  id: string;
  assignmentId: string;
  candidateId: string;
  candidateName: string;
  candidateRole: string;
  centreId: string;
  centreName: string;
  eventType: 'Check-in' | 'Check-out';
  date: string;
  timestamp: string;
  lat: number;
  lng: number;
  accuracy: number;
  distanceM: number;
  radiusM: number;
  selfie: string;
  status: AttendanceStatus;
  remarks: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

export interface NotificationLog {
  id: string;
  ts: string;
  trigger: string;
  recipient: string;
  summary: string;
  delivery: 'Delivered' | 'Queued' | 'Logged';
}

export interface AuditLog {
  id: string;
  ts: string;
  actor: string;
  action: string;
  entity: string;
  detail: string;
}

export interface AppState {
  theme: ThemeId;
  isAdminLoggedIn: boolean;
  loggedCandidateId: string | null;
  candidates: Candidate[];
  centres: Centre[];
  assignments: DutyAssignment[];
  attendance: AttendanceRecord[];
  notifications: NotificationLog[];
  auditLogs: AuditLog[];
  whatsappEnabled: Record<string, boolean>;
  companyName: string;
  defaultRadius: number;
}

export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';
export const imgUrl = (path: string) => {
  if (!path) return '';
  if (path.startsWith('data:') || path.startsWith('http')) return path;
  return `${BASE_PATH}${path.startsWith('/') ? '' : '/'}${path}`;
};

export const THEMES: { id: ThemeId; name: string; desc: string; swatch: string; accent: string }[] = [
  { id: 'studio', name: 'Studio Olive', desc: 'Crisp cream + olive & coral', swatch: '#f6f5f1', accent: '#5d7a22' },
  { id: 'navy', name: 'TalentBridge', desc: 'Official navy & teal', swatch: '#f4f7fa', accent: '#0f6e6e' },
  { id: 'coral', name: 'Warm Coral', desc: 'Playful sand + coral', swatch: '#fff8f4', accent: '#e04f33' },
  { id: 'midnight', name: 'Midnight Dark', desc: 'Obsidian + emerald & sky', swatch: '#0b0f17', accent: '#22c55e' },
];

const TODAY = new Date().toISOString().slice(0, 10);
const YESTERDAY = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
const TWO_DAYS_AGO = new Date(Date.now() - 172800000).toISOString().slice(0, 10);

export const INITIAL_STATE: AppState = {
  theme: 'studio',
  isAdminLoggedIn: false,
  loggedCandidateId: null,
  companyName: 'NT TalentBridge Enterprises',
  defaultRadius: 150,
  whatsappEnabled: {
    duty_assignment: true,
    before_duty: true,
    checkin_ack: true,
    approval_decision: true,
    missing_checkin: true,
    duty_completion: true,
  },
  centres: [
    {
      id: 'CTR-01',
      name: 'DAV Public School, Sector 14',
      address: 'Old Delhi Road, Sector 14, Near HUDA Market',
      city: 'Gurugram',
      state: 'Haryana',
      lat: 28.4744,
      lng: 77.0439,
      radius: 150,
      status: 'Active',
      assignedToday: 148,
    },
    {
      id: 'CTR-02',
      name: 'St. Xavier College Exam Block B',
      address: 'Bhagwan Das Road, C-Scheme',
      city: 'Jaipur',
      state: 'Rajasthan',
      lat: 26.9124,
      lng: 75.7873,
      radius: 150,
      status: 'Active',
      assignedToday: 132,
    },
    {
      id: 'CTR-03',
      name: 'Modern Institute of Tech, Wing A',
      address: 'Vibhuti Khand, Gomti Nagar',
      city: 'Lucknow',
      state: 'Uttar Pradesh',
      lat: 26.8467,
      lng: 80.9462,
      radius: 200,
      status: 'Active',
      assignedToday: 96,
    },
    {
      id: 'CTR-04',
      name: 'Deccan Engineering Campus Hall 3',
      address: 'Karve Nagar, Near Cummins College',
      city: 'Pune',
      state: 'Maharashtra',
      lat: 18.4882,
      lng: 73.8166,
      radius: 150,
      status: 'Active',
      assignedToday: 112,
    },
  ],
  candidates: [
    {
      id: 'NT-1042',
      name: 'Rahul Sharma',
      mobile: '9811240512',
      email: 'rahul.sharma@ntstaff.in',
      role: 'Invigilator',
      city: 'Gurugram',
      state: 'Haryana',
      duties: 18,
      completed: 17,
      late: 1,
      rejected: 0,
      status: 'Active',
      photo: '/images/rahul-selfie.jpg',
      joined: '2026-08-12',
    },
    {
      id: 'NT-1089',
      name: 'Priya Nair',
      mobile: '9820411930',
      email: 'priya.nair@ntstaff.in',
      role: 'IT Support Staff',
      city: 'Jaipur',
      state: 'Rajasthan',
      duties: 14,
      completed: 14,
      late: 0,
      rejected: 0,
      status: 'Active',
      photo: '/images/priya-selfie.jpg',
      joined: '2026-09-02',
    },
    {
      id: 'NT-1104',
      name: 'Vikram Rathore',
      mobile: '9711839201',
      email: 'vikram.r@ntstaff.in',
      role: 'Server Manager',
      city: 'Lucknow',
      state: 'Uttar Pradesh',
      duties: 12,
      completed: 10,
      late: 1,
      rejected: 1,
      status: 'Active',
      photo: '/images/vikram-selfie.jpg',
      joined: '2026-09-19',
    },
    {
      id: 'NT-1127',
      name: 'Neha Kulkarni',
      mobile: '9910542811',
      email: 'neha.k@ntstaff.in',
      role: 'CCTV Executive',
      city: 'Pune',
      state: 'Maharashtra',
      duties: 20,
      completed: 20,
      late: 0,
      rejected: 0,
      status: 'Active',
      photo: '/images/neha-selfie.jpg',
      joined: '2026-07-24',
    },
  ],
  assignments: [
    {
      id: 'ASG-201',
      candidateId: 'NT-1042',
      project: 'SSC CGL Tier-II 2026',
      centreId: 'CTR-01',
      date: TODAY,
      shift: 'Morning Shift (08:00 – 13:00)',
      reportingTime: '07:15 AM',
      role: 'Invigilator',
      status: 'Assigned',
    },
    {
      id: 'ASG-202',
      candidateId: 'NT-1089',
      project: 'SSC CGL Tier-II 2026',
      centreId: 'CTR-02',
      date: TODAY,
      shift: 'Morning Shift (08:00 – 13:00)',
      reportingTime: '07:10 AM',
      role: 'IT Support Staff',
      status: 'Check-in Done',
    },
    {
      id: 'ASG-203',
      candidateId: 'NT-1104',
      project: 'RRB NTPC Phase-3',
      centreId: 'CTR-03',
      date: TODAY,
      shift: 'Morning Shift (08:00 – 13:00)',
      reportingTime: '07:00 AM',
      role: 'Server Manager',
      status: 'Check-in Done',
    },
    {
      id: 'ASG-204',
      candidateId: 'NT-1127',
      project: 'IBPS PO Mains 2026',
      centreId: 'CTR-04',
      date: TODAY,
      shift: 'Afternoon Shift (14:00 – 18:30)',
      reportingTime: '01:00 PM',
      role: 'CCTV Executive',
      status: 'Check-in Done',
    },
  ],
  attendance: [
    {
      id: 'ATT-901',
      assignmentId: 'ASG-202',
      candidateId: 'NT-1089',
      candidateName: 'Priya Nair',
      candidateRole: 'IT Support Staff',
      centreId: 'CTR-02',
      centreName: 'St. Xavier College Exam Block B',
      eventType: 'Check-in',
      date: TODAY,
      timestamp: '07:08 AM',
      lat: 26.9126,
      lng: 75.7875,
      accuracy: 14,
      distanceM: 29,
      radiusM: 150,
      selfie: '/images/priya-selfie.jpg',
      status: 'Approved',
      remarks: 'Verified inside computer lab corridor within 150m.',
      reviewedBy: 'Central Admin',
      reviewedAt: '07:19 AM',
    },
    {
      id: 'ATT-902',
      assignmentId: 'ASG-203',
      candidateId: 'NT-1104',
      candidateName: 'Vikram Rathore',
      candidateRole: 'Server Manager',
      centreId: 'CTR-03',
      centreName: 'Modern Institute of Tech, Wing A',
      eventType: 'Check-in',
      date: TODAY,
      timestamp: '07:24 AM',
      lat: 26.8498,
      lng: 80.9482,
      accuracy: 48,
      distanceM: 396,
      radiusM: 200,
      selfie: '/images/vikram-selfie.jpg',
      status: 'Review Required',
      remarks: 'GPS drifted outside 200m radius inside server basement — manual check needed.',
    },
    {
      id: 'ATT-903',
      assignmentId: 'ASG-204',
      candidateId: 'NT-1127',
      candidateName: 'Neha Kulkarni',
      candidateRole: 'CCTV Executive',
      centreId: 'CTR-04',
      centreName: 'Deccan Engineering Campus Hall 3',
      eventType: 'Check-in',
      date: TODAY,
      timestamp: '07:02 AM',
      lat: 18.4885,
      lng: 73.8168,
      accuracy: 11,
      distanceM: 38,
      radiusM: 150,
      selfie: '/images/neha-selfie.jpg',
      status: 'Submitted',
      remarks: 'Awaiting central admin approval.',
    },
    {
      id: 'ATT-884',
      assignmentId: 'ASG-198',
      candidateId: 'NT-1042',
      candidateName: 'Rahul Sharma',
      candidateRole: 'Invigilator',
      centreId: 'CTR-01',
      centreName: 'DAV Public School, Sector 14',
      eventType: 'Check-out',
      date: YESTERDAY,
      timestamp: '01:18 PM',
      lat: 28.4746,
      lng: 77.0441,
      accuracy: 16,
      distanceM: 31,
      radiusM: 150,
      selfie: '/images/rahul-selfie.jpg',
      status: 'Approved',
      remarks: 'Duty completed smoothly. Paper bundles sealed.',
      reviewedBy: 'Central Admin',
      reviewedAt: '01:42 PM',
    },
    {
      id: 'ATT-879',
      assignmentId: 'ASG-198',
      candidateId: 'NT-1042',
      candidateName: 'Rahul Sharma',
      candidateRole: 'Invigilator',
      centreId: 'CTR-01',
      centreName: 'DAV Public School, Sector 14',
      eventType: 'Check-in',
      date: YESTERDAY,
      timestamp: '07:14 AM',
      lat: 28.4745,
      lng: 77.0440,
      accuracy: 12,
      distanceM: 19,
      radiusM: 150,
      selfie: '/images/rahul-selfie.jpg',
      status: 'Approved',
      remarks: 'On time at main gate.',
      reviewedBy: 'Central Admin',
      reviewedAt: '07:22 AM',
    },
    {
      id: 'ATT-860',
      assignmentId: 'ASG-185',
      candidateId: 'NT-1042',
      candidateName: 'Rahul Sharma',
      candidateRole: 'Invigilator',
      centreId: 'CTR-01',
      centreName: 'DAV Public School, Sector 14',
      eventType: 'Check-in',
      date: TWO_DAYS_AGO,
      timestamp: '07:36 AM',
      lat: 28.4747,
      lng: 77.0442,
      accuracy: 21,
      distanceM: 44,
      radiusM: 150,
      selfie: '/images/rahul-selfie.jpg',
      status: 'Approved',
      remarks: 'Late by 6 min (traffic noted); approved by admin.',
      reviewedBy: 'Central Admin',
      reviewedAt: '07:50 AM',
    },
  ],
  notifications: [
    {
      id: 'N-101',
      ts: '07:24 AM',
      trigger: 'Review Alert',
      recipient: 'Central Admin + Vikram (9711839201)',
      summary: 'GPS distance 396m exceeded 200m radius at Modern Institute Wing A.',
      delivery: 'Logged',
    },
    {
      id: 'N-102',
      ts: '07:19 AM',
      trigger: 'Approval Decision',
      recipient: 'Priya Nair (9820411930)',
      summary: 'Your check-in at St. Xavier College was Approved by Central Admin.',
      delivery: 'Delivered',
    },
    {
      id: 'N-103',
      ts: '06:30 AM',
      trigger: 'Before Duty Reminder',
      recipient: 'All Assigned Staff (488)',
      summary: 'Morning shift reporting reminder with Google Maps link & ID checklist.',
      delivery: 'Delivered',
    },
    {
      id: 'N-104',
      ts: 'Yesterday',
      trigger: 'Duty Assignment',
      recipient: 'Rahul Sharma (9811240512)',
      summary: 'Assigned SSC CGL Tier-II at DAV Public School, Sector 14 (07:15 AM).',
      delivery: 'Delivered',
    },
  ],
  auditLogs: [
    {
      id: 'AUD-501',
      ts: 'Today 07:24 AM',
      actor: 'System Rule Engine',
      action: 'AUTO_FLAG_RADIUS',
      entity: 'ATT-902',
      detail: 'Flagged Vikram Rathore check-in (396m vs 200m allowed radius).',
    },
    {
      id: 'AUD-502',
      ts: 'Today 07:19 AM',
      actor: 'admin',
      action: 'APPROVE_CHECKIN',
      entity: 'ATT-901',
      detail: 'Approved Priya Nair check-in with selfie & GPS verified at 29m.',
    },
    {
      id: 'AUD-503',
      ts: 'Yesterday 05:40 PM',
      actor: 'admin',
      action: 'BULK_ASSIGN_DUTY',
      entity: 'SSC CGL Tier-II',
      detail: 'Assigned 148 candidates to DAV Public School, Sector 14.',
    },
  ],
};

const STORAGE_KEY = 'nt_workforce_next_v2';

interface StoreCtx {
  state: AppState;
  hydrated: boolean;
  setTheme: (theme: ThemeId) => void;
  loginAdmin: (username: string, password: string) => boolean;
  logoutAdmin: () => void;
  loginCandidate: (mobile: string) => Candidate | null;
  logoutCandidate: () => void;
  submitAttendance: (payload: {
    candidateId: string;
    eventType: 'Check-in' | 'Check-out';
    lat: number;
    lng: number;
    accuracy: number;
    distanceM: number;
    selfie: string;
  }) => AttendanceRecord | null;
  reviewAttendance: (id: string, status: AttendanceStatus, remarks: string) => void;
  addCandidate: (c: Omit<Candidate, 'id' | 'duties' | 'completed' | 'late' | 'rejected' | 'status' | 'joined' | 'photo'> & { photo?: string }) => { ok: boolean; error?: string; candidate?: Candidate };
  toggleCandidateStatus: (id: string) => void;
  bulkImportDemo: () => number;
  addCentre: (c: Omit<Centre, 'id' | 'assignedToday' | 'status'>) => void;
  assignDuty: (d: { candidateId: string; centreId: string; project: string; date: string; shift: string; reportingTime: string; role: string }) => void;
  toggleWhatsappRule: (key: string) => void;
  updateSettings: (companyName: string, defaultRadius: number) => void;
  resetAll: () => void;
}

const AppContext = createContext<StoreCtx | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(INITIAL_STATE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setState({ ...INITIAL_STATE, ...parsed });
      }
    } catch {
      // Fallback to initial state
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.setAttribute('data-theme', state.theme);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota overflow from huge camera photos
    }
  }, [state, hydrated]);

  const setTheme = useCallback((theme: ThemeId) => {
    setState((s) => ({ ...s, theme }));
  }, []);

  const loginAdmin = useCallback((username: string, password: string) => {
    if (username.trim().toLowerCase() === 'admin' && password === 'admin@123') {
      const ts = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
      setState((s) => ({
        ...s,
        isAdminLoggedIn: true,
        auditLogs: [
          { id: `AUD-${Date.now()}`, ts: `Today ${ts}`, actor: 'admin', action: 'ADMIN_LOGIN', entity: 'Central Panel', detail: 'Signed in to Central Admin Dashboard.' },
          ...s.auditLogs,
        ],
      }));
      return true;
    }
    return false;
  }, []);

  const logoutAdmin = useCallback(() => {
    setState((s) => ({ ...s, isAdminLoggedIn: false }));
  }, []);

  const loginCandidate = useCallback((mobile: string) => {
    const clean = mobile.replace(/\D/g, '').slice(-10);
    const found = state.candidates.find((c) => c.mobile === clean && c.status === 'Active');
    if (found) {
      setState((s) => ({ ...s, loggedCandidateId: found.id }));
      return found;
    }
    return null;
  }, [state.candidates]);

  const logoutCandidate = useCallback(() => {
    setState((s) => ({ ...s, loggedCandidateId: null }));
  }, []);

  const submitAttendance = useCallback(
    (payload: {
      candidateId: string;
      eventType: 'Check-in' | 'Check-out';
      lat: number;
      lng: number;
      accuracy: number;
      distanceM: number;
      selfie: string;
    }) => {
      const cand = state.candidates.find((c) => c.id === payload.candidateId);
      if (!cand) return null;
      const assign = state.assignments.find((a) => a.candidateId === cand.id) || state.assignments[0];
      const centre = state.centres.find((x) => x.id === assign?.centreId) || state.centres[0];
      const flagged = payload.distanceM > centre.radius;
      const nowTime = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
      const rec: AttendanceRecord = {
        id: `ATT-${Math.floor(910 + Math.random() * 88)}`,
        assignmentId: assign?.id || 'ASG-DEMO',
        candidateId: cand.id,
        candidateName: cand.name,
        candidateRole: cand.role,
        centreId: centre.id,
        centreName: centre.name,
        eventType: payload.eventType,
        date: TODAY,
        timestamp: nowTime,
        lat: payload.lat,
        lng: payload.lng,
        accuracy: payload.accuracy,
        distanceM: payload.distanceM,
        radiusM: centre.radius,
        selfie: payload.selfie,
        status: flagged ? 'Review Required' : 'Submitted',
        remarks: flagged
          ? `GPS ${payload.distanceM}m > ${centre.radius}m allowed radius. Flagged for manual admin review.`
          : `${payload.eventType} evidence received inside centre radius. Awaiting admin approval.`,
      };

      setState((s) => ({
        ...s,
        attendance: [rec, ...s.attendance],
        assignments: s.assignments.map((a) =>
          a.candidateId === cand.id
            ? { ...a, status: payload.eventType === 'Check-in' ? 'Check-in Done' : 'Completed' }
            : a
        ),
        notifications: [
          {
            id: `N-${Date.now()}`,
            ts: nowTime,
            trigger: flagged ? 'Review Alert' : `${payload.eventType} Ack`,
            recipient: `${cand.name} (${cand.mobile})`,
            summary: `${payload.eventType} logged at ${centre.name} (${payload.distanceM}m). Status: ${rec.status}.`,
            delivery: 'Delivered',
          },
          ...s.notifications,
        ],
        auditLogs: [
          {
            id: `AUD-${Date.now()}`,
            ts: `Today ${nowTime}`,
            actor: cand.id,
            action: payload.eventType === 'Check-in' ? 'SUBMIT_CHECKIN' : 'SUBMIT_CHECKOUT',
            entity: rec.id,
            detail: `${cand.name} submitted ${payload.eventType} (${payload.distanceM}m, ±${payload.accuracy}m).`,
          },
          ...s.auditLogs,
        ],
      }));
      return rec;
    },
    [state.candidates, state.assignments, state.centres]
  );

  const reviewAttendance = useCallback((id: string, status: AttendanceStatus, remarks: string) => {
    const nowTime = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    setState((s) => {
      const target = s.attendance.find((a) => a.id === id);
      if (!target) return s;
      return {
        ...s,
        attendance: s.attendance.map((a) =>
          a.id === id
            ? {
                ...a,
                status,
                remarks: remarks || `${status} by Central Admin.`,
                reviewedBy: 'admin',
                reviewedAt: nowTime,
              }
            : a
        ),
        candidates: s.candidates.map((c) => {
          if (c.id !== target.candidateId) return c;
          if (status === 'Approved' && target.status !== 'Approved' && target.eventType === 'Check-out') {
            return { ...c, completed: c.completed + 1 };
          }
          if (status === 'Rejected' && target.status !== 'Rejected') {
            return { ...c, rejected: c.rejected + 1 };
          }
          return c;
        }),
        notifications: [
          {
            id: `N-${Date.now()}`,
            ts: nowTime,
            trigger: `Decision (${status})`,
            recipient: `${target.candidateName} (${target.candidateId})`,
            summary: `${target.eventType} marked ${status}. Remarks: ${remarks || 'Verified by admin.'}`,
            delivery: 'Delivered',
          },
          ...s.notifications,
        ],
        auditLogs: [
          {
            id: `AUD-${Date.now()}`,
            ts: `Today ${nowTime}`,
            actor: 'admin',
            action: `REVIEW_${status.toUpperCase().replace(/\s+/g, '_')}`,
            entity: id,
            detail: `${target.candidateName} ${target.eventType}: ${remarks || 'No extra remarks.'}`,
          },
          ...s.auditLogs,
        ],
      };
    });
  }, []);

  const addCandidate = useCallback(
    (c: Omit<Candidate, 'id' | 'duties' | 'completed' | 'late' | 'rejected' | 'status' | 'joined' | 'photo'> & { photo?: string }) => {
      const cleanMob = c.mobile.replace(/\D/g, '');
      if (state.candidates.some((x) => x.mobile === cleanMob)) {
        return { ok: false, error: 'Duplicate mobile number. Every candidate must have a unique mobile.' };
      }
      const id = `NT-${1130 + state.candidates.length + Math.floor(Math.random() * 9)}`;
      const candidate: Candidate = {
        id,
        name: c.name.trim(),
        mobile: cleanMob,
        email: c.email || `${c.name.toLowerCase().replace(/\s+/g, '.')}@ntstaff.in`,
        role: c.role,
        city: c.city,
        state: c.state,
        duties: 0,
        completed: 0,
        late: 0,
        rejected: 0,
        status: 'Active',
        photo: c.photo || (c.role === 'CCTV Executive' || c.role === 'IT Support Staff' ? '/images/neha-selfie.jpg' : '/images/rahul-selfie.jpg'),
        joined: TODAY,
      };
      const nowTime = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
      setState((s) => ({
        ...s,
        candidates: [candidate, ...s.candidates],
        auditLogs: [
          { id: `AUD-${Date.now()}`, ts: `Today ${nowTime}`, actor: 'admin', action: 'CREATE_CANDIDATE', entity: id, detail: `Created account for ${candidate.name} (${candidate.mobile}).` },
          ...s.auditLogs,
        ],
      }));
      return { ok: true, candidate };
    },
    [state.candidates]
  );

  const toggleCandidateStatus = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      candidates: s.candidates.map((c) => (c.id === id ? { ...c, status: c.status === 'Active' ? 'Inactive' : 'Active' } : c)),
    }));
  }, []);

  const bulkImportDemo = useCallback(() => {
    const n = state.candidates.length;
    const batch: Candidate[] = [
      { id: `NT-${1201 + n}`, name: 'Sandeep Yadav', mobile: `${9800100100 + n}`, email: 'sandeep.y@ntstaff.in', role: 'Invigilator', city: 'Patna', state: 'Bihar', duties: 6, completed: 6, late: 0, rejected: 0, status: 'Active', photo: '/images/rahul-selfie.jpg', joined: TODAY },
      { id: `NT-${1202 + n}`, name: 'Ananya Sen', mobile: `${9800100200 + n}`, email: 'ananya.s@ntstaff.in', role: 'IT Support Staff', city: 'Kolkata', state: 'West Bengal', duties: 9, completed: 8, late: 1, rejected: 0, status: 'Active', photo: '/images/priya-selfie.jpg', joined: TODAY },
      { id: `NT-${1203 + n}`, name: 'Manoj Tiwari', mobile: `${9800100300 + n}`, email: 'manoj.t@ntstaff.in', role: 'Server Manager', city: 'Bhopal', state: 'Madhya Pradesh', duties: 5, completed: 5, late: 0, rejected: 0, status: 'Active', photo: '/images/vikram-selfie.jpg', joined: TODAY },
    ];
    const nowTime = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    setState((s) => ({
      ...s,
      candidates: [...batch, ...s.candidates],
      auditLogs: [
        { id: `AUD-${Date.now()}`, ts: `Today ${nowTime}`, actor: 'admin', action: 'EXCEL_BULK_IMPORT', entity: '3 Rows', detail: 'Imported 3 candidate accounts with duplicate mobile validation.' },
        ...s.auditLogs,
      ],
    }));
    return batch.length;
  }, [state.candidates.length]);

  const addCentre = useCallback((c: Omit<Centre, 'id' | 'assignedToday' | 'status'>) => {
    const id = `CTR-0${state.centres.length + 1}`;
    const nowTime = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    setState((s) => ({
      ...s,
      centres: [{ ...c, id, assignedToday: 0, status: 'Active' }, ...s.centres],
      auditLogs: [
        { id: `AUD-${Date.now()}`, ts: `Today ${nowTime}`, actor: 'admin', action: 'CREATE_CENTRE', entity: id, detail: `Added ${c.name} (${c.city}) with ${c.radius}m radius.` },
        ...s.auditLogs,
      ],
    }));
  }, [state.centres.length]);

  const assignDuty = useCallback(
    (d: { candidateId: string; centreId: string; project: string; date: string; shift: string; reportingTime: string; role: string }) => {
      const cand = state.candidates.find((x) => x.id === d.candidateId);
      const ctr = state.centres.find((x) => x.id === d.centreId);
      if (!cand || !ctr) return;
      const nowTime = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
      const newAsg: DutyAssignment = { id: `ASG-${Math.floor(210 + Math.random() * 780)}`, ...d, status: 'Assigned' };
      setState((s) => ({
        ...s,
        assignments: [newAsg, ...s.assignments.filter((a) => a.candidateId !== d.candidateId)],
        candidates: s.candidates.map((c) => (c.id === d.candidateId ? { ...c, duties: c.duties + 1 } : c)),
        notifications: [
          {
            id: `N-${Date.now()}`,
            ts: nowTime,
            trigger: 'Duty Assignment',
            recipient: `${cand.name} (${cand.mobile})`,
            summary: `Assigned ${d.project} at ${ctr.name} on ${d.date} (${d.reportingTime}).`,
            delivery: 'Delivered',
          },
          ...s.notifications,
        ],
        auditLogs: [
          { id: `AUD-${Date.now()}`, ts: `Today ${nowTime}`, actor: 'admin', action: 'ASSIGN_DUTY', entity: newAsg.id, detail: `Assigned ${cand.name} to ${ctr.name}.` },
          ...s.auditLogs,
        ],
      }));
    },
    [state.candidates, state.centres]
  );

  const toggleWhatsappRule = useCallback((key: string) => {
    setState((s) => ({
      ...s,
      whatsappEnabled: { ...s.whatsappEnabled, [key]: !s.whatsappEnabled[key] },
    }));
  }, []);

  const updateSettings = useCallback((companyName: string, defaultRadius: number) => {
    setState((s) => ({ ...s, companyName, defaultRadius }));
  }, []);

  const resetAll = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_STATE);
  }, []);

  return (
    <AppContext.Provider
      value={{
        state,
        hydrated,
        setTheme,
        loginAdmin,
        logoutAdmin,
        loginCandidate,
        logoutCandidate,
        submitAttendance,
        reviewAttendance,
        addCandidate,
        toggleCandidateStatus,
        bulkImportDemo,
        addCentre,
        assignDuty,
        toggleWhatsappRule,
        updateSettings,
        resetAll,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

export function calcDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}
