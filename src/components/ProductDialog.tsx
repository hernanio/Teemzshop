import { ChevronLeft, ChevronRight, PersonStanding, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { category, fullName, img, imgBody, product, products, sizeToConfirm, subtitle, wa, type Product } from "../data/catalog";
import { CORPO } from "../data/corpo";
import { useStore } from "../lib/store";
import { facesOf, stageMode } from "../lib/spin";
import { WhatsApp } from "./icons";
import { Modal } from "./Modal";
import { Colors, Qty, Sizes } from "./Options";
import { Turntable, type TurntableHandle } from "./Turntable";

export function ProductDialog() {
  const { openId, setOpenId } = useStore();
  return (
    <AnimatePresence>
      {openId !== null && (
        <Modal key="produto" label={fullName(product(openId))} onClose={() => setOpenId(null)}>
          <Detail key={openId} p={product(openId)} />
        </Modal>
      )}
    </AnimatePresence>
  );
}

function Detail({ p }: { p: Product }) {
  const { price, add, setOpenId, setCartOpen } = useStore();
  const [size, setSize] = useState<string>();
  const [color, setColor] = useState<string>();
  const [qty, setQty] = useState(1);
  const [warn, setWarn] = useState(false);
  const [view, setView] = useState(0);
  const [corpo, setCorpo] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const tt = useRef<TurntableHandle>(null);
  const faces = facesOf(p);

  useEffect(() => {
    scroller.current?.scrollTo(0, 0);
    setView(0);
    setCorpo(false);
  }, [p.id]);

  // setas do teclado giram a peça enquanto a ficha está aberta
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const t = e.target as HTMLElement | null;
      if (t && /input|select|textarea/i.test(t.tagName)) return;
      e.preventDefault();
      if (e.key === "ArrowRight") tt.current?.next();
      else tt.current?.prev();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  const [lead, offer] = p.desc.split("\n\n");
  const more = products.filter((o) => o.id !== p.id && (p.team ? o.team === p.team : o.cat === p.cat || (!o.team && !p.team))).slice(0, 5);

  const submit = () => {
    if ((p.sizes.length && !size) || (p.colors.length && !color)) return setWarn(true);
    add(p.id, { size, color, qty });
    setOpenId(null);
    setCartOpen(true);
  };

  return (
    <>
      <button
        type="button"
        autoFocus
        onClick={() => setOpenId(null)}
        aria-label="Fechar"
        className="absolute right-3 top-3 z-20 grid size-11 place-items-center rounded-[10px] bg-ice-50/90 backdrop-blur transition-all hover:rotate-90 hover:bg-claret-800 hover:text-ice-50"
      >
        <X className="size-5" />
      </button>

      <div ref={scroller} className="overflow-y-auto overscroll-contain">
        <div className="grid lg:grid-cols-[1.08fr_1fr]">
          {/* ---------- palco giratório ---------- */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="relative overflow-hidden bg-ice-200 p-4 lg:p-6"
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-70"
              style={{ background: "radial-gradient(70% 60% at 50% 30%, #eef4f7 0%, #d4e0e7 68%, #c2d2dc 100%)" }}
            />
            <div className="relative">
              <div className="relative h-[min(46dvh,420px)] lg:h-[min(60dvh,600px)]">
                {corpo ? (
                  <motion.img
                    key="corpo"
                    src={imgBody(p.id)}
                    alt={`${fullName(p)} vestida num manequim`}
                    initial={{ opacity: 0, scale: 1.02 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0 size-full rounded-2xl object-contain"
                    draggable={false}
                  />
                ) : (
                  <Turntable
                    ref={tt}
                    faces={faces}
                    mode={stageMode(p)}
                    className="size-full"
                    label={`${fullName(p)} — arraste para girar`}
                    auto={6500}
                    depth={faces.length > 1 ? 0.26 : 0.12}
                    onChange={setView}
                    hint={faces.length > 1 ? "Arraste para girar" : undefined}
                    imgClassName="lg:scale-[1.02]"
                  />
                )}
              </div>

              {faces.length > 1 && !corpo && (
                <>
                  <button
                    type="button"
                    onClick={() => tt.current?.prev()}
                    aria-label="Vista anterior"
                    className="absolute left-0 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-ice-50/85 text-ink shadow-sm backdrop-blur transition-all hover:scale-110 hover:bg-claret-800 hover:text-ice-50"
                  >
                    <ChevronLeft className="size-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => tt.current?.next()}
                    aria-label="Vista seguinte"
                    className="absolute right-0 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-ice-50/85 text-ink shadow-sm backdrop-blur transition-all hover:scale-110 hover:bg-claret-800 hover:text-ice-50"
                  >
                    <ChevronRight className="size-5" />
                  </button>
                </>
              )}

              <p className="mt-3 text-center text-[0.86rem] font-semibold tracking-wide uppercase opacity-60" aria-live="polite">
                {corpo ? "No corpo" : faces[view]?.label}
                {faces[view]?.note && <span className="ml-2 normal-case tracking-normal opacity-80">({faces[view].note})</span>}
                {faces.length > 1 && !corpo && <span className="ml-2 opacity-60">{faces.length} vistas</span>}
              </p>

              {faces.length > 1 && (
                <div className="no-bar mt-3 flex justify-center gap-2 overflow-x-auto p-1">
                  {faces.map((o, i) => (
                    <button
                      key={o.src + i}
                      type="button"
                      aria-label={o.label}
                      aria-pressed={i === view}
                      onClick={() => tt.current?.go(i)}
                      className={`size-16 shrink-0 overflow-hidden rounded-[10px] bg-ice-50 transition-all duration-300 ${
                        i === view ? "scale-105 ring-2 ring-claret-800" : "opacity-70 hover:-translate-y-0.5 hover:opacity-100"
                      }`}
                    >
                      <img src={o.thumb} alt="" className={`size-full ${o.cut ? "object-contain p-1" : "object-cover"}`} />
                    </button>
                  ))}
                </div>
              )}

              {CORPO.has(p.id) && (
                <button
                  type="button"
                  onClick={() => setCorpo((v) => !v)}
                  aria-pressed={corpo}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-[10px] border border-claret-800/25 bg-ice-50/90 px-3 py-2.5 text-[0.95rem] font-semibold text-claret-800 transition-colors hover:bg-claret-800 hover:text-ice-50 active:scale-[.995]"
                >
                  <PersonStanding className="size-5" />
                  {corpo ? "Voltar às vistas da peça" : "Ver como fica no meu corpo"}
                </button>
              )}
            </div>
          </motion.div>

          {/* ---------- informação ---------- */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col p-5 sm:p-7 lg:p-9"
          >
            <p>{category(p.cat).name}</p>
            <h2 className="wide mt-1 text-[clamp(1.6rem,2.6vw,2.3rem)] leading-[1.06]">{p.title}</h2>
            {p.detail && <p className="mt-1.5">{subtitle(p)}</p>}
            <p className="wide tnum mt-4 text-[1.6rem] leading-none">{price(p.price)}</p>
            {p.back && <p className="mt-3 inline-flex w-fit items-center gap-2 rounded-full bg-sky-soft/60 px-3 py-1.5 text-[0.85rem] font-semibold">Gire a peça para ver as costas</p>}
            {lead && <p className="mt-5 max-w-[52ch]">{lead}</p>}
            {offer && <p className="mt-4 rounded-[10px] bg-sky-soft px-4 py-3 font-medium">Na compra da sua Adizero, receba 1 par de meias grátis.</p>}
            <div className="mt-6 grid gap-5">
              <Sizes p={p} value={size} onChange={setSize} warn={warn} />
              <Colors p={p} value={color} onChange={setColor} warn={warn} />
              {sizeToConfirm(p) && (
                <p className="rounded-[10px] bg-ice-200 px-4 py-3">
                  Indique {p.title.includes("nfantil") ? "a idade ou o tamanho da criança" : "o tamanho"} nas notas do pedido. A loja confirma pelo WhatsApp.
                </p>
              )}
              <div className="flex flex-wrap items-center gap-3">
                <Qty value={qty} onChange={setQty} />
                <motion.button
                  type="button"
                  onClick={submit}
                  whileTap={{ scale: 0.97 }}
                  className="btn btn-claret flex-1"
                >
                  Adicionar ao pedido
                </motion.button>
              </div>
            </div>
            <a
              href={wa(`Olá Tee Mz! Tenho uma dúvida sobre: ${fullName(p)}.`)}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex min-h-11 items-center gap-2 self-start font-semibold underline underline-offset-4"
            >
              <WhatsApp className="size-4" /> Tirar uma dúvida
            </a>

            {more.length > 0 && (
              <div className="mt-auto pt-7">
                <h3 className="font-semibold">{p.team ? `Mais de ${p.team}` : "Veja também"}</h3>
                <div className="mt-3 grid grid-cols-5 gap-2">
                  {more.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => setOpenId(o.id)}
                      aria-label={fullName(o)}
                      title={fullName(o)}
                      className="aspect-square overflow-hidden rounded-[10px] bg-ice-200 transition-all duration-300 hover:-translate-y-0.5 hover:bg-sky-soft"
                    >
                      <img src={img(o.id)} alt="" className={`size-full ${o.cut ? "object-contain p-1.5" : "object-cover"}`} />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </>
  );
}
