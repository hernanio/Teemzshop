import { MapPin, Phone } from "lucide-react";
import { shop, wa } from "../data/catalog";
import { Facebook, Instagram, TikTok, WhatsApp } from "./icons";

const contacts = [
  { href: wa("Olá Tee Mz!"), label: "WhatsApp", Icon: WhatsApp },
  { href: `tel:+${shop.whatsapp}`, label: shop.phoneLabel, Icon: Phone },
  { href: shop.instagram, label: "@tee__mz", Icon: Instagram },
  { href: shop.tiktok, label: "TikTok", Icon: TikTok },
  { href: shop.facebook, label: "Facebook", Icon: Facebook },
  { href: shop.maps, label: "Localização", Icon: MapPin },
];

export function Footer() {
  const ext = (h: string) => (h.startsWith("tel:") ? {} : { target: "_blank", rel: "noreferrer" });
  return (
    <footer className="on-dark bg-claret-950 text-ice-100">
      <div className="wrap-page flex flex-col gap-12 py-16 lg:flex-row lg:items-center lg:justify-between lg:py-24">
        <div className="flex items-center gap-6 text-sky-soft lg:gap-10">
          <span className="logo-mark h-32 shrink-0 lg:h-56" role="img" aria-label="Emblema Tee Mz" />
          <p className="display text-[clamp(3rem,8.500vw,8.500rem)]">Tee Mz</p>
        </div>
        <ul className="grid grid-cols-2 gap-x-10 gap-y-1">
          {contacts.map(({ href, label, Icon }) => (
            <li key={label}><a href={href} {...ext(href)} className="inline-flex min-h-12 items-center gap-3 text-[1.06rem] font-medium hover:text-sky-soft"><Icon className="size-5" /> {label}</a></li>
          ))}
        </ul>
      </div>
      <div className="wrap-page flex flex-wrap gap-x-7 border-t border-claret-700 py-5 text-[0.96rem]">
        {([[shop.track, "Pesquisar pedido"], [shop.terms, "Termos de utilização"], [shop.privacy, "Privacidade"]] as const).map(([h, l]) => (
          <a key={h} href={h} {...ext(h)} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">{l}</a>
        ))}
      </div>
    </footer>
  );
}
