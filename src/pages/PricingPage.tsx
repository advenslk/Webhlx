import { ArrowRight, Check, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Surface3D } from '../components/Surface3D';
import { useAppContext } from '../context/AppContext';
import { apiRequest } from '../lib/api';
import { PageRoute } from '../types/navigation';

interface HostingPlan {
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

interface PricingPageProps {
  onNavigate: (route: PageRoute) => void;
}

const GAME_SERVER_CATEGORIES = new Set(['Minecraft', 'Rust', 'Game Servers']);

export function PricingPage({ onNavigate }: PricingPageProps) {
  const { formatPrice } = useAppContext();
  const [plans, setPlans] = useState<HostingPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [billing, setBilling] = useState<'monthly' | 'annual'>('monthly');
  const [categoryFilter, setCategoryFilter] = useState<string>('Game Servers');
  const [gameSubFilter, setGameSubFilter] = useState<'Minecraft' | 'Rust' | 'Multi-Engine' | 'All'>('Minecraft');

  useEffect(() => {
    let active = true;
    apiRequest<{ plans: HostingPlan[] }>('/api/cloud/plans')
      .then((res) => {
        if (active) setPlans(res.plans || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const otherCategories = Array.from(
    new Set(plans.map((p) => p.category).filter((cat) => !GAME_SERVER_CATEGORIES.has(cat))),
  );
  const categories = ['All', 'Game Servers', ...otherCategories];

  const visiblePlans = plans.filter((p) => {
    if (categoryFilter === 'All') return true;
    if (categoryFilter === 'Game Servers') {
      if (gameSubFilter === 'Minecraft') return p.category === 'Minecraft';
      if (gameSubFilter === 'Rust') return p.category === 'Rust';
      if (gameSubFilter === 'Multi-Engine') return p.category === 'Game Servers';
      return GAME_SERVER_CATEGORIES.has(p.category);
    }
    return p.category === categoryFilter;
  });

  const studioPackages = [
    {
      name: 'Brand & UI/UX Sprint',
      price: formatPrice(2400, { decimals: 0 }),
      cadence: 'Fixed Scope',
      summary: 'Complete visual identity, Figma design tokens, interactive prototype, and brand book.',
      features: ['Custom Visual Language', 'Figma Component Library', 'Responsive Desktop & Mobile', '2 Revision Cycles'],
    },
    {
      name: 'Full-Stack Web Platform',
      price: formatPrice(5800, { decimals: 0 }),
      cadence: '4–6 Weeks',
      summary: 'Production website or SaaS platform with Express/PostgreSQL-grade backend, auth, and CMS.',
      features: ['Custom React + TypeScript Frontend', 'REST API & Database Schema', 'RBAC Admin Dashboard', 'SEO & Security Hardening'],
    },
    {
      name: 'Enterprise Custom Software',
      price: 'Custom',
      cadence: 'Dedicated Squad',
      summary: 'Tailored internal tools, automated billing pipelines, cloud panel integrations, and ongoing SLA.',
      features: ['Principal Engineers & Designers', 'Pterodactyl / API Integrations', 'CI/CD & Load Testing', 'Priority 24/7 Support'],
    },
  ];

  return (
    <div className="bg-[#F4F4F5] dark:bg-[#09090B] text-[#0A0A0B] dark:text-[#F4F4F5]">
      <section className="relative overflow-hidden helzerx-studio-hero pt-16 pb-20 md:pt-24 md:pb-24 border-b border-black/[0.06] dark:border-white/[0.08]">
        <div className="relative z-10 max-w-[1040px] mx-auto px-6 text-center">
          <div className="text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-6">
            <span className="font-semibold text-[#0A0A0B] dark:text-white">Transparent Pricing</span>
            <span aria-hidden="true" className="mx-2 text-neutral-400 dark:text-neutral-600">·</span>
            <span>HelzerX Cloud &amp; Studio</span>
            <span aria-hidden="true" className="mx-2 text-neutral-400 dark:text-neutral-600">·</span>
            <span>USD &amp; HZL Credits</span>
          </div>

          <h1 className="text-[clamp(2.6rem,6vw,4.75rem)] font-extrabold tracking-[-0.04em] leading-[0.98] helzerx-dotted-text max-w-[15ch] mx-auto pb-2">
            predictable pricing.
          </h1>
          <p className="mt-6 max-w-[58ch] mx-auto text-base md:text-lg leading-[1.65] text-neutral-600 dark:text-neutral-400">
            Clear resource specifications with zero hidden bandwidth fees. Apply coupon{' '}
            <span className="font-bold text-[#0A0A0B] dark:text-white">HELZERX2027</span> in HelzerX Shop for 15%
            launch savings.
          </p>

          <div className="mt-8 inline-flex items-center p-1 rounded-xl bg-white dark:bg-[#141418] border border-black/[0.08] dark:border-white/[0.1] shadow-sm">
            <button
              type="button"
              onClick={() => setBilling('monthly')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                billing === 'monthly'
                  ? 'bg-[#0A0A0B] dark:bg-white text-white dark:text-[#0A0A0B]'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-[#0A0A0B] dark:hover:text-white'
              }`}
            >
              Monthly Billing
            </button>
            <button
              type="button"
              onClick={() => setBilling('annual')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                billing === 'annual'
                  ? 'bg-[#0A0A0B] dark:bg-white text-white dark:text-[#0A0A0B]'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-[#0A0A0B] dark:hover:text-white'
              }`}
            >
              Annual (-15%)
            </button>
          </div>
        </div>
      </section>

      {/* Cloud Plans from SQLite */}
      <section className="bg-[#F4F4F5] dark:bg-[#09090B] py-16 md:py-24 border-b border-black/[0.06] dark:border-white/[0.08]">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-10">
            <div>
              <div className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                HelzerX Cloud
                {categoryFilter === 'Game Servers' && gameSubFilter !== 'All'
                  ? ` · Game Servers / ${gameSubFilter}`
                  : ''}
              </div>
              <h2 className="mt-1.5 text-2xl md:text-3xl font-extrabold text-[#0A0A0B] dark:text-[#F4F4F5] tracking-tight">
                {categoryFilter === 'Game Servers' && gameSubFilter === 'Minecraft'
                  ? 'Minecraft Server Hosting Plans'
                  : categoryFilter === 'Game Servers' && gameSubFilter === 'Rust'
                    ? 'Rust Game Server Hosting Plans'
                    : 'Infrastructure & Game Hosting Tiers'}
              </h2>
            </div>
            <div className="flex flex-col sm:items-end gap-2">
              <div className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-white dark:bg-[#141418] border border-black/[0.08] dark:border-white/[0.1] shadow-sm">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      categoryFilter === cat
                        ? 'bg-[#0A0A0B] dark:bg-white text-white dark:text-[#0A0A0B]'
                        : 'text-neutral-600 dark:text-neutral-400 hover:text-[#0A0A0B] dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-white/[0.08]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              {categoryFilter === 'Game Servers' && (
                <div className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-white/90 dark:bg-[#141418]/90 border border-black/[0.08] dark:border-white/[0.1]">
                  {(
                    [
                      ['Minecraft', 'Minecraft'],
                      ['Rust', 'Rust'],
                      ['Multi-Engine', 'Multi-Engine'],
                      ['All', 'All Game Servers'],
                    ] as const
                  ).map(([subKey, label]) => (
                    <button
                      key={subKey}
                      type="button"
                      onClick={() => setGameSubFilter(subKey)}
                      className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        gameSubFilter === subKey
                          ? 'bg-[#0A0A0B] dark:bg-white text-white dark:text-[#0A0A0B]'
                          : 'text-neutral-600 dark:text-neutral-400 hover:text-[#0A0A0B] dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-white/[0.08]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}
              <button
                type="button"
                onClick={() => onNavigate('cloud')}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0A0A0B] dark:text-white hover:text-neutral-600 dark:hover:text-neutral-300 cursor-pointer"
              >
                <span>Deploy on Cloud Console</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="py-12 flex items-center justify-center gap-2 text-sm text-neutral-600 dark:text-neutral-400">
              <Loader2 className="w-4 h-4 animate-spin text-[#0A0A0B] dark:text-white" />
              <span>Loading live hosting plans...</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {visiblePlans.map((plan, idx) => {
                let features: string[] = [];
                try {
                  features = JSON.parse(plan.features_json || '[]');
                } catch {
                  features = [];
                }
                const price =
                  billing === 'annual'
                    ? Math.round(plan.price_monthly_usd * 0.85 * 100) / 100
                    : plan.price_monthly_usd;
                const displayCategory =
                  plan.category === 'Minecraft'
                    ? 'Game Servers · Minecraft'
                    : plan.category === 'Rust'
                      ? 'Game Servers · Rust'
                      : plan.category;

                return (
                  <Surface3D key={plan.id} intensity={12} delay={Math.min(idx, 6) * 0.04}>
                    <article className="h-full flex flex-col justify-between p-7">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-[#0A0A0B] dark:text-white">{displayCategory}</span>
                          <span className="text-neutral-500 dark:text-neutral-400">{plan.location}</span>
                        </div>
                        <h3 className="mt-3 text-xl font-bold text-[#0A0A0B] dark:text-[#F4F4F5]">{plan.name}</h3>
                        <div className="mt-4 flex items-baseline gap-2">
                          <span className="text-3xl font-extrabold tracking-tight text-[#0A0A0B] dark:text-white tabular-nums">
                            {formatPrice(price)}
                          </span>
                          <span className="text-xs text-neutral-600 dark:text-neutral-400">/ month</span>
                        </div>
                        <div className="mt-1 text-xs font-medium text-neutral-600 dark:text-neutral-400 tabular-nums">
                          or {plan.hzl_cost.toLocaleString()} HZL / mo
                        </div>

                        <div className="mt-5 pt-4 border-t border-black/[0.08] dark:border-white/[0.1] space-y-2 text-xs text-neutral-700 dark:text-neutral-300 tabular-nums">
                          <div>RAM: {plan.ram_gb} GB</div>
                          <div>CPU: {plan.cpu}</div>
                          <div>Storage: {plan.storage_gb} GB NVMe</div>
                          <div>Network: {plan.network}</div>
                        </div>

                        <ul className="mt-5 space-y-2">
                          {features.map((f) => (
                            <li key={f} className="flex items-center gap-2 text-xs text-neutral-700 dark:text-neutral-300">
                              <Check className="w-3.5 h-3.5 text-[#0A0A0B] dark:text-white shrink-0" />
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        type="button"
                        onClick={() => onNavigate('cloud')}
                        className="mt-7 w-full py-2.5 px-4 text-xs font-semibold text-white dark:text-[#0A0A0B] bg-[#0A0A0B] dark:bg-white rounded-lg hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors cursor-pointer"
                      >
                        Buy {plan.name}
                      </button>
                    </article>
                  </Surface3D>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Studio Packages */}
      <section className="bg-[#F4F4F5] dark:bg-[#09090B] py-16 md:py-24">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <div className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">HelzerX Studio</div>
              <h2 className="mt-1.5 text-2xl md:text-3xl font-extrabold text-[#0A0A0B] dark:text-[#F4F4F5] tracking-tight">
                Creative &amp; Custom Engineering Sprints
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('studio')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0A0A0B] dark:text-white hover:text-neutral-600 dark:hover:text-neutral-300 cursor-pointer"
            >
              <span>Submit Custom Brief</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {studioPackages.map((pkg, idx) => (
              <Surface3D key={pkg.name} intensity={12} delay={idx * 0.06}>
                <article className="h-full flex flex-col justify-between p-7">
                  <div>
                    <div className="text-xs font-medium text-neutral-500 dark:text-neutral-400">{pkg.cadence}</div>
                    <h3 className="mt-2 text-xl font-bold text-[#0A0A0B] dark:text-[#F4F4F5]">{pkg.name}</h3>
                    <div className="mt-3 text-2xl font-extrabold tracking-tight text-[#0A0A0B] dark:text-white tabular-nums">
                      {pkg.price}
                    </div>
                    <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">{pkg.summary}</p>
                    <ul className="mt-6 space-y-2.5 border-t border-black/[0.08] dark:border-white/[0.1] pt-5">
                      {pkg.features.map((feat) => (
                        <li key={feat} className="flex items-center gap-2 text-xs text-neutral-700 dark:text-neutral-300">
                          <Check className="w-3.5 h-3.5 text-[#0A0A0B] dark:text-white shrink-0" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => onNavigate('studio')}
                    className="mt-7 w-full py-2.5 px-4 text-xs font-semibold text-[#0A0A0B] dark:text-[#F4F4F5] bg-[#F4F4F5] dark:bg-[#1B1B22] border border-black/15 dark:border-white/15 rounded-lg hover:bg-neutral-200 dark:hover:bg-[#24242E] transition-colors cursor-pointer"
                  >
                    Start Studio Project
                  </button>
                </article>
              </Surface3D>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
