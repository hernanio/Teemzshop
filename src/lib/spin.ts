import { CAT, img, imgBack, imgGallery, imgLarge, type Product } from "../data/catalog";

export type FaceKind = "frente" | "costas" | "foto";
export type Face = {
  /** imagem grande, usada no palco */
  src: string;
  /** miniatura */
  thumb: string;
  /** etiqueta curta mostrada por baixo do palco */
  label: string;
  kind: FaceKind;
  /** peça recortada (fundo transparente) */
  cut: boolean;
  /** aviso honesto quando a vista não é uma fotografia da loja */
  note?: string;
};

/**
 * Todas as vistas reais que a loja tem de uma peça, pela ordem em que giram:
 * frente → fotografias → costas. Nunca inventamos imagens: o que não existe
 * não aparece, e o palco adapta-se ao número de vistas disponíveis.
 */
export function facesOf(p: Product): Face[] {
  const out: Face[] = [];
  if (!p.cut) {
    out.push({ src: imgLarge(p.id), thumb: img(p.id), label: "Fotografia", kind: "foto", cut: false });
    p.gallery.forEach((k) =>
      out.push({
        src: imgGallery(p.id, k),
        thumb: imgGallery(p.id, k),
        label: `Fotografia ${k + 1}`,
        kind: "foto",
        cut: (p as Product & { galCut?: boolean }).galCut === true,
      }),
    );
    return out;
  }

  out.push({ src: imgLarge(p.id), thumb: img(p.id), label: "Frente", kind: "frente", cut: true });

  // g0 é a fotografia que deu origem ao recorte da frente; g1, a das costas.
  const skip = new Set<number>([0]);
  if (p.back) skip.add(1);

  p.gallery
    .filter((k) => !skip.has(k))
    .forEach((k) =>
      out.push({
        src: imgGallery(p.id, k),
        thumb: imgGallery(p.id, k),
        label: "Detalhe",
        kind: "foto",
        // galCut: as fotografias da galeria já foram recortadas (fundo removido)
        cut: (p as Product & { galCut?: boolean }).galCut === true,
      }),
    );

  if (p.back)
    out.push({
      src: imgBack(p.id),
      thumb: imgBack(p.id),
      label: "Costas",
      kind: "costas",
      cut: true,
      note: p.backGen ? "vista ilustrativa" : undefined,
    });
  return out;
}

/**
 * Frente e costas apenas — é o que faz um meio-giro de 180° verdadeiro nos
 * cartões e nos palcos pequenos. Se não houver costas, usa a 1.ª fotografia.
 */
export function flipFaces(p: Product): Face[] {
  const all = facesOf(p);
  const front = all.find((f) => f.kind === "frente") ?? all[0];
  const back = all.find((f) => f.kind === "costas") ?? all.find((f) => f.kind === "foto");
  return [front, back].filter(Boolean) as Face[];
}

/** Peças de vestir que fazem sentido girar (têm mais do que uma vista). */
export const spinable = (p: Product) => p.back || p.gallery.length > 1 || !p.cut;

export const isShirt = (p: Product) =>
  [CAT.curta, CAT.longa, CAT.cropped, CAT.infantil, CAT.treino, CAT.fato, CAT.meias, CAT.chapeus].includes(
    p.cat as never,
  );

/** Categorias cujas vistas são fotografias de produto (calçado, chapéus, meias):
 *  giram mal em 3D — mostram-se em passagem 2D, sem deformar. */
export const PHOTO_CATS = new Set<number>([27, 37, 32, 28, 63]);

/** Modo de palco adequado a cada peça: recortes giram em 3D (é o efeito da
 *  loja), fotografias com fundo passam em 2D para não deformarem. */
export const stageMode = (p: Product): "spin" | "fade" =>
  p.cut && !PHOTO_CATS.has(p.cat) ? "spin" : "fade";
