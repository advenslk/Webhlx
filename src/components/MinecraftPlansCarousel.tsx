import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { KeyboardEvent, PointerEvent, ReactNode, useEffect, useRef, useState } from 'react';
import gameBannerMinecraftImg from '../assets/images/game_banner_minecraft_1795968779807.jpg';
import { Surface3D } from './Surface3D';

export interface ShowcasePlanItem {
  id: string;
  name: string;
  category: string;
  cpu: string;
  ram_gb: number;
  storage_gb: number;
  network: string;
  price_monthly_usd: number;
  hzl_cost: number;
  location: string;
  features_json: string;
}

export interface GameShowcaseTheme {
  ariaLabel: string;
  eyebrow: string;
  headlinePrefix: string;
  headlineHighlight: string;
  subtitle: string;
  backdropSrc: string;
  backdropPosition?: string;
  fallbackGradient: string;
  radialGlow: string;
  accentTextClass: string;
  accentBgClass: string;
  accentHoverTextClass: string;
  ringFocusClass: string;
  prevAriaLabel: string;
  nextAriaLabel: string;
  tablistAriaLabel: string;
}

export const DEFAULT_GAME_SHOWCASE_THEME: GameShowcaseTheme = {
  ariaLabel: 'Minecraft server hosting plan showcase',
  eyebrow: 'Minecraft hosting',
  headlinePrefix: 'Power Your',
  headlineHighlight: 'Minecraft.',
  subtitle:
    'High-clock HXC servers from 2 GB to 64 GB RAM, tuned for lag-free survival and modpacks.',
  backdropSrc: gameBannerMinecraftImg,
  backdropPosition: 'object-center',
  fallbackGradient: 'from-[#172116] via-[#0B0E11] to-[#080A0C]',
  radialGlow:
    'radial-gradient(62% 52% at 22% 18%, rgba(245, 180, 62, 0.14) 0%, transparent 72%)',
  accentTextClass: 'text-amber-300',
  accentBgClass: 'bg-amber-300',
  accentHoverTextClass: 'hover:text-amber-200',
  ringFocusClass: 'focus-visible:ring-amber-300',
  prevAriaLabel: 'Previous Minecraft plan',
  nextAriaLabel: 'Next Minecraft plan',
  tablistAriaLabel: 'Select Minecraft tier',
};

interface GamePlansCarouselProps {
  plans: ShowcasePlanItem[];
  planBanners: Record<string, string>;
  formatPrice: (usd: number) => string;
  onBuyPlan: (planId: string) => void;
  onAskAdvice: () => void;
  renderSaleTag?: () => ReactNode;
  theme?: GameShowcaseTheme;
}

