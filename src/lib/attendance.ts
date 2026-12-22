import { useEffect, useState } from 'react';
import { z } from 'zod';

export const statusLabels = { present: 'Var', absent: 'Yok', late: 'Geç', excused: 'İzinli' } as const;
export type Status = keyof typeof statusLabels;
const studentSchema = z.object({ id: z.string(), name: z.string().min(1), number: z.string() });
const classSchema = z.object({ id: z.string(), name: z.string().min(1), subject: z.string(), students: z.array(studentSchema) });
const sessionSchema = z.object({ id: z.string(), classId: z.string(), date: z.string(), statuses: z.record(z.string(), z.enum(['present', 'absent', 'late', 'excused'])) });
const storeSchema = z.object({ version: z.literal(1), classes: z.array(classSchema), sessions: z.array(sessionSchema) });
export type Student = z.infer<typeof studentSchema>;
export type Classroom = z.infer<typeof classSchema>;
export type Session = z.infer<typeof sessionSchema>;
export type Store = z.infer<typeof storeSchema>;
const key = 'yoklama.store.v1';
export function initialStore(): Store {
  return { version: 1, classes: [{ id: 'demo-9a', name: '9-A', subject: 'Örnek sınıf · Matematik', students: ['Ada Yılmaz', 'Aras Demir', 'Defne Kaya', 'Deniz Aydın', 'Ece Çelik', 'Ege Şahin', 'İpek Arslan', 'Mert Yıldız'].map((name, i) => ({ id: `demo-${i}`, name, number: String(101 + i) })) }], sessions: [] };
}
export function readStore(): Store {
  const raw = localStorage.getItem(key);
  return raw ? storeSchema.parse(JSON.parse(raw)) : initialStore();
}
export function writeStore(store: Store) {
  localStorage.setItem(key, JSON.stringify(storeSchema.parse(store)));
  window.dispatchEvent(new Event('yoklama-update'));
}
export function saveSession(store: Store, session: Session): Store {
  return { ...store, sessions: [...store.sessions.filter(s => !(s.classId === session.classId && s.date === session.date)), session] };
}
export function counts(students: Student[], statuses: Record<string, Status>) {
  const result = { present: 0, absent: 0, late: 0, excused: 0, unmarked: 0 };
  for (const student of students) { const status = statuses[student.id]; if (status) result[status]++; else result.unmarked++; }
  return result;
}
export function today() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
export function dateLabel(date: string) { return new Date(`${date}T12:00:00`).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }); }
export function useAttendance() {
  const [store, setStore] = useState<Store>(initialStore);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    const load = () => { try { setStore(readStore()); setError(''); } catch { setError('Cihazdaki kayıtlar okunamadı. Tarayıcı depolama izinlerini kontrol edin; mevcut veriler değiştirilmedi.'); } setReady(true); };
    load(); window.addEventListener('yoklama-update', load); window.addEventListener('storage', load);
    return () => { window.removeEventListener('yoklama-update', load); window.removeEventListener('storage', load); };
  }, []);
  const persist = (next: Store) => { try { writeStore(next); setError(''); return true; } catch { setError('Kaydedilemedi. Cihazın boş alanını ve tarayıcı depolama iznini kontrol edin.'); return false; } };
  return { store, ready, error, persist };
}
