import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

interface DivisionPageLoaderProps {
  loading: boolean;
  transitionKey: string;
}

/**
 * Chrome-style thin top viewport progress indicator shown briefly while
 * Cloud, Shop, and Studio routes load in before smoothly revealing.
 */
export function DivisionPageLoader({ loading, transitionKey }: DivisionPageLoaderProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          key={transitionKey}
          aria-hidden="true"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.24, ease: 'easeOut' } }}
          className="fixed top-0 left-0 right-0 z-[90] h-[3px] pointer-events-none overflow-hidden bg-black/[0.06] dark:bg-white/[0.08]"
        >
          <motion.div
            initial={{ scaleX: 0.04 }}
            animate={{ scaleX: [0.04, 0.62, 0.88, 1] }}
            transition={{
              duration: shouldReduceMotion ? 0.14 : 0.54,
              times: [0, 0.35, 0.72, 1],
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative h-full w-full origin-left bg-gradient-to-r from-[#1D4ED8] via-[#3B82F6] to-[#60A5FA] dark:from-[#3B82F6] dark:via-[#60A5FA] dark:to-[#BFDBFE] shadow-[0_0_10px_rgba(59,130,246,0.7)]"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
