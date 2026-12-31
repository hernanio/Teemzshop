import { motion } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";

/** <dialog> nativo: foco preso, Esc e camada superior de graça. */
export function Modal({ label, onClose, children, side }: { label: string; onClose: () => void; children: ReactNode; side?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    const back = document.activeElement as HTMLElement | null;
    if (!d.open) d.showModal();
    const root = document.documentElement;
    const gap = innerWidth - root.clientWidth;
    root.style.overflow = "hidden";
    document.body.style.paddingRight = gap ? `${gap}px` : "";
    return () => {
      root.style.overflow = "";
      document.body.style.paddingRight = "";
      d.close();
      back?.focus?.({ preventScroll: true });
    };
  }, []);
  const ease = [0.22, 1, 0.36, 1] as const;
  return (
    <motion.dialog ref={ref} aria-label={label} onCancel={(e) => { e.preventDefault(); onClose(); }}
      className="fixed inset-0 m-0 h-dvh w-screen overflow-hidden bg-transparent p-0 text-ink backdrop:bg-transparent">
      <motion.div onClick={onClose} className="absolute inset-0 bg-claret-950/75" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} />
      <motion.div
        initial={side ? { x: "100%" } : { y: "100%" }} animate={side ? { x: 0 } : { y: 0 }} exit={side ? { x: "100%" } : { y: "100%" }}
        transition={{ duration: 0.5, ease }}
        className={side
          ? "absolute inset-y-0 right-0 flex w-full max-w-[500px] flex-col bg-ice-50"
          : "absolute inset-x-0 bottom-0 mx-auto flex max-h-[94dvh] w-full max-w-[1180px] flex-col overflow-hidden rounded-t-2xl bg-ice-50 lg:bottom-auto lg:top-[5dvh] lg:max-h-[90dvh] lg:rounded-2xl"}>
        {children}
      </motion.div>
    </motion.dialog>
  );
}
