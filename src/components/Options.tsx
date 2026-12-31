import { Check, Minus, Plus } from "lucide-react";
import type { Product } from "../data/catalog";

export function Sizes({ p, value, onChange, warn }: { p: Product; value?: string; onChange: (s: string) => void; warn?: boolean }) {
  if (!p.sizes.length) return null;
  const label = /^\d/.test(p.sizes[0]) ? "Número" : "Tamanho";
  return (
    <fieldset>
      <legend className="font-semibold">{label}{warn && !value && <span role="alert" className="ml-2 font-medium text-claret-600">Escolha um para continuar</span>}</legend>
      <div className="mt-2.5 flex flex-wrap gap-2">
        {p.sizes.map((s) => (
          <button key={s} type="button" aria-pressed={s === value} onClick={() => onChange(s)}
            className={`tnum h-12 min-w-12 rounded-[10px] px-3 font-semibold transition-colors ${s === value ? "bg-claret-800 text-ice-50" : `bg-white text-ink hover:bg-sky-soft ${warn && !value ? "ring-2 ring-claret-600" : "ring-1 ring-ice-300"}`}`}>{s}</button>
        ))}
      </div>
    </fieldset>
  );
}

export function Colors({ p, value, onChange, warn }: { p: Product; value?: string; onChange: (s: string) => void; warn?: boolean }) {
  if (!p.colors.length) return null;
  return (
    <fieldset>
      <legend className="font-semibold">Cor{value && <span className="font-normal">: {value}</span>}{warn && !value && <span role="alert" className="ml-2 font-medium text-claret-600">Escolha uma para continuar</span>}</legend>
      <div className="mt-2.5 flex flex-wrap gap-2">
        {p.colors.map(([name, hex]) => (
          <button key={name} type="button" aria-label={name} title={name} aria-pressed={name === value} onClick={() => onChange(name)} style={{ background: hex }}
            className={`grid size-12 place-items-center rounded-[10px] ring-offset-2 ring-offset-ice-50 transition-shadow ${name === value ? "ring-2 ring-claret-800" : "ring-1 ring-ice-300 hover:ring-claret-600"}`}>
            {name === value && <Check className="size-5" style={{ color: ["Branco", "Bege", "Cinzento"].includes(name) ? "#26080f" : "#fff" }} />}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function Qty({ value, onChange, min = 1 }: { value: number; onChange: (n: number) => void; min?: number }) {
  return (
    <div className="inline-flex items-center rounded-[10px] bg-white ring-1 ring-ice-300">
      <button type="button" aria-label="Diminuir quantidade" disabled={value <= min} onClick={() => onChange(value - 1)} className="grid size-11 place-items-center disabled:opacity-35"><Minus className="size-4" /></button>
      <span className="tnum min-w-7 text-center font-semibold" aria-live="polite">{value}</span>
      <button type="button" aria-label="Aumentar quantidade" onClick={() => onChange(value + 1)} className="grid size-11 place-items-center"><Plus className="size-4" /></button>
    </div>
  );
}
