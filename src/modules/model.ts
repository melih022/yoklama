import type { Database } from '@/integrations/supabase/types';
export type Row<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row'];
export type Member = Row<'members'>;
export type Session = Row<'attendance_sessions'>;
export type Status = Row<'attendance_statuses'>;
export type RecordEntry = Row<'attendance_records'>;
export type AppData = {
 organization: { id: string; name: string }; members: Member[]; groups: Row<'groups'>[]; categories: Row<'categories'>[];
 statuses: Status[]; sessions: Session[]; records: RecordEntry[]; logs: Row<'audit_logs'>[];
 settings: Row<'app_settings'>; roles: Row<'roles'>[]; permissions: string[]; notifications: Row<'notifications'>[];
 stats: { members: number; sessions: number; completed: number; ongoing: number; statuses: { [key: string]: number } };
};
export function dayKey(date = new Date()) { return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`; }
export function sessionMembers(data: AppData, session: Session) { return data.members.filter(m => (!session.group_id || m.group_id === session.group_id) && (!session.category_id || m.category_id === session.category_id)); }
export function completion(data: AppData, session: Session) { const eligible = sessionMembers(data,session); const marked=new Set(data.records.filter(r=>r.session_id===session.id).map(r=>r.member_id)); return eligible.length ? Math.round(eligible.filter(m=>marked.has(m.id)).length / eligible.length * 100) : 0; }
export function participation(data: AppData, records = data.records) { const present = new Set(data.statuses.filter(s=>s.counts_as_present).map(s=>s.id)); return records.length ? Math.round(records.filter(r=>present.has(r.status_id)).length/records.length*100) : 0; }
export function upsertRecords(current: RecordEntry[], incoming: RecordEntry[]) { const result=[...current]; for(const record of incoming) { const i=result.findIndex(r=>r.session_id===record.session_id && r.member_id===record.member_id); if(i<0) result.push(record); else result[i]=record; } return result; }
export function demoStats(data: AppData): AppData['stats'] { const sessions=data.sessions.filter(s=>s.date===dayKey()); const ids=new Set(sessions.map(s=>s.id)); const byPerson=new Map<string,RecordEntry>(); for(const r of data.records.filter(r=>ids.has(r.session_id))) byPerson.set(r.member_id,r); const counts: {[key:string]:number}={}; for(const s of data.statuses) counts[s.code]=[...byPerson.values()].filter(r=>r.status_id===s.id).length; return {members:data.members.length,sessions:sessions.length,completed:sessions.filter(s=>s.state==='completed').length,ongoing:sessions.filter(s=>s.state==='ongoing').length,statuses:counts}; }
