import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import type { Face } from "../lib/spin";

export type TurntableHandle = { go: (i: number) => void; next: () => void; prev: () => void };

type Props = {
  faces: Face[];
  /** rótulo acessível do palco */
  label: string;
  className?: string;
  /** profundidade do cilindro, em fração da largura do palco */
  depth?: number;
  /** toque/clique simples (sem arrastar) */
  onTap?: () => void;
  /** milissegundos de inatividade até o objeto começar a rodar sozinho */
  auto?: number;
  /** chips com as vistas, por baixo do palco */
  controls?: boolean;
  /** dica “arraste para girar” */
  hint?: string;
  /** sombra de contacto por baixo */
  shadow?: boolean;
  /** "spin": roda em 3D (recortes). "fade": passa de vista em vista em 2D
   *  (fotografias com fundo, onde o 3D distorcia). Por omissão é escolhido
   *  automaticamente: 3D só quando todas as vistas são recortes. */
  mode?: "spin" | "fade" | "auto";
  imgClassName?: string;
  onChange?: (i: number) => void;
};

const mod = (n: number, m: number) => ((n % m) + m) % m;

/**
 * Palco 3D com inércia: arrasta para girar, solta e ele assenta na vista mais
 * próxima. Com uma só imagem comporta-se como inspeção (inclina e volta).
 */
