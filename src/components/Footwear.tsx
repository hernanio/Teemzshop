import { ChevronLeft, ChevronRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { CAT, category, fullName, img, product, wa } from "../data/catalog";
import { facesOf, stageMode } from "../lib/spin";
import { Turntable } from "./Turntable";
import { flyToCart } from "../lib/fly";
import { useStore } from "../lib/store";
import { WhatsApp } from "./icons";
import { Sizes } from "./Options";

const PAIRS = [46, 45, 77, 76, 75];

export function Footwear() {
  const { price, add, say, setOpenId } = useStore();
  const [[i, dir], set] = useState<[number, number]>([0, 1]);
  const [size, setSize] = useState<string>();
  const [warn, setWarn] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const p = product(PAIRS[i]);
  const go = (n: number) => {
    const next = (n + PAIRS.length) % PAIRS.length;
    set([next, n >= i ? 1 : -1]);
    setSize(undefined);
    setWarn(false);
  };
  const [lead, offer] = p.desc.split("\n\n");

  return (
    <section id="calcado" className="overflow-hidden bg-ice-100 py-20 lg:py-28">
      <div className="wrap-page">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="display text-[clamp(2.1rem,4.6vw,4.4rem)]">Do treino ao chinelo</h2>
          <div className="flex gap-2">
            <button type="button" aria-label="Par anterior" onClick={() => go(i - 1)} className="grid size-12 place-items-center rounded-[10px] bg-ice-300 transition-colors hover:bg-claret-800 hover:text-ice-50"><ChevronLeft className="size-5" /></button>
            <button type="button" aria-label="Par seguinte" onClick={() => go(i + 1)} className="grid size-12 place-items-center rounded-[10px] bg-ice-300 transition-colors hover:bg-claret-800 hover:text-ice-50"><ChevronRight className="size-5" /></button>
          </div>
        </div>

        <div className="mt-6 grid items-center gap-8 lg:grid-cols-[1.55fr_1fr] lg:gap-14">
          <div ref={stage} className="relative block h-[clamp(250px,48vw,580px)] w-full">
            <span aria-hidden className="absolute inset-x-[6%] bottom-[9%] top-[14%] rounded-[50%] bg-sky-soft" />
            <AnimatePresence initial={false} custom={dir}>
              <motion.div key={p.id} custom={dir} className="absolute inset-[4%]"
                variants={{
                  in: (d: number) => ({ x: d * 420, rotate: d * 16, opacity: 0 }),
                  on: { x: 0, rotate: 0, opacity: 1 },
                  out: (d: number) => ({ x: d * -420, rotate: d * -22, opacity: 0 }),
                }}
                initial="in" animate="on" exit="out" transition={{ type: "spring", stiffness: 130, damping: 19 }}>
                <Turntable
                  faces={facesOf(p)}
                  mode={stageMode(p)}
                  className="size-full"
                  label={`Ver ${fullName(p)} — arraste para girar`}
                  onTap={() => setOpenId(p.id)}
                  auto={7500}
                  depth={0.2}
                  hint={facesOf(p).length > 1 ? "Arraste para girar" : undefined}
                />
              </motion.div>
            </AnimatePresence>
          </div>

          <div>
            <p>{category(p.cat).name}</p>
            <h3 className="wide mt-1 text-[clamp(1.7rem,2.700vw,2.6rem)] leading-[1.05]">{p.title}</h3>
            <p className="wide tnum mt-3 text-[1.5rem]">{price(p.price)}</p>
            {lead && <p className="mt-4 max-w-[46ch]">{lead}</p>}
            {offer && <p className="mt-4 rounded-[10px] bg-claret-800 px-4 py-3 font-medium text-ice-50">Na compra da sua Adizero, receba 1 par de meias grátis.</p>}
            <div className="mt-6"><Sizes key={p.id} p={p} value={size} warn={warn} onChange={(s) => { setSize(s); setWarn(false); }} /></div>
            <button type="button" className="btn btn-claret mt-6 w-full sm:w-auto" onClick={() => {
              if (!size) return setWarn(true);
              add(p.id, { size });
              flyToCart(stage.current);
              say(`${p.title}, número ${size}, no pedido`);
            }}>Adicionar ao pedido</button>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-5 gap-2 lg:gap-4">
          {PAIRS.map((id, k) => (
            <button key={id} type="button" aria-label={fullName(product(id))} aria-pressed={k === i} onClick={() => go(k)}
              className={`h-[clamp(60px,9vw,130px)] rounded-2xl p-2 transition-colors lg:p-4 ${k === i ? "bg-sky-soft" : "bg-ice-200 hover:bg-ice-300"}`}>
              <img src={img(id)} alt="" loading="lazy" className="size-full object-contain" />
            </button>
          ))}
        </div>
        <p className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1">
          Procura {category(CAT.chuteiras).name.toLowerCase()}? Diga-nos o modelo e o número.
          <a className="inline-flex min-h-11 items-center gap-2 font-semibold underline underline-offset-4" target="_blank" rel="noreferrer"
            href={wa("Olá Tee Mz! Procuro chuteiras. Modelo: ____ Número: ____")}><WhatsApp className="size-4" /> Perguntar por chuteiras</a>
        </p>
      </div>
    </section>
  );
}
