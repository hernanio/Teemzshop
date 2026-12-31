/** Faz a peça voar da vitrine até ao botão do pedido. */
export function flyToCart(from: Element | null | undefined) {
  const target = document.getElementById("botao-pedido");
  const src = from?.querySelector("img") ?? (from instanceof HTMLImageElement ? from : null);
  if (!target || !src || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const a = src.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const el = document.createElement("img");
  el.src = src.currentSrc || src.src;
  el.alt = "";
  Object.assign(el.style, {
    position: "fixed", left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`,
    objectFit: "contain", zIndex: "80", pointerEvents: "none",
  });
  document.body.appendChild(el);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const anim = el.animate(
    [
      { transform: "none", opacity: 1 },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.7 - 60}px) scale(.55) rotate(-10deg)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(.06) rotate(8deg)`, opacity: 0.5 },
    ],
    { duration: 780, easing: "cubic-bezier(.5,0,.2,1)" },
  );
  anim.onfinish = () => {
    el.remove();
    target.animate([{ transform: "scale(1)" }, { transform: "scale(1.12)" }, { transform: "scale(1)" }], { duration: 320, easing: "ease-out" });
  };
}
