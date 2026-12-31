import { ArrowRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { CAT, clubs, fullName, img, nations, products, subtitle, type Product } from "../data/catalog";
import { flipFaces } from "../lib/spin";
import { Turntable } from "./Turntable";
import { useStore } from "../lib/store";

const short: Record<string, string> = { "Manchester United": "Man. United", "Manchester City": "Man. City", "Paris Saint Germain": "PSG", "Bayern Munich": "Bayern" };
// Uma peça de cada tipo primeiro, para mostrar a variedade do clube.
const order = [CAT.curta, CAT.longa, CAT.infantil, CAT.fato, CAT.treino, CAT.cropped, CAT.meias];

function pick(team: string): Product[] {
  const all = products.filter((p) => p.team === team);
  const isHome = (p: Product) => (p.detail.includes("Casa") ? 0 : 1);
  const lead = order.map((c) => all.filter((p) => p.cat === c).sort((a, b) => isHome(a) - isHome(b))[0]).filter(Boolean);
  return [...lead, ...all.filter((p) => !lead.includes(p))];
}

export function Clubs() {
  const { price, setOpenId, browse } = useStore();
  const [team, setTeam] = useState("Real Madrid");
  const [focus, setFocus] = useState(0);
  const items = useMemo(() => pick(team), [team]);
  const main = items[focus] ?? items[0];
  const thumbs = items.slice(0, 6);
  const choose = (t: string) => { setTeam(t); setFocus(0); };

  const list = (names: string[], label: string) => (
    <div>
      <h3 className="text-[1rem] font-semibold">{label}</h3>
      <ul className="mt-2.5 flex flex-wrap gap-x-[0.55em] gap-y-0.5 text-[clamp(1.6rem,3vw,3rem)] leading-[1.12]">
        {names.map((n) => (
          <li key={n}>
            <button type="button" aria-pressed={n === team} onClick={() => choose(n)}
              className={`display min-h-11 leading-[1.1] transition-colors duration-300 ${n === team ? "text-claret-800" : "text-claret-800/60 hover:text-claret-800"}`}>
              <span className={`bg-[linear-gradient(currentColor,currentColor)] bg-[position:0_96%] bg-no-repeat transition-[background-size] duration-500 ${n === team ? "bg-[length:100%_3px]" : "bg-[length:0%_3px]"}`}>
                {short[n] ?? n}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <section id="clubes" className="bg-sky-soft py-20 lg:py-28">
      <div className="wrap-page grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <div>
          <h2 className="max-w-[34ch] text-[1.15rem] font-medium">
            Escolha o clube ou a seleção e veja tudo o que há: camisa, fato de treino, kit infantil e mais.
          </h2>
          <div className="mt-8 grid gap-8">{list(clubs, "Clubes")}{list(nations, "Seleções")}</div>
        </div>

        <div className="lg:sticky lg:top-20 lg:self-start">
          <div className="relative h-[clamp(320px,56svh,600px)] w-full">
            <AnimatePresence initial={false}>
              <motion.div key={main.id} className="absolute inset-0"
                initial={{ opacity: 0, rotateY: -22, scale: 0.96 }}
                animate={{ opacity: 1, rotateY: 0, scale: 1, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.08 } }}
                exit={{ opacity: 0, rotateY: 22, scale: 0.96, transition: { duration: 0.26, ease: "easeIn" } }}>
                <Turntable
                  faces={flipFaces(main)}
                  className="size-full"
                  label={`Ver ${fullName(main)} — arraste para girar`}
                  onTap={() => setOpenId(main.id)}
                  auto={7000}
                  depth={0.24}
                  hint="Arraste para girar"
                />
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="mt-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
            <p aria-live="polite">
              <span className="wide block text-[1.4rem] leading-tight">{main.title}</span>
              <span>{subtitle(main)}</span>
            </p>
            <p className="wide tnum text-[1.4rem]">{price(main.price)}</p>
          </div>
          <div className="mt-5 flex gap-2">
            {thumbs.length > 1 && thumbs.map((p, i) => (
              <button key={p.id} type="button" onClick={() => setFocus(i)} aria-label={fullName(p)} aria-pressed={p === main}
                className={`h-[clamp(56px,7vw,88px)] min-w-0 flex-1 rounded-[10px] p-1.5 transition-colors ${p === main ? "bg-ice-50" : "bg-ice-50/35 hover:bg-ice-50/70"}`}>
                <img src={img(p.id)} alt="" loading="lazy" className="size-full object-contain" />
              </button>
            ))}
          </div>
          <button type="button" onClick={() => browse({ team })} className="btn btn-claret mt-5 w-full">
            {items.length === 1 ? `Ver ${short[team] ?? team} na loja` : `Ver os ${items.length} artigos: ${short[team] ?? team}`} <ArrowRight className="size-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