const SpinStage = forwardRef<TurntableHandle, Props>(function SpinStage(
  { faces, label, className = "", depth = 0.3, onTap, auto = 0, controls = false, hint, shadow = true, imgClassName = "", onChange },
  ref,
) {
  const n = Math.max(1, faces.length);
  const step = n > 1 ? 360 / n : 0;

  const stage = useRef<HTMLDivElement>(null);
  const wheel = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const gloss = useRef<HTMLDivElement>(null);
  const spine = useRef<HTMLSpanElement>(null);
  const faceEls = useRef<(HTMLDivElement | null)[]>([]);
  const st = useRef({
    rot: 0, vel: 0, aim: null as number | null, drag: false, id: -1,
    x0: 0, y0: 0, lastX: 0, lastT: 0, t0: 0, moved: false, raf: 0, tPrev: 0,
    idle: 0, radius: 0, width: 0, visible: true, ready: false,
  });
  const [face, setFace] = useState(0);
  const faceRef = useRef(0);
  const [used, setUsed] = useState(false);
  const [showHint, setShowHint] = useState(true);
  const [held, setHeld] = useState(false);
  const reduced = useRef(false);

  /* ---------- desenho ---------- */
  const layout = useCallback(() => {
    const s = st.current;
    faceEls.current.forEach((el, i) => {
      if (el) el.style.transform = `rotateY(${i * step}deg) translateZ(${s.radius}px)`;
    });
  }, [step]);

  const apply = useCallback(() => {
    const s = st.current;
    const rad = (s.rot * Math.PI) / 180;
    const c = Math.abs(Math.cos(rad));
    if (wheel.current) wheel.current.style.transform = `translateZ(${-s.radius}px) rotateY(${s.rot.toFixed(2)}deg)`;
    if (shade.current) {
      shade.current.style.width = `${44 + 30 * c}%`;
      shade.current.style.opacity = `${0.14 + 0.32 * c}`;
    }
    if (gloss.current) {
      gloss.current.style.setProperty("--sx", `${50 + 46 * Math.sin(rad)}%`);
      gloss.current.style.opacity = `${0.05 + 0.42 * (1 - c)}`;
    }
    if (spine.current) {
      // de perfil a peça é uma tira fina de tecido: evita o “desaparecer”
      const s2 = Math.abs(Math.sin(rad));
      spine.current.style.width = `${Math.max(3, st.current.width * 0.075 * s2)}px`;
      spine.current.style.opacity = `${Math.max(0, (s2 - 0.5) / 0.5) * 0.3}`;
    }

    if (n > 1) {
      const i = mod(Math.round(-s.rot / step), n);
      if (i !== faceRef.current) {
        faceRef.current = i;
        setFace(i);
        onChange?.(i);
      }
    }
  }, [n, step, onChange]);

  /* ---------- física ---------- */
  const run = useCallback(() => {
    const s = st.current;
    if (s.raf || !s.visible || !s.ready) return;
    s.tPrev = performance.now();
    const tick = (now: number) => {
      // o selo do requestAnimationFrame pode ser anterior ao performance.now()
      // de arranque; um dt negativo fazia a mola divergir.
      const dt = Math.min(0.032, Math.max(0.001, (now - s.tPrev) / 1000));
      s.tPrev = now;
      const still = reduced.current;

      if (!s.drag) {
        if (n === 1) {
          s.vel += -s.rot * 70 * dt;
          s.vel *= Math.exp(-dt * 12);
          s.rot += s.vel * dt;
          if (Math.abs(s.rot) < 0.04 && Math.abs(s.vel) < 0.6) { s.rot = 0; s.vel = 0; }
        } else if (s.aim !== null) {
          const d = s.aim - s.rot;
          s.vel += d * 170 * dt;
          s.vel *= Math.exp(-dt * 16);
          s.rot += s.vel * dt;
          if (Math.abs(d) < 0.08 && Math.abs(s.vel) < 0.7) { s.rot = s.aim; s.vel = 0; s.aim = null; }
        } else if (Math.abs(s.vel) > 16) {
          s.rot += s.vel * dt;
          s.vel *= Math.exp(-dt * 2.6);
          s.idle = now;
        } else {
          s.vel = 0;
          if (auto && !still && now - s.idle > auto) {
            s.rot += 11 * dt; // deriva lenta de showroom
          } else if (step) {
            s.aim = Math.round(s.rot / step) * step;
          }
        }
      }
      // rede de segurança: nunca deixar a rotação fugir do intervalo útil
      if (!Number.isFinite(s.rot)) { s.rot = 0; s.vel = 0; s.aim = null; }
      if (Math.abs(s.rot) > 1e5) s.rot = s.rot % 360;
      if (Math.abs(s.vel) > 6000) s.vel = Math.sign(s.vel) * 6000;
      apply();
      const drifting = auto > 0 && !still && !s.drag && s.aim === null && Math.abs(s.vel) <= 16 && now - s.idle > auto;
      const busy =
        s.drag || Math.abs(s.vel) > 0.4 || (s.aim !== null && Math.abs(s.aim - s.rot) > 0.05) ||
        drifting || (n === 1 && Math.abs(s.rot) > 0.04);
      s.raf = busy && s.visible ? requestAnimationFrame(tick) : 0;
    };
    s.raf = requestAnimationFrame(tick);
  }, [apply, auto, n, step]);

  /* ---------- medida / visibilidade ---------- */
  useEffect(() => {
    reduced.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = stage.current;
    if (!el) return;
    const measure = () => {
      st.current.width = el.clientWidth;
      st.current.radius = Math.round(Math.max(14, el.clientWidth * depth));
      layout();
      apply();
      st.current.ready = true;
      run();
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      st.current.visible = e.isIntersecting;
      if (e.isIntersecting) run();
      else { cancelAnimationFrame(st.current.raf); st.current.raf = 0; }
    });
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(st.current.raf);
      st.current.raf = 0;
    };
  }, [apply, depth, layout, run]);

  useEffect(() => {
    st.current.idle = performance.now();
    if (auto) run();
  }, [auto, run]);

  /* entrada suave: a peça chega ligeiramente virada */
  useEffect(() => {
    if (reduced.current || n === 1) return;
    st.current.rot = -22;
    st.current.aim = 0;
    run();
  }, [n, run]);

  /* a dica desaparece sozinha ao fim de alguns segundos */
  useEffect(() => {
    if (!hint) return;
    const t = setTimeout(() => setShowHint(false), 6500);
    return () => clearTimeout(t);
  }, [hint]);

  /* ---------- comandos ---------- */
  const go = useCallback((i: number) => {
    const s = st.current;
    if (n === 1) { s.vel = -140; s.idle = performance.now(); run(); return; }
    const target = -i * step;
    const k = Math.round((s.rot - target) / 360);
    s.aim = target + 360 * k;
    s.vel = 0;
    s.idle = performance.now();
    run();
  }, [n, step, run]);

  useImperativeHandle(ref, () => ({
    go,
    next: () => go(mod(faceRef.current + 1, n)),
    prev: () => go(mod(faceRef.current - 1, n)),
  }), [go, n]);

  /* ---------- ponteiro ---------- */
  const down = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const s = st.current;
    s.drag = true; s.id = e.pointerId; s.moved = false;
    s.x0 = s.lastX = e.clientX; s.y0 = e.clientY;
    s.lastT = s.t0 = e.timeStamp;
    s.vel = 0; s.aim = null; s.idle = performance.now();
    setHeld(true);
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    run();
  };

  const move = (e: React.PointerEvent) => {
    const s = st.current;
    if (!s.drag || e.pointerId !== s.id) return;
    if (!s.moved && Math.abs(e.clientX - s.x0) + Math.abs(e.clientY - s.y0) > 7) {
      s.moved = true;
      setUsed(true);
    }
    if (!s.moved) return;
    const dx = e.clientX - s.lastX;
    const dt = Math.max(1, e.timeStamp - s.lastT);
    const w = stage.current?.clientWidth ?? 300;
    const gain = n === 1 ? 0.3 : Math.min(1.05, Math.max(0.34, 168 / Math.max(120, w)));
    s.vel = s.vel * 0.5 + (dx / dt) * 1000 * gain * 0.5;
    s.rot += dx * gain;
    if (n === 1) s.rot = Math.max(-30, Math.min(30, s.rot));
    s.lastX = e.clientX; s.lastT = e.timeStamp;
    apply();
  };

  const up = (e: React.PointerEvent) => {
    const s = st.current;
    if (!s.drag || e.pointerId !== s.id) return;
    s.drag = false;
    setHeld(false);
    const quick = e.timeStamp - s.t0 < 300;
    if (s.moved) {
      s.vel = Math.max(-1500, Math.min(1500, s.vel * (quick ? 1.3 : 1)));
      s.aim = null;
      s.idle = performance.now();
    } else if (quick) {
      onTap?.();
    }
    run();
  };

  const key = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(mod(faceRef.current + 1, n)); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); go(mod(faceRef.current - 1, n)); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onTap?.(); }
  };

  return (
    <div className={`relative ${className}`}>
      <div
        ref={stage}
        role="button"
        tabIndex={0}
        aria-label={label}
        aria-roledescription={n > 1 ? "peça giratória: arraste ou use as setas" : "peça para inspecionar"}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
        className={`absolute inset-0 [perspective:1500px] [touch-action:pan-y] ${held ? "cursor-grabbing" : "cursor-grab"}`}
      >
        {shadow && (
          <div
            ref={shade}
            aria-hidden
            className="pointer-events-none absolute bottom-[5%] left-1/2 h-[5%] w-[62%] -translate-x-1/2 rounded-[50%] bg-ink/50 blur-[14px] transition-opacity duration-150"
          />
        )}
        <div ref={wheel} className="absolute inset-0 [transform-style:preserve-3d] will-change-transform">
          {faces.map((f, i) => (
            <div
              key={`${f.src}-${i}`}
              ref={(el) => void (faceEls.current[i] = el)}
              className="absolute inset-[2%] [backface-visibility:hidden]"
            >
              <img
                src={f.src}
                alt={i === face ? f.label : ""}
                draggable={false}
                className={`size-full ${f.cut ? "object-contain cut-shadow" : "rounded-2xl object-cover shadow-[0_24px_60px_-20px_rgb(38_8_15/.45)]"} ${imgClassName}`}
              />
            </div>
          ))}
        </div>
        <span
          ref={spine}
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-[7%] bottom-[7%] -translate-x-1/2 rounded-full bg-linear-to-r from-ink/10 via-ink/30 to-ink/10 opacity-0 blur-[0.5px]"
        />
        <div
          ref={gloss}
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-0 mix-blend-soft-light"
          style={{
            background:
              "radial-gradient(48% 62% at var(--sx,50%) 36%, rgb(255 255 255 / .9) 0%, rgb(255 255 255 / .2) 44%, transparent 74%)",
          }}
        />
      </div>

      {hint && n > 1 && !used && showHint && (
        <span className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-ink/80 px-3 py-1.5 text-[0.78rem] font-semibold text-ice-50 backdrop-blur-sm">
          {hint}
        </span>
      )}

      {controls && n > 1 && (
        <div className="absolute inset-x-0 -bottom-12 flex flex-wrap items-center justify-center gap-1.5">
          {faces.map((f, i) => (
            <button
              key={`${f.src}-c`}
              type="button"
              onClick={() => go(i)}
              aria-pressed={i === face}
              className={`min-h-9 rounded-full px-3 text-[0.82rem] font-semibold transition-all duration-300 ${
                i === face ? "bg-claret-800 text-ice-50" : "bg-ice-200 text-ink/70 hover:bg-ice-300"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
});

/* ------------------------------------------------------------------------ *
 * FadeStage — para vistas que são fotografias (sapatilhas, chinelos, chapéus).
 * O giro em 3D distorcia-as: aqui a peça mantém a proporção real e passa de
 * uma vista para a outra com um deslize curto e um leve zoom.
 * ------------------------------------------------------------------------ */
const FadeStage = forwardRef<TurntableHandle, Props>(function FadeStage(
  { faces, label, className = "", onTap, auto = 0, controls = false, hint, imgClassName = "", onChange },
  ref,
) {
  const n = Math.max(1, faces.length);
  const [i, setI] = useState(0);
  const iRef = useRef(0);
  const [dx, setDx] = useState(0);
  const [used, setUsed] = useState(false);
  const [showHint, setShowHint] = useState(true);
  const [held, setHeld] = useState(false);
  const d = useRef({ on: false, id: -1, x0: 0, y0: 0, t0: 0, moved: false });

  const go = useCallback((k: number) => {
    const m = ((k % n) + n) % n;
    iRef.current = m;
    setI(m);
    onChange?.(m);
  }, [n, onChange]);

  useImperativeHandle(ref, () => ({
    go,
    next: () => go(iRef.current + 1),
    prev: () => go(iRef.current - 1),
  }), [go]);

  /* passagem automática, se pedida */
  useEffect(() => {
    if (!auto || n < 2) return;
    const t = setInterval(() => go(iRef.current + 1), auto);
    return () => clearInterval(t);
  }, [auto, go, n]);

  useEffect(() => {
    if (!hint) return;
    const t = setTimeout(() => setShowHint(false), 6500);
    return () => clearTimeout(t);
  }, [hint]);

  const down = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    d.current = { on: true, id: e.pointerId, x0: e.clientX, y0: e.clientY, t0: e.timeStamp, moved: false };
    setHeld(true);
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  };
  const move = (e: React.PointerEvent) => {
    const s = d.current;
    if (!s.on || e.pointerId !== s.id) return;
    const ddx = e.clientX - s.x0, ddy = e.clientY - s.y0;
    if (!s.moved && Math.abs(ddx) + Math.abs(ddy) > 8) { s.moved = true; setUsed(true); }
    if (!s.moved) return;
    setDx(Math.max(-70, Math.min(70, ddx * 0.55)));
  };
  const up = (e: React.PointerEvent) => {
    const s = d.current;
    if (!s.on || e.pointerId !== s.id) return;
    s.on = false;
    setHeld(false);
    const quick = e.timeStamp - s.t0 < 320;
    const far = Math.abs(dx) > 34;
    setDx(0);
    if (far) go(iRef.current + (dx < 0 ? 1 : -1));
    else if (!s.moved && quick) onTap?.();
    d.current.moved = false;
  };
  const key = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(iRef.current + 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); go(iRef.current - 1); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onTap?.(); }
  };

  return (
    <div className={`relative ${className}`}>
      <div
        role="button"
        tabIndex={0}
        aria-label={label}
        aria-roledescription={n > 1 ? "galeria de vistas: arraste ou use as setas" : "peça para inspecionar"}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
        className={`absolute inset-0 overflow-hidden [touch-action:pan-y] ${held ? "cursor-grabbing" : "cursor-grab"}`}
      >
        {faces.map((f, k) => {
          const on = k === i;
          return (
            <img
              key={`${f.src}-${k}`}
              src={f.src}
              alt={on ? f.label : ""}
              draggable={false}
              className={`pointer-events-none absolute inset-0 size-full object-contain transition-[opacity,transform] duration-[520ms] [transition-timing-function:var(--ease-out-quint)] ${
                f.cut ? "cut-shadow" : "mix-blend-multiply"
              } ${imgClassName}`}
              style={{
                opacity: on ? 1 : 0,
                transform: on ? `translateX(${dx}px) scale(${held ? 1.012 : 1})` : `translateX(${dx * 0.4}px) scale(1.03)`,
              }}
            />
          );
        })}
      </div>

      {hint && n > 1 && !used && showHint && (
        <span className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-ink/80 px-3 py-1.5 text-[0.78rem] font-semibold text-ice-50 backdrop-blur-sm">
          {hint}
        </span>
      )}

      {controls && n > 1 && (
        <div className="absolute inset-x-0 -bottom-12 flex flex-wrap items-center justify-center gap-1.5">
          {faces.map((f, k) => (
            <button
              key={`${f.src}-c`}
              type="button"
              onClick={() => go(k)}
              aria-pressed={k === i}
              className={`min-h-9 rounded-full px-3 text-[0.82rem] font-semibold transition-all duration-300 ${
                k === i ? "bg-claret-800 text-ice-50" : "bg-ice-200 text-ink/70 hover:bg-ice-300"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
});

/**
 * Palco de produto. Escolhe sozinho o modo: roda em 3D quando as vistas são
 * recortes com transparência; passa em 2D quando alguma vista é fotografia
 * (o 3D deformava as fotos com fundo — sapatilhas, chinelos, chapéus).
 */
export const Turntable = forwardRef<TurntableHandle, Props>(function Turntable(props, ref) {
  const inner = useRef<TurntableHandle>(null);
  useImperativeHandle(ref, () => ({
    go: (i: number) => inner.current?.go(i),
    next: () => inner.current?.next(),
    prev: () => inner.current?.prev(),
  }), []);
  const mode = props.mode ?? "auto";
  const useSpin = mode === "spin" || (mode === "auto" && props.faces.every((f) => f.cut));
  return useSpin
    ? <SpinStage {...props} ref={inner} />
    : <FadeStage {...props} ref={inner} />;
});
