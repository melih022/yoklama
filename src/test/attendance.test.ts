import { describe, expect, it } from 'vitest';
import { createDemo } from '@/modules/demo';
import { completion, upsertRecords, sessionMembers, participation } from '@/modules/model';
describe('Attendance rules',()=>{
 it('prevents duplicate marks for the same person and session',()=>{const d=createDemo(); const r=d.records[0]!; const corrected={...r,status_id:'leave'}; const result=upsertRecords(d.records,[corrected,corrected]); expect(result.length).toBe(d.records.length); expect(result.find(x=>x.id===r.id)?.status_id).toBe('leave');});
 it('limits group attendance to its own members',()=>{const d=createDemo();const s=d.sessions.find(x=>x.id==='session-active')!;expect(sessionMembers(d,s)).toHaveLength(8);expect(sessionMembers(d,s).every(m=>m.group_id===s.group_id)).toBe(true);});
 it('calculates completion from eligible marked people, not attendance status',()=>{const d=createDemo();expect(completion(d,d.sessions.find(x=>x.id==='session-active')!)).toBe(63);});
 it('uses configurable present statuses to calculate participation',()=>{const d=createDemo();const r=d.records[0]!; expect(participation(d,[{...r,status_id:'late'}])).toBe(100);expect(participation(d,[{...r,status_id:'leave'}])).toBe(0);});
});
