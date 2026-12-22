// Yoklama kuralları: saf mantık, cihaz API'si içermez (bun test ile sınanır).
export const statusOrder = ["present", "absent", "late", "excused"] as const;
export type Status = (typeof statusOrder)[number];
export const statusLabels: Record<Status, string> = { present: "Var", absent: "Yok", late: "Geç", excused: "İzinli" };

export type Student = { id: string; name: string; number: string };
export type Classroom = { id: string; name: string; subject: string; students: Student[] };
export type Session = { id: string; classId: string; date: string; statuses: Record<string, Status> };
export type Store = { version: 1; classes: Classroom[]; sessions: Session[] };

const two = (n: number) => String(n).padStart(2, "0");
const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const DAYS = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];

export function dateKey(d: Date): string {
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}
export function today(): string {
  return dateKey(new Date());
}
export function parseDate(key: string): Date {
  const [y = 1970, m = 1, d = 1] = key.split("-").map(Number);
  return new Date(y, m - 1, d, 12);
}
export function shiftDate(key: string, delta: number): string {
  const d = parseDate(key);
  d.setDate(d.getDate() + delta);
  return dateKey(d);
}
export function dateLabel(key: string): string {
  const d = parseDate(key);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()} ${DAYS[d.getDay()]}`;
}

export function newId(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
}

export const emptyStore = (): Store => ({ version: 1, classes: [], sessions: [] });

const SAMPLE_NAMES = ["Ada Yılmaz", "Aras Demir", "Defne Kaya", "Deniz Aydın", "Ece Çelik", "Ege Şahin", "İpek Arslan", "Mert Yıldız"];
// Örnek geçmiş: önceki üç okul günü; her satır o gün Var olmayanları söyler.
const SAMPLE_PAST: Record<string, Status>[] = [{ "demo-3": "absent" }, { "demo-1": "late", "demo-6": "excused" }, {}];

/** İlk açılışta gösterilen örnek sınıf ve önceki üç okul gününün örnek yoklamaları. */
export function initialStore(now: Date = new Date()): Store {
  const students = SAMPLE_NAMES.map((name, i) => ({ id: `demo-${i}`, name, number: String(101 + i) }));
  const sessions: Session[] = [];
  let day = dateKey(now);
  for (const exceptions of SAMPLE_PAST) {
    do day = shiftDate(day, -1);
    while ([0, 6].includes(parseDate(day).getDay()));
    const statuses: Record<string, Status> = {};
    for (const s of students) statuses[s.id] = exceptions[s.id] ?? "present";
    sessions.push({ id: `demo-9a-${day}`, classId: "demo-9a", date: day, statuses });
  }
  return { version: 1, classes: [{ id: "demo-9a", name: "9-A", subject: "Örnek sınıf · Matematik", students }], sessions };
}

const isText = (v: unknown): v is string => typeof v === "string";
const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Kayıtlı veriyi doğrular; bozuksa hata fırlatır, asla sessizce örnek veriye dönmez. */
export function parseStore(raw: string): Store {
  const data: unknown = JSON.parse(raw);
  if (!isRecord(data) || data.version !== 1 || !Array.isArray(data.classes) || !Array.isArray(data.sessions)) {
    throw new Error("invalid store");
  }
  const classes = data.classes.map((c: unknown): Classroom => {
    if (!isRecord(c) || !isText(c.id) || !isText(c.name) || !c.name || !isText(c.subject) || !Array.isArray(c.students)) {
      throw new Error("invalid class");
    }
    const students = c.students.map((s: unknown): Student => {
      if (!isRecord(s) || !isText(s.id) || !isText(s.name) || !s.name || !isText(s.number)) throw new Error("invalid student");
      return { id: s.id, name: s.name, number: s.number };
    });
    return { id: c.id, name: c.name, subject: c.subject, students };
  });
  const sessions = data.sessions.map((s: unknown): Session => {
    if (!isRecord(s) || !isText(s.id) || !isText(s.classId) || !isText(s.date) || !isRecord(s.statuses)) {
      throw new Error("invalid session");
    }
    const statuses: Record<string, Status> = {};
    for (const [id, status] of Object.entries(s.statuses)) {
      if (!statusOrder.includes(status as Status)) throw new Error("invalid status");
      statuses[id] = status as Status;
    }
    return { id: s.id, classId: s.classId, date: s.date, statuses };
  });
  return { version: 1, classes, sessions };
}

export function findSession(store: Store, classId: string, date: string): Session | undefined {
  return store.sessions.find((s) => s.classId === classId && s.date === date);
}

/** O sınıf ve günün işaretlerini verilenle değiştirir (geri alma için). */
export function putStatuses(store: Store, classId: string, date: string, statuses: Record<string, Status>): Store {
  const session: Session = { id: `${classId}-${date}`, classId, date, statuses };
  return { ...store, sessions: [...store.sessions.filter((s) => !(s.classId === classId && s.date === date)), session] };
}

/** Bir öğrencinin durumunu o sınıf ve günün tek kaydına yazar. */
export function markStudent(store: Store, classId: string, date: string, studentId: string, status: Status): Store {
  return putStatuses(store, classId, date, { ...findSession(store, classId, date)?.statuses, [studentId]: status });
}

/** Yalnızca işaretlenmemiş öğrencileri Var yapar; verilmiş Yok, Geç ve İzinli işaretlerine dokunmaz. */
export function markRemainingPresent(store: Store, classroom: Classroom, date: string): Store {
  const statuses = { ...findSession(store, classroom.id, date)?.statuses };
  for (const s of classroom.students) statuses[s.id] ??= "present";
  return putStatuses(store, classroom.id, date, statuses);
}

export function counts(students: readonly { id: string }[], statuses: Record<string, Status>) {
  const result = { present: 0, absent: 0, late: 0, excused: 0, unmarked: 0 };
  for (const student of students) {
    const status = statuses[student.id];
    if (status) result[status]++;
    else result.unmarked++;
  }
  return result;
}

export function addClass(store: Store, name: string, subject: string, id: string = newId()): Store {
  return { ...store, classes: [...store.classes, { id, name: name.trim(), subject: subject.trim(), students: [] }] };
}
export function removeClass(store: Store, classId: string): Store {
  return {
    ...store,
    classes: store.classes.filter((c) => c.id !== classId),
    sessions: store.sessions.filter((s) => s.classId !== classId),
  };
}
export function addStudent(store: Store, classId: string, name: string, number: string, id: string = newId()): Store {
  const student = { id, name: name.trim(), number: number.trim() };
  return { ...store, classes: store.classes.map((c) => (c.id === classId ? { ...c, students: [...c.students, student] } : c)) };
}
export function removeStudent(store: Store, classId: string, studentId: string): Store {
  return {
    ...store,
    classes: store.classes.map((c) => (c.id === classId ? { ...c, students: c.students.filter((s) => s.id !== studentId) } : c)),
  };
}
