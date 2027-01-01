/**
 * Revelação ao entrar no ecrã — pensada para TELEMÓVEL.
 *
 * As animações que existiam eram quase todas de "hover": no computador
 * apareciam, no telefone não havia hover nenhum e o site parecia parado.
 * Aqui cada elemento com `data-reveal` entra em cena quando chega ao ecrã,
 * com um pequeno atraso em cascata (--i).
 */
export function installReveal() {
  if (typeof window === "undefined") return () => {};

  const seen = new WeakSet<Element>();
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    },
    { rootMargin: "0px 0px -6% 0px", threshold: 0.08 },
  );

  const scan = () => {
    document.querySelectorAll("[data-reveal]:not(.in)").forEach((el) => {
      if (seen.has(el)) return;
      seen.add(el);
      // cascata: a posição entre os irmãos define o atraso
      const parent = el.parentElement;
      const idx = parent ? Array.prototype.indexOf.call(parent.children, el) : 0;
      (el as HTMLElement).style.setProperty("--i", String(Math.min(idx, 7)));
      io.observe(el);
    });
  };

  scan();
  // a grelha muda com os filtros: reaparecem cartões novos
  const mo = new MutationObserver(() => scan());
  mo.observe(document.body, { childList: true, subtree: true });

  return () => {
    io.disconnect();
    mo.disconnect();
  };
}
