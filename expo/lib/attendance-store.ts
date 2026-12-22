import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

import { emptyStore, initialStore, parseStore, type Store } from "./attendance";

// Bütün kayıtlar yalnızca bu telefonda, bu anahtar altında durur; ağ kullanılmaz.
const KEY = "yoklama.store.v1";

type State = { store: Store; ready: boolean; error: string };

let state: State = { store: emptyStore(), ready: false, error: "" };
// Okunamayan kayıt varken yazmak onu ezerdi: o durumda hiçbir şey yazılmaz.
let blocked = false;
let started = false;
let queue: Promise<unknown> = Promise.resolve();
const listeners = new Set<() => void>();

function set(next: Partial<State>) {
  state = { ...state, ...next };
  for (const notify of listeners) notify();
}
function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}
const read = () => state;

function write(store: Store) {
  queue = queue
    .then(() => AsyncStorage.setItem(KEY, JSON.stringify(store)))
    .then(() => {
      if (state.error) set({ error: "" });
    })
    .catch(() => set({ error: "Kaydedilemedi. Telefonun boş alanını kontrol edin; son değişiklik saklanmamış olabilir." }));
}

async function load() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) {
      set({ store: parseStore(raw), ready: true, error: "" });
      return;
    }
    const store = initialStore();
    set({ store, ready: true, error: "" });
    write(store);
  } catch {
    blocked = true;
    set({ ready: true, error: "Telefondaki kayıtlar okunamadı. Mevcut veriler değiştirilmedi; yeni işaretler kaydedilmiyor." });
  }
}

/** Kaydı değiştirir ve hemen telefona yazar. Kayıt okunamamışsa hiçbir şey yapmaz ve false döner. */
export function updateStore(change: (store: Store) => Store): boolean {
  if (!state.ready || blocked) return false;
  const store = change(state.store);
  set({ store });
  write(store);
  return true;
}

export function useAttendance(): State {
  if (!started) {
    started = true;
    void load();
  }
  return useSyncExternalStore(subscribe, read, read);
}
