import { ArrowLeft, Trash2, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { fullName, img, product, sizeToConfirm, wa, zones } from "../data/catalog";
import { money, useStore } from "../lib/store";
import { WhatsApp } from "./icons";
import { Modal } from "./Modal";
import { Qty } from "./Options";

export function CartDrawer() {
  const { cartOpen, setCartOpen } = useStore();
  return (
    <AnimatePresence>
      {cartOpen && (
        <Modal key="pedido" side label="O seu pedido" onClose={() => setCartOpen(false)}><Cart /></Modal>
      )}
    </AnimatePresence>
  );
}

type Form = { name: string; mode: "entrega" | "levantar"; address: string; when: string; notes: string };

/** Hora local mínima (a loja pede 60 minutos de antecedência). */
const minWhen = () => {
  const d = new Date(Date.now() + 60 * 60_000);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
};

function Cart() {
  const { lines, count, subtotal, price, currency, setQty, clear, setCartOpen, zone, setZone, browse } = useStore();
  const [step, setStep] = useState<"lista" | "dados">("lista");
  const [form, setForm] = useState<Form>({ name: "", mode: "entrega", address: "", when: "", notes: "" });
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState(false);
  const up = (f: Partial<Form>) => setForm((s) => ({ ...s, ...f }));

  const z = zones.find((o) => o.name === zone);
  const fee = form.mode === "entrega" ? (z?.fee ?? 0) : 0;
  const total = subtotal + fee;
  const err = {
    name: !form.name.trim() ? "Escreva o seu nome" : "",
    zone: form.mode === "entrega" && !z ? "Escolha a zona de entrega" : "",
    address: form.mode === "entrega" && !form.address.trim() ? "Escreva a morada ou uma referência" : "",
    when: form.when && form.when < minWhen() ? "Escolha uma hora com pelo menos 60 minutos de antecedência" : "",
  };
  const bad = Object.values(err).some(Boolean);

  const message = [
    "Olá Tee Mz! Quero fazer este pedido:",
    "",
    ...lines.map((l) => {
      const p = product(l.id);
      const o = [l.size && `${/^\d/.test(l.size) ? "nº" : "tam."} ${l.size}`, l.color].filter(Boolean).join(", ");
      return `${l.qty}x ${fullName(p)}${o ? ` (${o})` : ""}: ${money(p.price * l.qty)}`;
    }),
    "",
    `Subtotal: ${money(subtotal)}`,
    form.mode === "entrega" ? `Entrega em ${z?.name}: ${money(fee)}` : "Levantamento na loja",
    `Total: ${money(total)}`,
    "",
    `Nome: ${form.name.trim()}`,
    form.mode === "entrega" && `Morada: ${form.address.trim()}`,
    form.when && `Para: ${new Date(form.when).toLocaleString("pt-PT", { dateStyle: "short", timeStyle: "short" })}`,
    form.notes.trim() && `Notas: ${form.notes.trim()}`,
  ].filter((l) => l !== false && l !== undefined).join("\n").replace(/\n{3,}/g, "\n\n").trim();

  const E = ({ id, t }: { id: string; t: string }) => (tried && t ? <span id={id} className="mt-1 block font-medium text-claret-600">{t}</span> : null);

  return (
    <>
      <div className="flex min-h-16 items-center gap-2 border-b border-ice-200 pl-3 pr-3">
        {step === "dados" && <button type="button" aria-label="Voltar aos artigos" onClick={() => setStep("lista")} className="grid size-11 place-items-center rounded-[10px] hover:bg-ice-200"><ArrowLeft className="size-5" /></button>}
        <h2 className="wide pl-2 text-[1.3rem]">{step === "lista" ? "O seu pedido" : "Entrega e contacto"}</h2>
        <button type="button" autoFocus aria-label="Fechar pedido" onClick={() => setCartOpen(false)} className="ml-auto grid size-11 place-items-center rounded-[10px] hover:bg-ice-200"><X className="size-5" /></button>
      </div>

      {count === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 px-8 text-center">
          <div className="mb-3 flex items-end">
            <img src={img(25)} alt="" className="w-24 -rotate-12" /><img src={img(37)} alt="" className="-mx-6 w-28" /><img src={img(40)} alt="" className="w-24 rotate-12" />
          </div>
          <p className="wide text-[1.4rem]">Ainda não escolheu nada</p>
          <p>Toque numa peça, escolha o tamanho e ela aparece aqui.</p>
          <button type="button" className="btn btn-claret mt-4" onClick={() => { setCartOpen(false); browse({}); }}>Ver a loja</button>
        </div>
      ) : step === "lista" ? (
        <>
          <ul className="flex-1 overflow-y-auto overscroll-contain px-5">
            <AnimatePresence initial={false}>
              {lines.map((l) => {
                const p = product(l.id);
                return (
                  <motion.li key={l.key} layout initial={{ opacity: 0, x: 28 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden border-b border-ice-200">
                    <div className="flex gap-4 py-4">
                      <div className="h-28 w-24 shrink-0 overflow-hidden rounded-[10px] bg-ice-200"><img src={img(l.id)} alt="" className={`size-full ${p.cut ? "object-contain p-2" : "object-cover"}`} /></div>
                      <div className="min-w-0 flex-1">
                        <p className="wide leading-snug">{fullName(p)}</p>
                        <p className="text-[0.95rem]">{[l.size && `${/^\d/.test(l.size) ? "Número" : "Tamanho"} ${l.size}`, l.color].filter(Boolean).join(", ") || (sizeToConfirm(p) ? "Tamanho a confirmar" : "")}</p>
                        <div className="mt-2.5 flex items-center gap-1.5">
                          <Qty value={l.qty} onChange={(n) => setQty(l.key, n)} />
                          <button type="button" aria-label={`Remover ${fullName(p)}`} onClick={() => setQty(l.key, 0)} className="grid size-11 place-items-center rounded-[10px] hover:bg-ice-200"><Trash2 className="size-4.5" /></button>
                          <span className="tnum ml-auto font-semibold">{price(p.price * l.qty)}</span>
                        </div>
                      </div>
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
          <div className="border-t border-ice-200 p-5">
            <p className="flex items-baseline justify-between"><span>Subtotal</span><span className="wide tnum text-[1.5rem]">{price(subtotal)}</span></p>
            <button type="button" onClick={() => setStep("dados")} className="btn btn-claret mt-4 w-full">Continuar para a entrega</button>
          </div>
        </>
      ) : (
        <>
          <div className="flex-1 space-y-6 overflow-y-auto overscroll-contain p-5">
            <label className="block"><span className="mb-1.5 block font-semibold">Nome</span>
              <input className="field" autoComplete="name" value={form.name} aria-invalid={tried && !!err.name} aria-describedby="e-nome" onChange={(e) => up({ name: e.target.value })} /><E id="e-nome" t={err.name} /></label>

            <fieldset>
              <legend className="mb-1.5 font-semibold">Como quer receber?</legend>
              <div className="grid grid-cols-2 gap-2">
                {([["entrega", "Entrega"], ["levantar", "Levantar na loja"]] as const).map(([m, t]) => (
                  <button key={m} type="button" aria-pressed={form.mode === m} onClick={() => up({ mode: m })} className={`min-h-12 rounded-[10px] px-3 font-semibold transition-colors ${form.mode === m ? "bg-claret-800 text-ice-50" : "bg-ice-200 hover:bg-ice-300"}`}>{t}</button>
                ))}
              </div>
            </fieldset>

            {form.mode === "entrega" && (
              <>
                <fieldset>
                  <legend className="mb-1.5 font-semibold">Zona</legend>
                  <div className="grid gap-2">
                    {zones.map((o) => (
                      <label key={o.name} className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-[10px] px-4 transition-colors ${zone === o.name ? "bg-sky-soft" : "bg-ice-200 hover:bg-ice-300"}`}>
                        <input type="radio" name="zona" checked={zone === o.name} onChange={() => setZone(o.name)} className="size-4 accent-[#43101f]" />
                        <span className="font-medium">{o.name}</span><span className="tnum ml-auto">{price(o.fee)}</span>
                      </label>
                    ))}
                  </div>
                  <E id="e-zona" t={err.zone} />
                </fieldset>
                <label className="block"><span className="mb-1.5 block font-semibold">Morada</span>
                  <input className="field" autoComplete="street-address" placeholder="Bairro, rua, número ou referência" value={form.address} aria-invalid={tried && !!err.address} aria-describedby="e-morada" onChange={(e) => up({ address: e.target.value })} /><E id="e-morada" t={err.address} /></label>
              </>
            )}

            <label className="block"><span className="mb-1.5 block font-semibold">Data e hora <span className="font-normal">(opcional)</span></span>
              <input type="datetime-local" className="field" min={minWhen()} value={form.when} aria-describedby="e-hora" onChange={(e) => up({ when: e.target.value })} /><E id="e-hora" t={err.when} /></label>
            <label className="block"><span className="mb-1.5 block font-semibold">Notas <span className="font-normal">(opcional)</span></span>
              <textarea rows={3} className="field" placeholder="Tamanho do kit infantil, cupão, outra indicação" value={form.notes} onChange={(e) => up({ notes: e.target.value })} /></label>
          </div>

          <div className="border-t border-ice-200 p-5">
            <p className="flex justify-between"><span>Entrega</span><span className="tnum">{form.mode === "levantar" ? "Sem taxa" : z ? price(fee) : "Escolha a zona"}</span></p>
            <p className="mt-1 flex items-baseline justify-between"><span>Total</span><span className="wide tnum text-[1.5rem]">{price(total)}</span></p>
            {currency !== "MT" && <p className="text-[0.94rem]">Valor aproximado. O pedido segue em meticais: {money(total)}.</p>}
            <a href={wa(message)} target="_blank" rel="noreferrer" className="btn btn-claret mt-4 w-full"
              onClick={(e) => { if (bad) { e.preventDefault(); setTried(true); } else setSent(true); }}>
              <WhatsApp className="size-5" /> Enviar pelo WhatsApp</a>
            <p role="status" className="mt-2 text-center text-[0.95rem]">
              {tried && bad ? "Falta preencher os campos assinalados." : sent ? <>Confirme o envio na conversa do WhatsApp. <button type="button" onClick={clear} className="min-h-11 font-semibold underline underline-offset-4">Esvaziar pedido</button></> : "A loja confirma o pedido na conversa."}
            </p>
          </div>
        </>
      )}
    </>
  );
}
