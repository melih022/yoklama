export const DASHBOARD_METRICS = [
 { key: 'totalUsers', code: 'members', icon: 'Users', tone: 'navy' },
 { key: 'presentToday', code: 'present', icon: 'UserCheck', tone: 'success' },
 { key: 'absentToday', code: 'absent', icon: 'UserX', tone: 'danger' },
 { key: 'leaveToday', code: 'leave', icon: 'CalendarClock', tone: 'warning' },
 { key: 'medicalToday', code: 'medical', icon: 'HeartPulse', tone: 'violet' },
] as const;
