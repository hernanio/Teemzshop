import { Check, MapPin } from "lucide-react";
import { motion } from "motion/react";
import { shop, zones } from "../data/catalog";
import { useStore } from "../lib/store";

export function Delivery() {
  const { price, zone, setZone, say } = useStore();
  return (
    <section id="entregas" className="bg-sky-soft py-20 lg:py-28">
      <div className="wrap-page grid gap-10 lg:grid-cols-[1fr_1.35fr] lg:gap-20">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
          <h2 className="display text-[clamp(2.1rem,4.6vw,4.4rem)]">Entregamos em Maputo e arredores</h2>
          <p className="mt-6 max-w-[44ch] text-[1.06rem]">Escolha as peças, envie o pedido pelo WhatsApp e a loja confirma consigo. Pode agendar com 60 minutos de antecedência ou levantar na loja, sem taxa.</p>
          <a href={shop.maps} target="_blank" rel="noreferrer" className="btn btn-claret mt-7"><MapPin className="size-5" /> Ver a loja no mapa</a>
        </motion.div>
        <div role="group" aria-label="Escolha a sua zona de entrega" className="self-end">
          {zones.map((z, i) => {
            const on = z.name === zone;
            return (
              <motion.button key={z.name} type="button" aria-pressed={on}
                initial={{ opacity: 0, x: 26 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.55, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] }}
                onClick={() => { setZone(on ? null : z.name); if (!on) say(`Entrega: ${z.name}`); }}
                className="group relative flex w-full items-center gap-4 overflow-hidden border-t border-claret-800/30 py-5 text-left last:border-b lg:py-6">
                <span aria-hidden className={`absolute inset-0 origin-left bg-claret-800 transition-transform duration-500 ease-out-quint ${on ? "scale-x-100" : "scale-x-0"}`} />
                <span className={`wide relative text-[clamp(1.35rem,2.700vw,2.4rem)] leading-tight transition-[transform,color] duration-500 ease-out-quint ${on ? "translate-x-4 text-ice-50" : "group-hover:translate-x-2"}`}>{z.name}</span>
                {on && <Check className="relative ml-4 size-6 text-sky-soft" aria-label="Zona do seu pedido" />}
                <span className={`wide tnum relative ml-auto text-[clamp(1.2rem,2.1vw,1.9rem)] transition-[transform,color] duration-500 ease-out-quint ${on ? "-translate-x-4 text-ice-50" : ""}`}>{price(z.fee)}</span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
