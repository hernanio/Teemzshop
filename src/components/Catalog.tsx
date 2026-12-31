import { Search, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { CAT, categories, clubs, fullName, nations, products, subtitle, wa } from "../data/catalog";
import { useStore, type Filters } from "../lib/store";
import { WhatsApp } from "./icons";
import { ProductCard } from "./ProductCard";

const PAGE = 20;
const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
// Camisetas à frente; o resto segue por procura natural numa loja de camisas.
const rank = [CAT.curta, CAT.longa, CAT.sapatilhas, CAT.chinelos, CAT.fato, CAT.treino, CAT.infantil, CAT.cropped, CAT.meias, CAT.chapeus, CAT.chuteiras] as number[];
const sorted = [...categories].sort((a, b) => rank.indexOf(a.id) - rank.indexOf(b.id));
const teamRank = [...clubs, ...nations];
const base = [...products].sort((a, b) =>
  rank.indexOf(a.cat) - rank.indexOf(b.cat) || teamRank.indexOf(a.team ?? "") - teamRank.indexOf(b.team ?? "") || Number(b.detail.includes("Casa")) - Number(a.detail.includes("Casa")));

export function Catalog() {
  const { filters: f, setFilters } = useStore();
  const [limit, setLimit] = useState(PAGE);
  const chips = useRef<HTMLDivElement>(null);
  useEffect(() => { setLimit(PAGE); }, [f]);
  useEffect(() => {
    const row = chips.current;
    const on = row?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (row && on) row.scrollTo({ left: on.offsetLeft - 24, behavior: "smooth" });
  }, [f.cat]);

  const found = useMemo(() => {
    const words = plain(f.q).split(/\s+/).filter(Boolean);
    const r = base.filter((p) => {
      if (f.cat && p.cat !== f.cat) return false;
      if (f.team && p.team !== f.team) return false;
      const hay = plain([fullName(p), subtitle(p), p.team, p.sub, nations.includes(p.team ?? "") ? "seleção" : "", categories.find((c) => c.id === p.cat)?.name].join(" "));
      return words.every((w) => hay.includes(w));
    });
    return f.sort === "loja" ? r : r.sort((a, b) => (f.sort === "asc" ? a.price - b.price : b.price - a.price));
  }, [f]);
  const active = f.cat || f.team || f.q;
  const boots = f.cat === CAT.chuteiras;

  const chip = (on: boolean) => `h-11 shrink-0 whitespace-nowrap rounded-[10px] px-4 text-[0.96rem] font-semibold transition-colors ${on ? "bg-claret-800 text-ice-50" : "bg-ice-200 hover:bg-ice-300"}`;

  return (
    <section id="loja" className="pb-24 pt-20 lg:pb-32 lg:pt-28">
      <div className="wrap-page flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <h2 className="display text-[clamp(2.1rem,4.6vw,4.4rem)]">A loja toda</h2>
        <div className="grid w-full grid-cols-2 gap-2 sm:w-auto sm:grid-cols-[minmax(230px,320px)_auto_auto]">
          <label className="relative col-span-2 sm:col-span-1">
            <span className="sr-only">Pesquisar</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 opacity-70" />
            <input id="pesquisa" type="search" value={f.q} onChange={(e) => setFilters(f.q ? { q: e.target.value } : { q: e.target.value, cat: null, team: null })} placeholder="Clube ou peça" className="field pl-11!" />
          </label>
          <label>
            <span className="sr-only">Clube ou seleção</span>
            <select value={f.team ?? ""} onChange={(e) => setFilters({ team: e.target.value || null })} className="field">
              <option value="">Todos os clubes</option>
              <optgroup label="Clubes">{clubs.map((c) => <option key={c}>{c}</option>)}</optgroup>
              <optgroup label="Seleções">{nations.map((c) => <option key={c}>{c}</option>)}</optgroup>
            </select>
          </label>
          <label>
            <span className="sr-only">Ordenar</span>
            <select value={f.sort} onChange={(e) => setFilters({ sort: e.target.value as Filters["sort"] })} className="field">
              <option value="loja">Ordem da loja</option>
              <option value="asc">Preço: menor</option>
              <option value="desc">Preço: maior</option>
            </select>
          </label>
        </div>
      </div>

      <div className="sticky top-16 z-20 mt-6 bg-ice-50">
        <div ref={chips} className="wrap-page no-bar relative flex gap-2 overflow-x-auto py-3" role="group" aria-label="Filtrar por categoria">
          <button type="button" aria-pressed={!f.cat} onClick={() => setFilters({ cat: null })} className={chip(!f.cat)}>Todos</button>
          {sorted.map((c) => (
            <button key={c.id} type="button" aria-pressed={f.cat === c.id} onClick={() => setFilters({ cat: c.id })} className={chip(f.cat === c.id)}>{c.name}</button>
          ))}
        </div>
      </div>

      <div className="wrap-page">
        <div className="flex min-h-11 flex-wrap items-center gap-x-4 pt-1">
          <p aria-live="polite">{found.length} {found.length === 1 ? "artigo" : "artigos"}{f.team ? `: ${f.team}` : ""}</p>
          {active && (
            <button type="button" onClick={() => setFilters({ cat: null, team: null, q: "" })} className="inline-flex min-h-11 items-center gap-1.5 font-semibold underline underline-offset-4"><X className="size-4" /> Limpar filtros</button>
          )}
        </div>

        {found.length ? (
          <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 lg:gap-x-5 lg:gap-y-12 xl:grid-cols-4">
            <AnimatePresence initial={false} mode="popLayout">
              {found.slice(0, limit).map((p, i) => (
                <motion.li key={p.id} layout="position" initial={{ opacity: 0, y: 24 }} exit={{ opacity: 0, transition: { duration: 0.15 } }}
                  animate={{ opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: Math.min(i % PAGE, 10) * 0.025 } }}
                  transition={{ layout: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } }}>
                  <ProductCard p={p} />
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        ) : (
          <div className="mt-4 rounded-2xl bg-ice-200 px-6 py-14 text-center">
            <p className="wide text-[1.5rem]">{boots && !f.q && !f.team ? "As chuteiras pedem-se pelo WhatsApp" : "Nada com estes filtros"}</p>
            <p className="mx-auto mt-2 max-w-[48ch]">
              {boots && !f.q && !f.team ? "Ainda não há modelos publicados na loja. Diga-nos o modelo e o número que procura." : "Experimente outro clube ou categoria, ou pergunte-nos se temos o que procura."}
            </p>
            <a href={wa(boots ? "Olá Tee Mz! Procuro chuteiras. Modelo: ____ Número: ____" : `Olá Tee Mz! Procuro: ${f.q || f.team || ""}`)} target="_blank" rel="noreferrer" className="btn btn-claret mt-6"><WhatsApp className="size-5" /> Perguntar à loja</a>
          </div>
        )}

        {found.length > limit && (
          <div className="mt-14 text-center">
            <button type="button" onClick={() => setLimit((l) => l + PAGE)} className="btn btn-claret">Mostrar mais {Math.min(PAGE, found.length - limit)}</button>
            <p className="tnum mt-3">{limit} de {found.length}</p>
          </div>
        )}
      </div>
    </section>
  );
}
