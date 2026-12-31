import { ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { CAT, category, img } from "../data/catalog";
import { useStore } from "../lib/store";

const One = ({ id, className }: { id: number; className: string }) => (
  <img src={img(id)} alt="" loading="lazy" className={`one cut-shadow absolute object-contain ${className}`} />
);

type Tile = { area: string; cat: number; tone: string; art: ReactNode };
const ice = "bg-ice-200 text-ink", sky = "bg-sky-soft text-ink", claret = "bg-claret-800 text-ice-50 on-dark";
const tiles: Tile[] = [
  { area: "a", cat: CAT.curta, tone: sky, art: (
    <div className="absolute inset-x-[4%] bottom-[2%] top-[18%]">
      <img src={img(23)} alt="" className="m1 cut-shadow absolute left-0 top-[9%] h-[84%] w-[48%] -rotate-[7deg] object-contain" />
      <img src={img(28)} alt="" className="m3 cut-shadow absolute right-0 top-[9%] h-[84%] w-[48%] rotate-[7deg] object-contain" />
      <img src={img(21)} alt="" className="m2 cut-shadow absolute inset-x-[20%] top-0 h-[96%] w-[60%] object-contain" />
    </div>) },
  { area: "b", cat: CAT.sapatilhas, tone: ice, art: <One id={45} className="bottom-[8%] right-[5%] h-[62%] w-[64%]" /> },
  { area: "c", cat: CAT.chinelos, tone: ice, art: <One id={76} className="inset-x-[10%] bottom-[7%] h-[62%] w-[80%]" /> },
  { area: "d", cat: CAT.chuteiras, tone: claret, art: (
    <>
      <img src="/img/chuteiras.webp" alt="" loading="lazy" className="photo absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0 bg-linear-to-b from-claret-950/85 via-claret-950/25 via-45% to-claret-950/80" />
    </>) },
  { area: "e", cat: CAT.longa, tone: ice, art: <One id={84} className="inset-x-[12%] bottom-[4%] h-[52%] w-[76%] sm:h-[62%]" /> },
  { area: "f", cat: CAT.cropped, tone: claret, art: <One id={52} className="bottom-[7%] right-[5%] h-[68%] w-[66%]" /> },
  { area: "g", cat: CAT.fato, tone: ice, art: <One id={61} className="inset-x-[8%] bottom-[5%] h-[54%] w-[84%] sm:h-[61%]" /> },
  { area: "h", cat: CAT.meias, tone: sky, art: <One id={116} className="inset-x-[14%] bottom-[4%] h-[64%] w-[72%]" /> },
  { area: "i", cat: CAT.infantil, tone: ice, art: <One id={56} className="bottom-[5%] right-[4%] h-[78%] w-[62%]" /> },
  { area: "j", cat: CAT.treino, tone: ice, art: <One id={123} className="bottom-[4%] right-[4%] h-[68%] w-[56%]" /> },
  { area: "k", cat: CAT.chapeus, tone: claret, art: <One id={64} className="bottom-[8%] right-[7%] h-[76%] w-[56%] brightness-110" /> },
];

export function Categories() {
  const { browse } = useStore();
  return (
    <section id="categorias" className="wrap-page py-20 lg:py-28">
      <h2 className="display max-w-[14ch] text-[clamp(2.1rem,4.6vw,4.4rem)]">Escolha o que deseja pedir</h2>
      <div className="cats mt-9 lg:mt-12">
        {tiles.map((t) => {
          const c = category(t.cat);
          return (
            <motion.button key={t.area} type="button" onClick={() => browse({ cat: c.id })} style={{ gridArea: t.area }}
              onPointerMove={(e) => {
                if (e.pointerType !== "mouse") return;
                const b = e.currentTarget.getBoundingClientRect();
                const x = (e.clientX - b.left) / b.width - 0.5;
                const y = (e.clientY - b.top) / b.height - 0.5;
                e.currentTarget.style.setProperty("--ry", `${(x * 5).toFixed(2)}deg`);
                e.currentTarget.style.setProperty("--rx", `${(-y * 4).toFixed(2)}deg`);
              }}
              onPointerLeave={(e) => {
                e.currentTarget.style.setProperty("--ry", "0deg");
                e.currentTarget.style.setProperty("--rx", "0deg");
              }}
              initial={{ y: 36 }} whileInView={{ y: 0 }} viewport={{ once: true, margin: "0px 0px -8% 0px" }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className={`cat-tile relative overflow-hidden rounded-2xl text-left ${t.tone}`}>
              {t.art}
              <span className="absolute inset-x-4 top-4 flex items-start justify-between gap-2 lg:inset-x-5 lg:top-5">
                <span className={t.area === "a" ? "wide text-[clamp(1.5rem,2.4vw,2.3rem)] leading-[1.05]" : "wide text-[clamp(1.06rem,1.45vw,1.4rem)] leading-[1.1]"}>
                  {c.name}
                  <span className="mt-1 block text-[0.94rem] font-medium tracking-normal opacity-80 [font-stretch:100%]">
                    {c.count ? `${c.count} ${c.count === 1 ? "artigo" : "artigos"}` : "Consulte a loja"}
                  </span>
                </span>
                <ArrowUpRight className="go size-5 shrink-0" />
              </span>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
