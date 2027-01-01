import raw from "./catalog.json";

export type Product = {
  id: number;
  cat: number;
  sub: string;
  title: string;
  detail: string;
  price: number;
  team: string | null;
  sizes: string[];
  colors: [string, string][];
  /** true: peça recortada (fundo transparente); false: fotografia inteira */
  cut: boolean;
  w: number;
  h: number;
  back: boolean;
  /** costas reconstruídas por IA (não é fotografia da loja) */
  backGen?: boolean;
  gallery: number[];
  desc: string;
};
export type Category = { id: number; name: string; count: number };

export const products = raw.products as unknown as Product[];
export const categories = raw.categories as Category[];
export const clubs = raw.clubs;
export const nations = raw.nations;

export const CAT = {
  longa: 43, curta: 23, chapeus: 28, chinelos: 37, chuteiras: 32, cropped: 24,
  treino: 65, fato: 36, infantil: 33, meias: 63, sapatilhas: 27,
} as const;

const byId = new Map(products.map((p) => [p.id, p]));
export const product = (id: number) => byId.get(id)!;
export const category = (id: number) => categories.find((c) => c.id === id)!;

export const img = (id: number) => `/img/${id}.webp`;
export const imgLarge = (id: number) => `/img/${id}-l.webp`;
export const imgBack = (id: number) => `/img/${id}-b.webp`;
export const imgGallery = (id: number, k: number) => `/img/${id}-g${k}.webp`;
/** fotografia da peça vestida num manequim (ver no corpo) */
export const imgBody = (id: number) => `/img/${id}-m.webp`;

/** Linha secundária: distingue manga curta de manga comprida, que na loja têm o mesmo nome. */
export const subtitle = (p: Product) => {
  if (p.cat === CAT.longa) return `${p.detail}, manga comprida`;
  return p.detail || category(p.cat).name;
};
export const fullName = (p: Product) =>
  [p.title, p.detail].filter(Boolean).join(" ") + (p.cat === CAT.longa ? " (manga comprida)" : "");

/** Peças que a loja vende sem tamanho definido no catálogo. */
export const sizeToConfirm = (p: Product) => p.cat === CAT.cropped || p.cat === CAT.infantil;

export const shop = {
  whatsapp: "258842905016",
  phoneLabel: "+258 84 290 5016",
  instagram: "https://instagram.com/tee__mz",
  facebook: "https://www.facebook.com/p/Tee-mz-61594180773301/",
  tiktok: "https://www.tiktok.com/@tee__mz",
  maps: "https://maps.app.goo.gl/KW9UhvuHG5aTaech6",
  track: "https://app.atalhotap.com/teemz/pesquisar-pedido",
  terms: "https://app.atalhotap.com/teemz/termos",
  privacy: "https://app.atalhotap.com/teemz/privacidade",
};
export const wa = (text: string) => `https://wa.me/${shop.whatsapp}?text=${encodeURIComponent(text)}`;

export const zones = [
  { name: "Dentro da Cidade", fee: 150 },
  { name: "Matola", fee: 200 },
  { name: "Marracuene", fee: 300 },
  { name: "Boane", fee: 300 },
];
