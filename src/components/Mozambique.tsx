import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { fullName, img, imgLarge, product } from "../data/catalog";
import { useStore } from "../lib/store";

const SOCKS = [116, 115, 114];

export function Mozambique() {
  const { price, setOpenId } = useStore();
  const ref = useRef<HTMLElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const word = useTransform(scrollYProgress, [0, 1], still ? ["0%", "0%"] : ["7%", "-7%"]);
  const y = useTransform(scrollYProgress, [0, 1], still ? [0, 0] : [70, -40]);
  const turn = useTransform(scrollYProgress, [0, 0.5, 1], still ? [0, 0, 0] : [-26, 0, 26]);
  const shirt = product(37);

  return (
    <section id="mocambique" ref={ref} className="wall on-dark relative overflow-hidden py-16 text-ice-50 lg:py-20">
      <div className="flip relative">
        <motion.h2 style={{ x: word }} className="display relative z-0 whitespace-nowrap text-center text-[14.300vw] leading-none text-sky-soft">
          Moçambique
        </motion.h2>
        <motion.button type="button" onClick={() => setOpenId(37)} aria-label={`Ver ${fullName(shirt)}`}
          style={{ y, rotateY: turn }} className="relative z-10 mx-auto -mt-[3.500vw] block w-[min(74vw,480px)]">
          <img src={imgLarge(37)} alt={fullName(shirt)} width={shirt.w} height={shirt.h} loading="lazy" className="w-full drop-shadow-[0_36px_34px_rgb(20_2_8/.55)]" />
        </motion.button>
      </div>

      <div className="wrap-page relative z-20 mt-10 grid gap-10 md:grid-cols-2 md:items-end xl:-mt-[21rem] xl:grid-cols-[1fr_480px_1fr] xl:gap-6">
        <div className="max-w-sm">
          <p className="text-[1.12rem] text-ice-100">A camisa da seleção 26/27 é a camisa de adulto com o preço mais baixo da loja.</p>
          <p className="wide tnum mt-4 text-[2.1rem] leading-none">{price(shirt.price)}</p>
          <button type="button" onClick={() => setOpenId(37)} className="btn btn-sky mt-6">Escolher tamanho</button>
        </div>
        <span className="hidden xl:block" />
        <div className="md:justify-self-end">
          <p className="text-ice-100 md:text-right">Meias com a bandeira, {price(1197)} o par</p>
          <div className="mt-4 grid grid-cols-3 gap-2.5 md:w-full md:max-w-[380px]">
            {SOCKS.map((id) => (
              <button key={id} type="button" onClick={() => setOpenId(id)} aria-label={`Ver ${fullName(product(id))}`}
                className="group rounded-2xl bg-sky-soft p-3 transition-colors hover:bg-ice-50">
                <img src={img(id)} alt="" loading="lazy" className="cut-shadow aspect-[7/10] w-full object-contain transition-transform duration-500 ease-out-quint group-hover:-translate-y-1.5 group-hover:rotate-3" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
