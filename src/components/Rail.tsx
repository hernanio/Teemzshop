import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { fullName, img, product, subtitle } from "../data/catalog";
import { useStore } from "../lib/store";

// Camisas penduradas no varão, escolhidas para contrastarem com a parede bordô.
const LINEUP = [25, 21, 37, 112, 22, 32, 40, 26, 30, 39, 23, 31, 20, 44, 27];
const HOOK = 54;
const MAX = 0.42; // rad

type Body = { a: number; w: number; k: number };

function measure() {
  const h = Math.round(Math.max(230, Math.min(480, innerHeight * 0.46, innerWidth * 0.78)));
  return { h, gap: Math.round(h * 0.86) };
}

export function Rail() {
  const { setOpenId, price } = useStore();
  const [size, setSize] = useState(measure);
  const box = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  const swings = useRef<(HTMLDivElement | null)[]>([]);
  const sim = useRef({
    x: 0, target: 0, v: 0, raf: 0, last: 0, visible: true, moved: false,
    bodies: LINEUP.map((_, i): Body => ({ a: 0, w: 0, k: 24 + ((i * 7) % 5) * 1.6 })),
  });
  const kick = useRef<() => void>(() => {});

  const place = useCallback(() => {
    const s = sim.current;
    const total = LINEUP.length * size.gap;
    const vw = box.current?.clientWidth ?? innerWidth;
    const lead = Math.max(size.gap, (total - vw) / 2);
    LINEUP.forEach((_, i) => {
      const x = ((((i * size.gap + s.x + lead) % total) + total) % total) - lead;
      const el = items.current[i];
      if (el) el.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
      const sw = swings.current[i];
      if (sw) sw.style.transform = `rotate(${s.bodies[i].a.toFixed(4)}rad)`;
    });
  }, [size.gap]);

  useEffect(() => {
    const s = sim.current;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const step = (now: number) => {
      const dt = Math.min(0.032, (now - s.last) / 1000 || 0.016);
      s.last = now;
      const prev = s.x;
      s.x += (s.target - s.x) * (1 - Math.exp(-dt * (still ? 60 : 7.5)));
      const v = (s.x - prev) / dt;
      const acc = Math.max(-9000, Math.min(9000, (v - s.v) / dt));
      s.v = v;
      let energy = Math.abs(s.target - s.x) + Math.abs(v) * 0.05;
      if (!still) {
        for (const b of s.bodies) {
          // Pêndulo amortecido: o cabide acelera, o tecido fica para trás.
          b.w += (-b.k * Math.sin(b.a) - 2.1 * b.w - (acc / size.h) * 0.42 * Math.cos(b.a)) * dt;
          b.a += b.w * dt;
          if (Math.abs(b.a) > MAX) {
            b.a = Math.sign(b.a) * MAX;
            b.w *= -0.25;
          }
          energy += Math.abs(b.a) * 120 + Math.abs(b.w) * 30;
        }
      }
      place();
      if (energy > 0.35 && s.visible) s.raf = requestAnimationFrame(step);
      else s.raf = 0;
    };
    kick.current = () => {
      if (s.raf || !s.visible) return;
      s.last = performance.now();
      s.raf = requestAnimationFrame(step);
    };
    place();
    kick.current();

    const io = new IntersectionObserver(([e]) => {
      s.visible = e.isIntersecting;
      kick.current();
    });
    if (box.current) io.observe(box.current);

    let sy = scrollY;
    const onScroll = () => {
      const d = scrollY - sy;
      sy = scrollY;
      if (still || !s.visible) return;
      s.bodies.forEach((b, i) => (b.w += Math.max(-0.35, Math.min(0.35, d * 0.004)) * (i % 2 ? 1 : 0.75)));
      kick.current();
    };
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(s.raf);
      s.raf = 0;
      io.disconnect();
      removeEventListener("scroll", onScroll);
    };
  }, [place, size.h]);

  // Entrada: as camisas chegam a deslizar pelo varão e param a balançar.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    sim.current.x = 760;
    kick.current();
  }, []);

  useEffect(() => {
    const onResize = () => setSize((o) => {
      const n = measure();
      // Ignora a barra de endereço do telemóvel a aparecer e a desaparecer.
      return Math.abs(n.h - o.h) > 24 || n.gap !== o.gap && innerWidth > 800 ? n : o;
    });
    addEventListener("resize", onResize);
    return () => removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const s = sim.current;
    let id = -1, x0 = 0, last = 0, t = 0, vel = 0, down = false;
    const start = (e: PointerEvent) => {
      if (e.button !== 0) return;
      down = true; id = e.pointerId; x0 = last = e.clientX; t = e.timeStamp; vel = 0; s.moved = false;
    };
    const move = (e: PointerEvent) => {
      if (!down || e.pointerId !== id) return;
      if (!s.moved && Math.abs(e.clientX - x0) > 6) {
        s.moved = true;
        el.setPointerCapture(id);
      }
      if (!s.moved) return;
      const dx = e.clientX - last;
      const dt = Math.max(1, e.timeStamp - t);
      vel = vel * 0.6 + (dx / dt) * 0.4;
      last = e.clientX; t = e.timeStamp;
      s.target += dx;
      kick.current();
    };
    const end = (e: PointerEvent) => {
      if (!down || e.pointerId !== id) return;
      down = false;
      if (s.moved) {
        if (e.timeStamp - t < 80) s.target += vel * 320;
        kick.current();
        setTimeout(() => (s.moved = false), 0);
      }
    };
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      s.target -= e.deltaX;
      kick.current();
    };
    el.addEventListener("pointerdown", start);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
    el.addEventListener("wheel", wheel, { passive: false });
    return () => {
      el.removeEventListener("pointerdown", start);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", end);
      el.removeEventListener("pointercancel", end);
      el.removeEventListener("wheel", wheel);
    };
  }, []);

  const slide = (dir: number) => {
    sim.current.target += dir * size.gap * (innerWidth > 900 ? 2 : 1);
    kick.current();
  };
  const nudge = (i: number) => {
    if (sim.current.moved) return;
    sim.current.bodies[i].w += i % 2 ? 0.9 : -0.9;
    kick.current();
  };
  const reveal = (i: number) => {
    const el = items.current[i];
    const vw = box.current?.clientWidth ?? 0;
    if (!el || !box.current || !el.matches(":focus-visible")) return;
    box.current.scrollLeft = 0;
    const x = new DOMMatrix(el.style.transform).m41;
    if (x < 0) sim.current.target -= x - 24;
    else if (x + size.gap > vw) sim.current.target -= x + size.gap - vw + 24;
    kick.current();
  };

  return (
    <div className="relative">
      <div
        ref={box}
        role="group"
        aria-label="Camisas no varão. Arraste para o lado para ver mais."
        className="relative cursor-grab touch-pan-y select-none overflow-x-clip active:cursor-grabbing"
        style={{ height: size.h + HOOK + 74 }}
      >
        <div aria-hidden className="rail-tube absolute inset-x-[-20px] top-[14px]" />
        {LINEUP.map((id, i) => {
          const p = product(id);
          return (
            <button
              key={id}
              ref={(el) => void (items.current[i] = el)}
              type="button"
              onClick={() => !sim.current.moved && setOpenId(id)}
              onPointerEnter={(e) => e.pointerType === "mouse" && nudge(i)}
              onFocus={() => reveal(i)}
              aria-label={`${fullName(p)}, ${price(p.price)}`}
              className="absolute left-0 top-0 block text-center will-change-transform"
              style={{ width: size.gap }}
            >
              <div ref={(el) => void (swings.current[i] = el)} className="relative will-change-transform" style={{ transformOrigin: "50% 16px" }}>
                <Hanger />
                <div className="relative -mt-[7px] flex justify-center" style={{ height: size.h }}>
                  <img aria-hidden alt="" src={img(id)} draggable={false} className="shirt-shadow absolute h-full w-auto translate-x-[14px] translate-y-[22px]" />
                  <img alt="" src={img(id)} width={p.w} height={p.h} draggable={false} className="relative h-full w-auto max-w-none" />
                </div>
              </div>
              <span className="mt-4 block px-2 text-[0.94rem] leading-tight text-ice-100">
                <span className="wide block truncate">{p.title}</span>
                <span className="block truncate text-sky-soft">{subtitle(p).replace("26/27 ", "")} · {price(p.price)}</span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="wrap-page pointer-events-none absolute inset-x-0 top-1/2 hidden -translate-y-1/2 justify-between md:flex">
        {([[1, "Camisas anteriores", ChevronLeft], [-1, "Mais camisas", ChevronRight]] as const).map(([d, label, Icon]) => (
          <button key={d} type="button" aria-label={label} onClick={() => slide(d)}
            className="pointer-events-auto grid size-12 place-items-center rounded-[10px] bg-claret-950/80 text-ice-50 transition-colors hover:bg-sky-soft hover:text-claret-800">
            <Icon className="size-5" />
          </button>
        ))}
      </div>
    </div>
  );
}

function Hanger() {
  return (
    <svg aria-hidden viewBox="0 0 60 60" width="60" height="60" className="relative mx-auto block" style={{ height: HOOK + 6 }} fill="none">
      <path d="M30 60V36c0-7 9-8 9-18a9.500 9.500 0 0 0-19-1" stroke="#1d050c" strokeOpacity=".45" strokeWidth="4" strokeLinecap="round" transform="translate(3 4)" />
      <path d="M30 60V36c0-7 9-8 9-18a9.500 9.500 0 0 0-19-1" stroke="#c9d8e1" strokeWidth="3.400" strokeLinecap="round" />
      <path d="M29.200 60V36c0-7 9-8 9-18" stroke="#fff" strokeOpacity=".75" strokeWidth="1" strokeLinecap="round" />
    </svg>
  );
}
