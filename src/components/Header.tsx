import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { currencies, useStore, type Currency } from "../lib/store";

const nav = [
  ["#categorias", "Categorias"],
  ["#clubes", "Clubes"],
  ["#mocambique", "Moçambique"],
  ["#calcado", "Calçado"],
  ["#entregas", "Entregas"],
] as const;

export function Header() {
  const { count, setCartOpen, currency, setCurrency, browse } = useStore();
  const [solid, setSolid] = useState(false);
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    const f = () => setSolid(scrollY > 24);
    f();
    addEventListener("scroll", f, { passive: true });
    return () => removeEventListener("scroll", f);
  }, []);
  useEffect(() => {
    if (!menu) return;
    const f = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    addEventListener("keydown", f);
    return () => removeEventListener("keydown", f);
  }, [menu]);

  const search = () => {
    setMenu(false);
    browse({});
    setTimeout(() => document.getElementById("pesquisa")?.focus({ preventScroll: true }), 60);
  };

  return (
    <header className={`on-dark fixed inset-x-0 top-0 z-40 text-ice-50 transition-colors duration-300 ${solid || menu ? "bg-claret-900" : ""}`}>
      <div className="wrap-page flex h-16 items-center gap-2 sm:gap-4">
        <a href="#topo" onClick={() => setMenu(false)} className="flex min-h-11 items-center gap-2.5" aria-label="Tee Mz, início">
          <span className="logo-mark h-10" />
          <span className="wide text-lg">Tee Mz</span>
        </a>
        <nav aria-label="Principal" className="mx-auto hidden items-center gap-7 lg:flex">
          {nav.map(([h, l]) => (
            <a key={h} href={h} className="flex min-h-11 items-center text-[0.95rem] font-medium text-ice-200 decoration-sky-soft decoration-2 underline-offset-8 hover:text-ice-50 hover:underline">{l}</a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1 sm:gap-2 lg:ml-0">
          <label className="hidden sm:block">
            <span className="sr-only">Moeda</span>
            <CurrencySelect value={currency} onChange={setCurrency} />
          </label>
          <button type="button" onClick={search} aria-label="Pesquisar artigos" className="grid size-11 place-items-center rounded-[10px] hover:bg-claret-700"><Search className="size-5" /></button>
          <button id="botao-pedido" type="button" onClick={() => setCartOpen(true)}
            aria-label={`Abrir pedido, ${count} ${count === 1 ? "artigo" : "artigos"}`}
            className="flex h-11 items-center gap-2 rounded-[10px] bg-sky-soft px-3.5 font-semibold text-claret-800 transition-colors hover:bg-ice-50">
            <ShoppingBag className="size-5" /><span className="hidden sm:inline">Pedido</span>
            <AnimatePresence initial={false} mode="popLayout">
              {count > 0 && (
                <motion.span key="n" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 520, damping: 22 }} className="tnum">{count}</motion.span>
              )}
            </AnimatePresence>
          </button>
          <button type="button" aria-expanded={menu} aria-controls="menu-movel" aria-label={menu ? "Fechar menu" : "Abrir menu"} onClick={() => setMenu(!menu)}
            className="grid size-11 place-items-center rounded-[10px] hover:bg-claret-700 lg:hidden">{menu ? <X className="size-5" /> : <Menu className="size-5" />}</button>
        </div>
      </div>
      <AnimatePresence>
        {menu && (
          <motion.nav id="menu-movel" aria-label="Menu" className="overflow-hidden bg-claret-900 lg:hidden"
            initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
            <div className="wrap-page flex flex-col pb-6 pt-2">
              {[["#loja", "Loja"], ...nav].map(([h, l]) => (
                <a key={h} href={h} onClick={(e) => { e.preventDefault(); setMenu(false); setTimeout(() => document.querySelector(h)?.scrollIntoView(), 380); }} className="wide border-b border-claret-700 py-3.5 text-2xl">{l}</a>
              ))}
              <label className="mt-5 flex items-center justify-between sm:hidden">
                <span>Moeda</span><CurrencySelect value={currency} onChange={setCurrency} />
              </label>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

function CurrencySelect({ value, onChange }: { value: Currency; onChange: (c: Currency) => void }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value as Currency)}
      className="h-11 rounded-[10px] bg-transparent px-2 text-[0.95rem] font-medium text-ice-200 hover:bg-claret-700 [&>option]:text-ink">
      {currencies.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
    </select>
  );
}
