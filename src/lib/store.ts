import { useEffect, useState, useSyncExternalStore } from "react";
import {
  clientes as seedClientes,
  equipamentos as seedEquipamentos,
  locacoes as seedLocacoes,
  type Cliente,
  type Equipamento,
  type Locacao,
} from "./mock-data";

type State = {
  clientes: Cliente[];
  equipamentos: Equipamento[];
  locacoes: Locacao[];
};

const KEY = "locapro:store:v1";
const isBrowser = typeof window !== "undefined";

let state: State = { clientes: seedClientes, equipamentos: seedEquipamentos, locacoes: seedLocacoes };
const listeners = new Set<() => void>();

function load() {
  if (!isBrowser) return;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      // Ensure parsed state has valid arrays
      state = {
        clientes: Array.isArray(parsed.clientes) ? parsed.clientes : seedClientes,
        equipamentos: Array.isArray(parsed.equipamentos) ? parsed.equipamentos : seedEquipamentos,
        locacoes: Array.isArray(parsed.locacoes) ? parsed.locacoes : seedLocacoes,
      };
    }
  } catch {
    // On error, reset to seed data
    state = { clientes: seedClientes, equipamentos: seedEquipamentos, locacoes: seedLocacoes };
  }
}
function persist() {
  if (!isBrowser) return;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
}
function emit() {
  persist();
  listeners.forEach((l) => l());
}
function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

let loaded = false;
function ensureLoaded() {
  if (!loaded && isBrowser) {
    load();
    loaded = true;
  }
}

const uid = () =>
  (isBrowser && "crypto" in window && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2)) as string;

// ---- Clientes ----
export function useClientes() {
  // hydrate-safe: SSR returns seed, client hydrates from localStorage after mount
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    ensureLoaded();
    setHydrated(true);
    emit();
  }, []);
  const snap = useSyncExternalStore(
    subscribe,
    () => state.clientes,
    () => seedClientes,
  );
  return hydrated ? snap : snap;
}

export function addCliente(c: Omit<Cliente, "id" | "totalLocacoes" | "ultimaInteracao">) {
  const clientesArray = Array.isArray(state.clientes) ? state.clientes : [];
  state = {
    ...state,
    clientes: [{ ...c, id: uid(), totalLocacoes: 0, ultimaInteracao: "Agora" }, ...clientesArray],
  };
  emit();
}
export function updateCliente(id: string, patch: Partial<Cliente>) {
  const clientesArray = Array.isArray(state.clientes) ? state.clientes : [];
  state = {
    ...state,
    clientes: clientesArray.map((c) => (c.id === id ? { ...c, ...patch } : c)),
  };
  emit();
}
export function removeCliente(id: string) {
  const clientesArray = Array.isArray(state.clientes) ? state.clientes : [];
  state = { ...state, clientes: clientesArray.filter((c) => c.id !== id) };
  emit();
}

// ---- Equipamentos ----
export function useEquipamentos() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    ensureLoaded();
    setHydrated(true);
    emit();
  }, []);
  const snap = useSyncExternalStore(
    subscribe,
    () => state.equipamentos,
    () => seedEquipamentos,
  );
  return hydrated ? snap : snap;
}

export function addEquipamento(e: Omit<Equipamento, "id">) {
  const equipamentosArray = Array.isArray(state.equipamentos) ? state.equipamentos : [];
  state = { ...state, equipamentos: [{ ...e, id: uid() }, ...equipamentosArray] };
  emit();
}
export function updateEquipamento(id: string, patch: Partial<Equipamento>) {
  const equipamentosArray = Array.isArray(state.equipamentos) ? state.equipamentos : [];
  state = {
    ...state,
    equipamentos: equipamentosArray.map((e) => (e.id === id ? { ...e, ...patch } : e)),
  };
  emit();
}
export function removeEquipamento(id: string) {
  const equipamentosArray = Array.isArray(state.equipamentos) ? state.equipamentos : [];
  state = { ...state, equipamentos: equipamentosArray.filter((e) => e.id !== id) };
  emit();
}

// ---- Locações ----
export function useLocacoes() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    ensureLoaded();
    setHydrated(true);
    emit();
  }, []);
  const snap = useSyncExternalStore(
    subscribe,
    () => state.locacoes,
    () => seedLocacoes,
  );
  return hydrated ? snap : snap;
}

export function addLocacao(l: Omit<Locacao, "id" | "status">) {
  const locacoesArray = Array.isArray(state.locacoes) ? state.locacoes : [];
  state = { ...state, locacoes: [{ ...l, id: uid(), status: "ativa" }, ...locacoesArray] };
  emit();
}
export function updateLocacao(id: string, patch: Partial<Locacao>) {
  const locacoesArray = Array.isArray(state.locacoes) ? state.locacoes : [];
  state = {
    ...state,
    locacoes: locacoesArray.map((l) => (l.id === id ? { ...l, ...patch } : l)),
  };
  emit();
}
export function removeLocacao(id: string) {
  const locacoesArray = Array.isArray(state.locacoes) ? state.locacoes : [];
  state = { ...state, locacoes: locacoesArray.filter((l) => l.id !== id) };
  emit();
}
