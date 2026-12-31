import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { product } from "../data/catalog";

export type Currency = "MT" | "USD" | "EUR" | "ZAR";
export const currencies: { id: Currency; label: string }[] = [
  { id: "MT", label: "Metical" },
  { id: "USD", label: "Dólar" },
  { id: "EUR", label: "Euro" },
  { id: "ZAR", label: "Rand" },
];
// Câmbio publicado pela loja em 30/12/2026
const rates: Record<Currency, number> = { MT: 1, USD: 0.015697, EUR: 0.01469, ZAR: 0.279956 };

const group = (n: string) => n.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
export function money(mt: number, c: Currency = "MT") {
  if (c === "MT") return `${group(String(Math.round(mt)))} MT`;
  const [i, d] = (mt * rates[c]).toFixed(2).split(".");
  return `${{ USD: "US$", EUR: "€", ZAR: "R" }[c]} ${group(i)},${d}`;
}

export type Line = { key: string; id: number; size?: string; color?: string; qty: number };
export type Filters = { cat: number | null; team: string | null; q: string; sort: "loja" | "asc" | "desc" };
const noFilters: Filters = { cat: null, team: null, q: "", sort: "loja" };

type Store = {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  price: (mt: number) => string;
  lines: Line[];
  count: number;
  subtotal: number;
  add: (id: number, o?: { size?: string; color?: string; qty?: number }) => void;
  setQty: (key: string, qty: number) => void;
  clear: () => void;
  zone: string | null;
  setZone: (z: string | null) => void;
  cartOpen: boolean;
  setCartOpen: (v: boolean) => void;
  openId: number | null;
  setOpenId: (id: number | null) => void;
  filters: Filters;
  setFilters: (f: Partial<Filters>) => void;
  /** Aplica um filtro limpo e leva o utilizador à loja. */
  browse: (f: Partial<Filters>) => void;
  notice: string;
  say: (t: string) => void;
};
const Ctx = createContext<Store | null>(null);

function usePersistent<T>(key: string, initial: T) {
  const [v, set] = useState<T>(() => {
    try {
      const s = localStorage.getItem(key);
      return s ? (JSON.parse(s) as T) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(v));
    } catch {
      /* armazenamento indisponível: o pedido vive só nesta sessão */
    }
  }, [key, v]);
  return [v, set] as const;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrency] = usePersistent<Currency>("teemz.moeda", "MT");
  const [lines, setLines] = usePersistent<Line[]>("teemz.pedido", []);
  const [zone, setZone] = usePersistent<string | null>("teemz.zona", null);
  const [cartOpen, setCartOpen] = useState(false);
  const [openId, setOpenId] = useState<number | null>(null);
  const [filters, setF] = useState<Filters>(noFilters);
  const [notice, setNotice] = useState("");

  const say = useCallback((t: string) => setNotice(t), []);
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(""), 2600);
    return () => clearTimeout(t);
  }, [notice]);

  const add = useCallback<Store["add"]>((id, o = {}) => {
    const key = [id, o.size ?? "", o.color ?? ""].join("|");
    const qty = o.qty ?? 1;
    setLines((ls) =>
      ls.some((l) => l.key === key)
        ? ls.map((l) => (l.key === key ? { ...l, qty: l.qty + qty } : l))
        : [...ls, { key, id, size: o.size, color: o.color, qty }],
    );
  }, [setLines]);
  const setQty = useCallback<Store["setQty"]>((key, qty) => {
    setLines((ls) => (qty <= 0 ? ls.filter((l) => l.key !== key) : ls.map((l) => (l.key === key ? { ...l, qty } : l))));
  }, [setLines]);
  const setFilters = useCallback((f: Partial<Filters>) => setF((s) => ({ ...s, ...f })), []);
  const browse = useCallback((f: Partial<Filters>) => {
    setF({ ...noFilters, ...f });
    setOpenId(null);
    requestAnimationFrame(() => document.getElementById("loja")?.scrollIntoView());
  }, []);

  const valid = useMemo(() => lines.filter((l) => product(l.id)), [lines]);
  const value: Store = {
    currency, setCurrency, price: (mt) => money(mt, currency),
    lines: valid,
    count: valid.reduce((s, l) => s + l.qty, 0),
    subtotal: valid.reduce((s, l) => s + l.qty * product(l.id).price, 0),
    add, setQty, clear: () => setLines([]),
    zone, setZone, cartOpen, setCartOpen, openId, setOpenId,
    filters, setFilters, browse, notice, say,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useStore = () => {
  const s = useContext(Ctx);
  if (!s) throw new Error("StoreProvider em falta");
  return s;
};