export function GamePlansCarousel({
  plans,
  planBanners,
  formatPrice,
  onBuyPlan,
  onAskAdvice,
  renderSaleTag,
  theme = DEFAULT_GAME_SHOWCASE_THEME,
}: GamePlansCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const swipeOriginRef = useRef<{ x: number; y: number } | null>(null);
  const suppressClickRef = useRef(false);

  useEffect(() => {
    setActiveIndex((prev) => {
      if (plans.length === 0) return 0;
      return Math.min(prev, plans.length - 1);
    });
  }, [plans.length]);

  if (plans.length === 0) return null;

  const paidPlans = plans.filter((p) => p.price_monthly_usd > 0);
  const lowestPrice =
    paidPlans.length > 0 ? Math.min(...paidPlans.map((p) => p.price_monthly_usd)) : 0;

  const goPrev = () => setActiveIndex((prev) => Math.max(0, prev - 1));
  const goNext = () => setActiveIndex((prev) => Math.min(plans.length - 1, prev + 1));

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    }
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    swipeOriginRef.current = { x: e.clientX, y: e.clientY };
    suppressClickRef.current = false;
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const origin = swipeOriginRef.current;
    swipeOriginRef.current = null;
    if (!origin) return;

    const dx = e.clientX - origin.x;
    const dy = e.clientY - origin.y;
    if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.15) {
      suppressClickRef.current = true;
      if (dx < 0) goNext();
      else goPrev();
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 120);
    }
  };

  return (
    <section
      aria-label={theme.ariaLabel}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className={`relative rounded-[28px] overflow-hidden border border-black/15 dark:border-white/[0.12] bg-[#0B0D0F] shadow-[0_32px_90px_-20px_rgba(0,0,0,0.68)] focus-visible:outline-none focus-visible:ring-2 ${theme.ringFocusClass}`}
    >
      {/* Full-bleed atmospheric game backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className={`absolute inset-0 bg-gradient-to-br ${theme.fallbackGradient}`} />
        <img
          src={theme.backdropSrc}
          alt=""
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className={`w-full h-full object-cover ${theme.backdropPosition || 'object-center'} opacity-80 scale-[1.02]`}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#07090B]/74 via-[#090B0E]/42 to-[#060709]/88" />
        <div
          className="absolute inset-0"
          style={{
            background: theme.radialGlow,
          }}
        />
      </div>

      {/* Showcase top bar */}
      <div className="relative z-20 px-6 pt-7 sm:px-9 sm:pt-9 flex flex-col md:flex-row md:items-start justify-between gap-6 drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
        <div className="space-y-1.5 max-w-xl">
          <div className={`text-xs font-semibold tracking-wide ${theme.accentTextClass}`}>
            {theme.eyebrow}
          </div>
          <h3 className="text-[clamp(1.75rem,3.4vw,2.65rem)] font-extrabold tracking-tight leading-[1.08] text-white">
            {theme.headlinePrefix}{' '}
            <span className={theme.accentTextClass}>{theme.headlineHighlight}</span>
          </h3>
          <p className="text-xs sm:text-sm text-neutral-200 leading-relaxed">
            {theme.subtitle}
          </p>
          <div className="pt-2 text-xs font-semibold tabular-nums text-neutral-300">
            <span className="text-white font-bold">{activeIndex + 1}</span>
            <span className="mx-1">/</span>
            <span>{plans.length}</span>
          </div>
        </div>

        <div className="flex md:flex-col items-center md:items-end justify-between gap-4 shrink-0">
          {lowestPrice > 0 && (
            <div className="text-left md:text-right">
              <div className="text-[11px] font-medium text-neutral-200">Starting at</div>
              <div className="mt-0.5 flex items-baseline gap-1.5 tabular-nums">
                <span className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                  {formatPrice(lowestPrice)}
                </span>
                <span className="text-xs text-neutral-200">/ month</span>
              </div>
            </div>
          )}

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={goPrev}
              disabled={activeIndex === 0}
              aria-label={theme.prevAriaLabel}
              className={`w-10 h-10 rounded-full border border-white/20 bg-white/[0.08] text-white flex items-center justify-center backdrop-blur-md transition-all duration-150 hover:bg-white/[0.18] hover:border-white/40 active:scale-95 disabled:opacity-35 disabled:pointer-events-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${theme.ringFocusClass}`}
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              disabled={activeIndex === plans.length - 1}
              aria-label={theme.nextAriaLabel}
              className={`w-10 h-10 rounded-full border border-white/20 bg-white/[0.08] text-white flex items-center justify-center backdrop-blur-md transition-all duration-150 hover:bg-white/[0.18] hover:border-white/40 active:scale-95 disabled:opacity-35 disabled:pointer-events-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${theme.ringFocusClass}`}
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal center-focus card stage keeping existing HelzerX cards intact */}
      <div
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          swipeOriginRef.current = null;
        }}
        className="helzerx-mc-carousel-stage relative z-10 w-full overflow-x-clip pt-6 pb-7 select-none touch-pan-y"
      >
        <div
          className="relative left-1/2 flex items-stretch gap-[var(--mc-card-gap)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform"
          style={{
            transform: `translate3d(calc(-1 * (var(--mc-card-w) / 2 + ${activeIndex} * (var(--mc-card-w) + var(--mc-card-gap)))), 0, 0)`,
          }}
        >
          {plans.map((plan, idx) => {
            let features: string[] = [];
            try {
              features = JSON.parse(plan.features_json || '[]');
            } catch {
              features = [];
            }

            const isMinecraftPlan = plan.category === 'Minecraft';
            const isRustPlan = plan.category === 'Rust';
            const bannerSrc = planBanners[plan.id] || planBanners[plan.name];
            const displayCategory = isMinecraftPlan
              ? 'Game Servers · Minecraft'
              : isRustPlan
                ? 'Game Servers · Rust'
                : plan.category;
            const absOffset = Math.abs(idx - activeIndex);
            const isActive = absOffset === 0;
            const isAdjacent = absOffset === 1;

            return (
              <div
                key={plan.id}
                aria-hidden={absOffset > 1}
                onClickCapture={(e) => {
                  if (suppressClickRef.current) {
                    e.preventDefault();
                    e.stopPropagation();
                    return;
                  }
                  if (!isActive) {
                    e.preventDefault();
                    e.stopPropagation();
                    setActiveIndex(idx);
                  }
                }}
                className={`relative group/mc-card w-[var(--mc-card-w)] shrink-0 transition-[transform,opacity,filter] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isActive
                    ? 'scale-100 opacity-100 z-20'
                    : isAdjacent
                      ? 'scale-[0.88] opacity-55 hover:opacity-80 z-10 cursor-pointer'
                      : 'scale-[0.78] opacity-0 pointer-events-none z-0'
                }`}
              >
                {isMinecraftPlan && renderSaleTag?.()}
                <Surface3D
                  intensity={14}
                  variant="light"
                  animateEntrance={false}
                  className={`h-full ${isActive ? 'ring-1 ring-white/25' : ''}`}
                >
                  <article className="h-full flex flex-col">
                    {bannerSrc && (
                      <div
                        className={`relative w-full overflow-hidden border-b border-black/[0.08] dark:border-white/[0.1] bg-[#141418] shrink-0 ${
                          isRustPlan ? 'aspect-[12/5]' : 'h-44 sm:h-48'
                        }`}
                      >
                        <img
                          src={bannerSrc}
                          alt={`${plan.name} ${isRustPlan ? 'Rust' : isMinecraftPlan ? 'Minecraft' : 'Game'} Server Hosting Banner`}
                          loading="lazy"
                          decoding="async"
                          draggable={false}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/mc-card:scale-[1.04]"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/35 to-transparent"
                        />
                      </div>
                    )}

                    <div className="flex-1 flex flex-col justify-between p-6 sm:p-7">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-neutral-600 dark:text-neutral-400">
                            {displayCategory}
                          </span>
                          <span className="text-neutral-500 dark:text-neutral-400 truncate">
                            {plan.location}
                          </span>
                        </div>
                        <h4 className="mt-2 text-xl font-bold text-[#0A0A0B] dark:text-[#F4F4F5]">
                          {plan.name}
                        </h4>
                        <div className="mt-3 flex items-baseline gap-2">
                          <span className="text-3xl font-extrabold tabular-nums tracking-tight text-[#0A0A0B] dark:text-white">
                            {formatPrice(plan.price_monthly_usd)}
                          </span>
                          <span className="text-xs text-neutral-600 dark:text-neutral-400">
                            / month · {plan.hzl_cost} HZL
                          </span>
                        </div>

                        <div className="mt-4 pt-4 border-t border-black/[0.08] dark:border-white/[0.1] grid grid-cols-2 gap-2 text-xs tabular-nums font-medium text-neutral-700 dark:text-neutral-300">
                          <div>{plan.ram_gb} GB RAM</div>
                          <div>{plan.cpu}</div>
                          <div>{plan.storage_gb} GB NVMe</div>
                          <div>{plan.network}</div>
                        </div>

                        <ul className="mt-4 space-y-2">
                          {features.map((f) => (
                            <li
                              key={f}
                              className="flex items-center gap-2 text-xs text-neutral-700 dark:text-neutral-300"
                            >
                              <Check className="w-3.5 h-3.5 shrink-0 text-[#0A0A0B] dark:text-white" />
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        type="button"
                        tabIndex={isActive ? 0 : -1}
                        onClick={() => onBuyPlan(plan.id)}
                        className="group/buy helzerx-btn-3d mt-7 mb-1.5 w-full py-3 px-5 rounded-xl inline-flex items-center justify-center gap-2 text-xs font-extrabold tracking-wide cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0A0A0B] dark:focus-visible:ring-white"
                      >
                        <span>{`Buy ${plan.name}`}</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover/buy:translate-x-1" />
                      </button>
                    </div>
                  </article>
                </Surface3D>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom dot pagination + advisor link */}
      <div className="relative z-20 px-6 pb-7 pt-1 sm:px-9 sm:pb-8 flex flex-col items-center gap-4">
        <div
          role="tablist"
          aria-label={theme.tablistAriaLabel}
          className="flex items-center justify-center flex-wrap gap-2"
        >
          {plans.map((plan, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={plan.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`View ${plan.name}`}
                title={plan.name}
                onClick={() => setActiveIndex(idx)}
                className={`h-2 rounded-full transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${theme.ringFocusClass} ${
                  active ? `w-7 ${theme.accentBgClass}` : 'w-2 bg-white/30 hover:bg-white/60'
                }`}
              />
            );
          })}
        </div>

        <div className="text-center text-xs text-neutral-300">
          <span>Don&apos;t know what to choose? </span>
          <button
            type="button"
            onClick={onAskAdvice}
            className={`font-semibold ${theme.accentTextClass} ${theme.accentHoverTextClass} transition-colors cursor-pointer`}
          >
            Ask us →
          </button>
        </div>
      </div>
    </section>
  );
}

export { GamePlansCarousel as MinecraftPlansCarousel };
