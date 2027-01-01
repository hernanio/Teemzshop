import { Plus, RotateCcw } from "lucide-react";
import { useRef, useState } from "react";
import { fullName, subtitle, type Product } from "../data/catalog";
import { flyToCart } from "../lib/fly";
import { useStore } from "../lib/store";
import { facesOf, flipFaces, stageMode } from "../lib/spin";
import { Turntable, type TurntableHandle } from "./Turntable";

export function ProductCard({ p }: { p: Product }) {
  const { price, setOpenId, add, say } = useStore();
  const tile = useRef<HTMLDivElement>(null);
  const tt = useRef<TurntableHandle>(null);
  const [angle, setAngle] = useState(0);
  const direct = !p.sizes.length && !p.colors.length;
  const faces = p.cut ? flipFaces(p) : facesOf(p);
  const quick = (size?: string) => {
    add(p.id, { size });
    flyToCart(tile.current);
    say(`${p.title}${size ? `, ${size}` : ""}, no pedido`);
  };

  // inclinação suave da peça a acompanhar o dedo/rato.
  // No telemóvel não há hover: a inclinação acontece enquanto se toca.
  const poke = useRef(false);
  const tilt = (e: React.PointerEvent) => {
    if (!tile.current) return;
    if (e.pointerType !== "mouse") {
      // só inclina com o dedo em cima (não durante o deslizar da página)
      if (e.type === "pointerdown") {
        poke.current = true;
        tile.current.classList.add("touching");
      }
      if (!poke.current) return;
    }
    const b = tile.current.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width - 0.5;
    const y = (e.clientY - b.top) / b.height - 0.5;
    tile.current.style.setProperty("--rx", `${(-y * 5).toFixed(2)}deg`);
    tile.current.style.setProperty("--ry", `${(x * 6).toFixed(2)}deg`);
    tile.current.style.setProperty("--mx", `${(x * 100 + 50).toFixed(1)}%`);
    tile.current.style.setProperty("--my", `${(y * 100 + 50).toFixed(1)}%`);
  };
  const untilt = () => {
    poke.current = false;
    tile.current?.classList.remove("touching");
    tile.current?.style.setProperty("--rx", "0deg");
    tile.current?.style.setProperty("--ry", "0deg");
  };

  return (
    <article data-reveal className="card group flex h-full flex-col">
      <div className="relative">
        <div
          ref={tile}
          onPointerDownCapture={tilt}
          onPointerMove={tilt}
          onPointerUp={untilt}
          onPointerCancel={untilt}
          onPointerLeave={untilt}
          className="tilt-card relative aspect-[5/6] w-full rounded-2xl bg-ice-200"
        >
          <div className="absolute inset-[5%]">
            <Turntable
              ref={tt}
              faces={faces}
            mode={stageMode(p)}
              label={`Ver ${fullName(p)}`}
              onTap={() => setOpenId(p.id)}
              onChange={setAngle}
              className="size-full"
              imgClassName="[transition:filter_.3s] group-hover:[filter:drop-shadow(0_20px_22px_rgb(38_8_15/.28))]"
            />
          </div>
          <div
            aria-hidden
            className="sheen pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            style={{ background: "radial-gradient(60% 55% at var(--mx,50%) var(--my,50%), rgb(255 255 255 / .5), transparent 70%)" }}
          />

          {faces.length > 1 && (
            <button
              type="button"
              onClick={() => tt.current?.next()}
              onPointerDown={(e) => e.stopPropagation()}
              aria-label={`Girar ${fullName(p)}`}
              title="Girar"
              className="absolute right-2 top-2 grid size-9 place-items-center rounded-full bg-ice-50/90 text-ink opacity-0 shadow-sm backdrop-blur transition-all duration-300 hover:bg-claret-800 hover:text-ice-50 focus-visible:opacity-100 group-hover:opacity-100 max-md:opacity-100"
            >
              <RotateCcw className="size-4" style={{ transform: `rotate(${angle * (360 / Math.max(1, faces.length))}deg)` }} />
            </button>
          )}

          {faces.length > 1 && (
            <div aria-hidden className="absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-1.5">
              {faces.map((f, i) => (
                <span
                  key={f.src + i}
                  className={`h-1 rounded-full bg-ink/30 transition-all duration-300 ${i === angle ? "w-5 !bg-claret-800" : "w-1.5"}`}
                />
              ))}
            </div>
          )}
        </div>

        {p.sizes.length > 0 && !p.colors.length && (
          <div
            className="quick absolute inset-x-2.5 bottom-2.5 flex flex-wrap gap-1 rounded-[10px] bg-ice-50 p-1.5"
            role="group"
            aria-label={`Adicionar ${fullName(p)}: escolha o tamanho`}
          >
            {p.sizes.map((s) => (
              <button
                key={s}
                type="button"
                aria-label={`Adicionar tamanho ${s}`}
                onClick={() => quick(s)}
                className="tnum h-9 min-w-9 flex-1 rounded-md px-1 text-[0.92rem] font-semibold transition-colors hover:bg-claret-800 hover:text-ice-50"
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-1 items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="wide text-[1rem] leading-snug">
            <button type="button" tabIndex={-1} onClick={() => setOpenId(p.id)} className="text-left">
              {p.title}
            </button>
          </h3>
          <p className="text-[0.94rem] leading-snug opacity-80">{subtitle(p)}</p>
          <p className="tnum mt-1.5 font-semibold">{price(p.price)}</p>
        </div>
        <button
          type="button"
          onClick={() => (direct ? quick() : setOpenId(p.id))}
          aria-label={direct ? `Adicionar ${fullName(p)} ao pedido` : `Escolher opções de ${fullName(p)}`}
          className="grid size-11 shrink-0 place-items-center rounded-[10px] bg-ice-200 transition-all duration-300 hover:-translate-y-0.5 hover:bg-claret-800 hover:text-ice-50 active:translate-y-0 active:scale-95"
        >
          <Plus className="size-5" />
        </button>
      </div>
    </article>
  );
}
