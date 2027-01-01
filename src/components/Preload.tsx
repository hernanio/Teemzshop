import { useEffect, useRef, useState } from "react";

/**
 * Ecrã de carregamento: a cortina bordô com a marca, uma contagem de 0 a 100%
 * e uma barra fina. A contagem não é decorativa — sobe depressa e só fecha
 * quando a página diz que acabou de carregar (ou ao fim de 2,6 s, para nunca
 * prender ninguém).
 */
export function Preload() {
  const [pct, setPct] = useState(0);
  const [saiu, setSaiu] = useState(false);
  const [fora, setFora] = useState(false);
  const done = useRef(typeof document !== "undefined" && document.readyState === "complete");

  useEffect(() => {
    const marcou = () => (done.current = true);
    addEventListener("load", marcou, { once: true });
    const anterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const start = performance.now();
    let alvo = 0;
    let raf = 0;

    const tick = (now: number) => {
      const t = now - start;
      // rampa com tempo mínimo à vista (senão num site rápido pisca e não se lê),
      // e o 100% só depois de a página ter mesmo carregado
      const rampa = Math.min(92, 10 + t / 9);
      const teto = done.current && t > 620 ? 100 : rampa;
      alvo += (teto - alvo) * 0.18;
      if (t > 1500) alvo = 100;
      const n = Math.min(100, Math.round(alvo));
      setPct(n);
      if (n >= 100) {
        setSaiu(true);
        setTimeout(() => {
          setFora(true);
          document.body.style.overflow = anterior;
        }, 720);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("load", marcou);
      document.body.style.overflow = anterior;
    };
  }, []);

  if (fora) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`A carregar, ${pct} por cento`}
      className={`fixed inset-0 z-[90] grid place-items-center overflow-hidden bg-claret-900 transition-transform duration-[700ms] [transition-timing-function:cubic-bezier(.76,0,.24,1)] ${
        saiu ? "-translate-y-full" : "translate-y-0"
      }`}
    >
      {/* halo suave atrás da marca */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{ background: "radial-gradient(42rem 30rem at 50% 42%, rgb(179 203 217 / .16), transparent 70%)" }}
      />

      <div className="relative flex w-[min(78vw,22rem)] flex-col items-center">
        <span className="logo-mark h-20 text-sky-soft drop-shadow-[0_10px_24px_rgb(0_0_0/.35)]" />
        <span className="mt-4 text-[0.78rem] font-semibold tracking-[0.5em] text-ice-100/80 uppercase">Tee Mz</span>

        <div className="tnum mt-7 text-[clamp(2.4rem,11vw,3.4rem)] leading-none font-semibold text-ice-50">
          {pct}
          <span className="ml-1 align-top text-[0.42em] text-sky-soft">%</span>
        </div>

        <div className="mt-5 h-[3px] w-full overflow-hidden rounded-full bg-ice-50/15">
          <div
            className="h-full rounded-full bg-linear-to-r from-sky-soft to-ice-100 transition-[width] duration-200 ease-out"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="mt-4 text-center text-[0.86rem] text-ice-200/70">A preparar a vitrine…</p>
      </div>
    </div>
  );
}
