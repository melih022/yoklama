import { describe, expect, it } from "bun:test";

import { addClass, addStudent, counts, findSession, initialStore, markRemainingPresent, markStudent, parseStore, removeClass } from "./attendance";

describe("Telefonda yoklama", () => {
  it("işaretleri hesap olmadan saklanabilir biçimde tutar ve geri okur", () => {
    let store = addStudent(addClass(initialStore(), "10-B", "Türkçe", "c1"), "c1", " Örnek Öğrenci ", "22", "s1");
    store = markStudent(store, "c1", "2026-12-22", "s1", "late");
    const restored = parseStore(JSON.stringify(store));
    expect(restored.classes.at(-1)?.students[0]?.name).toBe("Örnek Öğrenci");
    expect(findSession(restored, "c1", "2026-12-22")?.statuses["s1"]).toBe("late");
  });
  it("aynı sınıf ve günde tek kayıt tutar, farklı günleri korur", () => {
    let store = markStudent(initialStore(new Date(2026, 11, 22)), "demo-9a", "2026-12-22", "demo-0", "present");
    store = markStudent(store, "demo-9a", "2026-12-22", "demo-0", "absent");
    store = markStudent(store, "demo-9a", "2026-12-23", "demo-0", "present");
    expect(store.sessions.filter((s) => s.date === "2026-12-22")).toHaveLength(1);
    expect(findSession(store, "demo-9a", "2026-12-22")?.statuses["demo-0"]).toBe("absent");
    expect(findSession(store, "demo-9a", "2026-12-23")?.statuses["demo-0"]).toBe("present");
  });
  it("işaretlenmemiş öğrenciyi Var saymaz", () => {
    const students = initialStore().classes[0]?.students ?? [];
    expect(counts(students, { "demo-0": "present", "demo-1": "absent", "demo-2": "late", "demo-3": "excused" })).toEqual({
      present: 1, absent: 1, late: 1, excused: 1, unmarked: 4,
    });
  });
  it("kalanları Var işaretlerken verilmiş Yok işaretini değiştirmez", () => {
    const base = initialStore(new Date(2026, 11, 22));
    const classroom = base.classes[0]!;
    const store = markRemainingPresent(markStudent(base, "demo-9a", "2026-12-22", "demo-2", "absent"), classroom, "2026-12-22");
    const statuses = findSession(store, "demo-9a", "2026-12-22")?.statuses ?? {};
    expect(statuses["demo-2"]).toBe("absent");
    expect(counts(classroom.students, statuses)).toEqual({ present: 7, absent: 1, late: 0, excused: 0, unmarked: 0 });
  });
  it("bozuk kaydı örnek veriyle değiştirmek yerine reddeder", () => {
    expect(() => parseStore("broken")).toThrow();
    expect(() => parseStore(JSON.stringify({ version: 1, classes: [{ id: "x" }], sessions: [] }))).toThrow();
  });
  it("örnek geçmişi hafta içi günlere koyar ve sınıf silinince yoklamalarını da siler", () => {
    const store = initialStore(new Date(2026, 11, 21)); // Pazartesi
    expect(store.sessions.map((s) => s.date)).toEqual(["2026-12-18", "2026-12-17", "2026-12-16"]);
    expect(removeClass(store, "demo-9a").sessions).toHaveLength(0);
  });
});
