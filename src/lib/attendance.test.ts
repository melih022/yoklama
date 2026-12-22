import { beforeEach, describe, expect, it } from 'vitest';
import { counts, initialStore, readStore, saveSession, writeStore, type Session } from './attendance';
describe('Cihazda yoklama', () => {
  beforeEach(() => localStorage.clear());
  it('hesap veya ağ olmadan sınıfları ve yoklamaları saklar', () => {
    const store = initialStore();
    store.classes.push({ id:'custom', name:'10-B', subject:'Türkçe', students:[{ id:'st', name:'Örnek Öğrenci', number:'22' }] });
    writeStore(saveSession(store, { id:'session', classId:'custom', date:'2026-12-21', statuses:{ st:'present' } }));
    expect(readStore().classes.at(-1)?.name).toBe('10-B');
    expect(readStore().sessions[0]?.statuses['st']).toBe('present');
  });
  it('aynı sınıf ve güne ait yoklamayı çoğaltmadan günceller', () => {
    const first: Session = { id:'one', classId:'demo-9a', date:'2026-12-21', statuses:{ 'demo-0':'present' } };
    const updated = saveSession(saveSession(initialStore(), first), { ...first, statuses:{ 'demo-0':'absent' } });
    expect(updated.sessions).toHaveLength(1);
    expect(updated.sessions[0]?.statuses['demo-0']).toBe('absent');
  });
  it('farklı günlerin kayıtlarını korur', () => {
    const first: Session = { id:'one', classId:'demo-9a', date:'2026-12-21', statuses:{} };
    expect(saveSession(saveSession(initialStore(), first), { ...first, id:'two', date:'2026-12-22' }).sessions).toHaveLength(2);
  });
  it('işaretlenmemiş öğrenciyi var saymaz ve tüm durumları ayrı sayar', () => {
    expect(counts(initialStore().classes[0]?.students ?? [], { 'demo-0':'present', 'demo-1':'absent', 'demo-2':'late', 'demo-3':'excused' })).toEqual({ present:1, absent:1, late:1, excused:1, unmarked:4 });
  });
  it('bozuk verileri sessizce örnek kayıtlarla değiştirmez', () => {
    localStorage.setItem('yoklama.store.v1','broken');
    expect(() => readStore()).toThrow();
    expect(localStorage.getItem('yoklama.store.v1')).toBe('broken');
  });
});
