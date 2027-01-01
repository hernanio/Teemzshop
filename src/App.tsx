import { AnimatePresence, motion, MotionConfig, useScroll, useSpring } from "motion/react";
import { useEffect } from "react";
import { CartDrawer } from "./components/CartDrawer";
import { Catalog } from "./components/Catalog";
import { Categories } from "./components/Categories";
import { Clubs } from "./components/Clubs";
import { Delivery } from "./components/Delivery";
import { Footer } from "./components/Footer";
import { Footwear } from "./components/Footwear";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { Mozambique } from "./components/Mozambique";
import { ProductDialog } from "./components/ProductDialog";
import { StoreProvider, useStore } from "./lib/store";
import { installReveal } from "./lib/reveal";

export default function App() {
  useEffect(() => installReveal(), []);
  // avisa o ecrã de arranque (index.html) de que a aplicação está montada
  useEffect(() => {
    (window as Window & { __teemzReady?: boolean }).__teemzReady = true;
  }, []);
  return (
    <MotionConfig>
      <StoreProvider>
        <Progress />
        <Header />
        <main>
          <Hero />
          <Categories />
          <Clubs />
          <Mozambique />
          <Footwear />
          <Catalog />
          <Delivery />
        </main>
        <Footer />
        <ProductDialog />
        <CartDrawer />
        <Notice />
        <div aria-hidden className="grain pointer-events-none fixed inset-0 z-[1] opacity-[0.045]" />
      </StoreProvider>
    </MotionConfig>
  );
}

/** Fio de progresso da leitura, no alto do ecrã. */
function Progress() {
  const { scrollYProgress } = useScroll();
  const x = useSpring(scrollYProgress, { stiffness: 180, damping: 30, mass: 0.4 });
  return (
    <motion.div
      aria-hidden
      style={{ scaleX: x }}
      className="fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-linear-to-r from-sky-soft via-ice-100 to-sky-soft"
    />
  );
}

function Notice() {
  const { notice } = useStore();
  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-5 z-[65] flex justify-center">
      <AnimatePresence>
        {notice && (
          <motion.p
            key={notice}
            initial={{ y: 70, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 90, opacity: 0, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            className="rounded-[10px] bg-claret-950 px-5 py-3.5 font-medium text-ice-50 shadow-[0_20px_40px_-18px_rgb(38_8_15/.7)]"
          >
            {notice}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
