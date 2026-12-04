import { Cloud, Palette, ShoppingBag } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { PageRoute } from '../types/navigation';

export type DivisionRouteKey = Extract<PageRoute, 'cloud' | 'shop' | 'studio'>;

interface DivisionPageLoaderProps {
  division: DivisionRouteKey | null;
}

const HELZERX_LOGO_URL = '/assets/aistudio/IMG_20261011_201132-removebg-preview_9b5f47c8.png';

const DIVISION_META: Record<
  DivisionRouteKey,
  {
    title: string;
    subtitle: string;
    icon: typeof Cloud;
  }
> = {
  cloud: {
    title: 'HelzerX Cloud',
    subtitle: 'Loading game nodes, Proxmox tiers, and live pricing',
    icon: Cloud,
  },
  shop: {
    title: 'HelzerX Shop',
    subtitle: 'Loading hardware catalog, accessories, and stock availability',
    icon: ShoppingBag,
  },
  studio: {
    title: 'HelzerX Studio',
    subtitle: 'Loading creative engineering capabilities and client portal',
    icon: Palette,
  },
};

export function DivisionPageLoader({ division }: DivisionPageLoaderProps) {
  const shouldReduceMotion = useReducedMotion();
  const meta = division ? DIVISION_META[division] : null;
  const Icon = meta?.icon;

  return (
    <AnimatePresence>
      {division && meta && Icon && (
        <motion.div
          key={`loader-${division}`}
          role="status"
          aria-live="polite"
          aria-label={`Loading ${meta.title}`}
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={
            shouldReduceMotion
              ? { opacity: 0, transition: { duration: 0.14 } }
              : {
                  opacity: 0,
                  scale: 1.015,
                  transition: { duration: 0.28, ease: [0.16, 1, 0.3, 1] },
                }
          }
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[55] flex items-center justify-center bg-[#F4F4F5]/95 dark:bg-[#09090B]/95 backdrop-blur-xl px-6 select-none"
        >
          {/* Ambient radial studio glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(56% 44% at 50% 42%, rgba(161, 161, 170, 0.14) 0%, transparent 74%)',
            }}
          />

          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8, scale: 0.99 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-[360px] flex flex-col items-center text-center"
          >
            {/* Brand mark + sculpted 3D division emblem */}
            <div className="mb-5 inline-flex items-center gap-2.5 px-4 py-1.5 rounded-xl bg-white border border-black/10 shadow-sm">
              <img
                src={HELZERX_LOGO_URL}
                alt="HelzerX"
                className="h-5 w-auto object-contain"
              />
              <span className="text-sm font-extrabold tracking-tight text-[#0A0A0B]">
                helzerx.
              </span>
            </div>

            <div className="w-16 h-16 rounded-2xl bg-[#0A0A0B] dark:bg-white text-white dark:text-[#0A0A0B] flex items-center justify-center shadow-[0_18px_36px_-10px_rgba(10,10,14,0.35)] dark:shadow-[0_18px_36px_-10px_rgba(0,0,0,0.85)] border border-white/15 dark:border-black/10">
              <Icon className="w-7 h-7" />
            </div>

            <h2 className="mt-5 text-2xl font-extrabold tracking-tight text-[#0A0A0B] dark:text-white">
              {meta.title}
            </h2>
            <p className="mt-1.5 text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed max-w-[34ch]">
              {meta.subtitle}
            </p>

            {/* Clean architectural progress bar */}
            <div className="mt-6 w-56 h-[3px] rounded-full bg-black/[0.1] dark:bg-white/[0.12] overflow-hidden">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{
                  duration: shouldReduceMotion ? 0.12 : 0.62,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="h-full w-full origin-left rounded-full bg-[#0A0A0B] dark:bg-white"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
