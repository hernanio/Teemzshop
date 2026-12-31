import { ArrowDown } from "lucide-react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { products, shop, wa } from "../data/catalog";
import { Rail } from "./Rail";
import { WhatsApp } from "./icons";

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const lift = useTransform(scrollYProgress, [0, 1], still ? [0, 0] : [0, -70]);
  const fade = useTransform(scrollYProgress, [0, 0.85], [1, still ? 1 : 0.25]);

  // holofote que segue o ponteiro na parede bordô
  const light = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !ref.current) return;
    const b = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--px", `${e.clientX - b.left}px`);
    ref.current.style.setProperty("--py", `${e.clientY - b.top}px`);
  };

  return (
    <section
      id="topo"
      ref={ref}
      onPointerMove={light}
      className="wall on-dark relative flex min-h-[100svh] flex-col overflow-x-clip pt-[84px] text-ice-50"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-500"
        style={{
          background:
            "radial-gradient(38rem 26rem at var(--px, 50%) var(--py, 30%), rgb(179 203 217 / .18), transparent 68%)",
        }}
      />
      <motion.div style={{ y: lift, opacity: fade }} className="relative z-10">
        <Rail />
      </motion.div>

      <div className="wrap-page relative z-10 mt-auto flex flex-col gap-6 pb-8 pt-5 lg:flex-row lg:items-end lg:justify-between lg:gap-12 lg:pb-11">
        <motion.h1
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
          className="display text-[clamp(2.6rem,6.7vw,6.6rem)]"
        >
          O seu clube <br className="hidden sm:block" />
          está no cabide.
        </motion.h1>
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.24 }}
          className="max-w-md lg:pb-2"
        >
          <p className="text-[1.06rem] text-ice-200">
            Camisas 26/27, fatos de treino, sapatilhas e chinelos em Maputo. Escolha os seus produtos e faça o pedido.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Magnetic>
              <a href="#loja" className="btn btn-sky">
                Ver os {products.length} artigos <ArrowDown className="size-4" />
              </a>
            </Magnetic>
            <Magnetic>
              <a
                href={wa("Olá Tee Mz! Queria uma informação.")}
                target="_blank"
                rel="noreferrer"
                aria-label={`WhatsApp ${shop.phoneLabel}`}
                className="btn bg-claret-950/60 text-ice-50 hover:bg-claret-950"
              >
                <WhatsApp className="size-5" /> WhatsApp
              </a>
            </Magnetic>
          </div>
          <p className="mt-4 flex items-center gap-2 text-[0.9rem] text-sky-soft">
            <span className="inline-block size-1.5 animate-pulse rounded-full bg-sky-soft" />
            Arraste uma camisa no cabide, ou gire-a para ver as costas
          </p>
        </motion.div>
      </div>
    </section>
  );
}

/** Botão que se inclina na direção do rato. */
function Magnetic({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  return (
    <span
      ref={ref}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || !ref.current) return;
        const b = ref.current.getBoundingClientRect();
        const x = (e.clientX - b.left) / b.width - 0.5;
        const y = (e.clientY - b.top) / b.height - 0.5;
        ref.current.style.transform = `translate(${(x * 7).toFixed(1)}px, ${(y * 5).toFixed(1)}px)`;
      }}
      onPointerLeave={() => {
        if (ref.current) ref.current.style.transform = "";
      }}
      className="inline-block transition-transform duration-300 ease-out-quint will-change-transform"
    >
      {children}
    </span>
  );
}
