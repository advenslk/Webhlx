import {
  Check,
  ChevronDown,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sun,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { CURRENCIES, CURRENCY_MAP, type CurrencyCode } from '../lib/currency';
import { PageRoute, ROUTE_PATHS } from '../types/navigation';

interface NavbarProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
}

export function Navbar({ currentRoute, onNavigate }: NavbarProps) {
  const {
    user,
    sessionReady,
    isAdminRole,
    logout,
    cart,
    theme,
    toggleTheme,
    currency,
    setCurrency,
    exchangeRates,
    fxMeta,
  } = useAppContext();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<'products' | 'community' | 'currency' | null>(null);
  const [currencySearch, setCurrencySearch] = useState('');
  const navRef = useRef<HTMLElement>(null);

  const activeCurrency = CURRENCY_MAP[currency] ?? CURRENCY_MAP.USD;
  const filteredCurrencies = CURRENCIES.filter((c) => {
    const q = currencySearch.trim().toLowerCase();
    if (!q) return true;
    return (
      c.code.toLowerCase().includes(q) ||
      c.name.toLowerCase().includes(q) ||
      c.symbol.toLowerCase().includes(q)
    );
  });

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const go = (route: PageRoute) => {
    setOpenMenu(null);
    setMobileOpen(false);
    onNavigate(route);
  };

  const productItems: { label: string; desc: string; route: PageRoute }[] = [
    { label: 'Products Overview', desc: 'Explore the complete HelzerX suite', route: 'products' },
    { label: 'HelzerX Cloud', desc: 'Minecraft, Game & Proxmox LXC nodes', route: 'cloud' },
    { label: 'HelzerX Studio', desc: 'Web, UI/UX, branding & custom software', route: 'studio' },
    { label: 'HelzerX Shop', desc: 'Hardware, peripherals & digital licenses', route: 'shop' },
    { label: 'Solutions', desc: 'Enterprise & scaling architectures', route: 'solutions' },
    { label: 'Pricing', desc: 'Transparent compute & studio tiers', route: 'pricing' },
  ];

  const communityItems: { label: string; desc: string; route: PageRoute }[] = [
    { label: 'Partners', desc: 'Referral & agency partnership program', route: 'partners' },
    { label: 'Community', desc: 'Builders, creators & announcements', route: 'community' },
    { label: 'Blog', desc: 'Engineering deep-dives & release notes', route: 'blog' },
    { label: 'Careers', desc: 'Open roles at HelzerX Technologies', route: 'careers' },
    { label: 'Launch 01.01.2027', desc: 'Early access & first-50 8GB offer', route: 'launch' },
    { label: 'Support Center', desc: 'Docs, knowledge base & tickets', route: 'support' },
  ];

  const isProductsActive = ['products', 'cloud', 'studio', 'shop', 'solutions', 'pricing'].includes(
    currentRoute,
  );
  const isCommunityActive = ['partners', 'community', 'blog', 'careers', 'launch', 'support'].includes(
    currentRoute,
  );

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-50 w-full bg-[#F4F4F5]/90 dark:bg-[#09090B]/90 backdrop-blur-xl border-b border-black/[0.08] dark:border-white/[0.08]"
    >
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand Lockup */}
        <a
          href={ROUTE_PATHS.home}
          onClick={(e) => {
            e.preventDefault();
            go('home');
          }}
          className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-[#0A0A0B] dark:text-[#F4F4F5] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white rounded-md px-1"
        >
          <img
            src="/assets/aistudio/IMG_20261011_201132-removebg-preview_9b5f47c8.png"
            alt="HelzerX Technologies"
            className="h-6 w-auto object-contain shrink-0 dark:invert"
          />
          <span>helzerx.</span>
        </a>

        {/* Primary Desktop Navigation */}
        <nav aria-label="Primary Navigation" className="hidden xl:flex items-center gap-5">
          <button
            type="button"
            onClick={() => go('home')}
            className={`text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 ${
              currentRoute === 'home'
                ? 'text-[#0A0A0B] dark:text-white font-semibold'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-[#0A0A0B] dark:hover:text-white'
            }`}
          >
            Home
          </button>

          <button
            type="button"
            onClick={() => go('about')}
            className={`text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 ${
              currentRoute === 'about'
                ? 'text-[#0A0A0B] dark:text-white font-semibold'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-[#0A0A0B] dark:hover:text-white'
            }`}
          >
            About
          </button>

          {/* Products & Services Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'products' ? null : 'products')}
              aria-expanded={openMenu === 'products'}
              className={`inline-flex items-center gap-1 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 ${
                isProductsActive
                  ? 'text-[#0A0A0B] dark:text-white font-semibold'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-[#0A0A0B] dark:hover:text-white'
              }`}
            >
              <span>Products</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-75" />
            </button>

            {openMenu === 'products' && (
              <div className="absolute left-0 top-full mt-3 w-[340px] rounded-2xl bg-white dark:bg-[#141419] border border-black/[0.08] dark:border-white/[0.12] p-2.5 shadow-[0_24px_60px_rgba(0,0,0,0.12)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
                {productItems.map((item) => (
                  <button
                    key={item.route}
                    type="button"
                    onClick={() => go(item.route)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl transition-colors cursor-pointer block ${
                      currentRoute === item.route
                        ? 'bg-[#0A0A0B] dark:bg-white text-white dark:text-[#0A0A0B]'
                        : 'hover:bg-neutral-100 dark:hover:bg-white/[0.07] text-[#0A0A0B] dark:text-[#F4F4F5]'
                    }`}
                  >
                    <div
                      className={`text-xs font-semibold ${
                        currentRoute === item.route
                          ? 'text-white dark:text-[#0A0A0B]'
                          : 'text-[#0A0A0B] dark:text-[#F4F4F5]'
                      }`}
                    >
                      {item.label}
                    </div>
                    <div
                      className={`text-[11px] mt-0.5 ${
                        currentRoute === item.route
                          ? 'text-neutral-300 dark:text-neutral-600'
                          : 'text-neutral-600 dark:text-neutral-400'
                      }`}
                    >
                      {item.desc}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => go('cloud')}
            className={`text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 ${
              currentRoute === 'cloud'
                ? 'text-[#0A0A0B] dark:text-white font-semibold'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-[#0A0A0B] dark:hover:text-white'
            }`}
          >
            Cloud
          </button>

          <button
            type="button"
            onClick={() => go('studio')}
            className={`text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 ${
              currentRoute === 'studio'
                ? 'text-[#0A0A0B] dark:text-white font-semibold'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-[#0A0A0B] dark:hover:text-white'
            }`}
          >
            Studio
          </button>

          <button
            type="button"
            onClick={() => go('shop')}
            className={`text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 ${
              currentRoute === 'shop'
                ? 'text-[#0A0A0B] dark:text-white font-semibold'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-[#0A0A0B] dark:hover:text-white'
            }`}
          >
            Shop
          </button>

          <button
            type="button"
            onClick={() => go('pricing')}
            className={`text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 ${
              currentRoute === 'pricing'
                ? 'text-[#0A0A0B] dark:text-white font-semibold'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-[#0A0A0B] dark:hover:text-white'
            }`}
          >
            Pricing
          </button>

          {/* Community & Resources Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'community' ? null : 'community')}
              aria-expanded={openMenu === 'community'}
              className={`inline-flex items-center gap-1 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 ${
                isCommunityActive
                  ? 'text-[#0A0A0B] dark:text-white font-semibold'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-[#0A0A0B] dark:hover:text-white'
              }`}
            >
              <span>Community</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-75" />
            </button>

            {openMenu === 'community' && (
              <div className="absolute left-0 top-full mt-3 w-[340px] rounded-2xl bg-white dark:bg-[#141419] border border-black/[0.08] dark:border-white/[0.12] p-2.5 shadow-[0_24px_60px_rgba(0,0,0,0.12)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
                {communityItems.map((item) => (
                  <button
                    key={item.route}
                    type="button"
                    onClick={() => go(item.route)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl transition-colors cursor-pointer block ${
                      currentRoute === item.route
                        ? 'bg-[#0A0A0B] dark:bg-white text-white dark:text-[#0A0A0B]'
                        : 'hover:bg-neutral-100 dark:hover:bg-white/[0.07] text-[#0A0A0B] dark:text-[#F4F4F5]'
                    }`}
                  >
                    <div
                      className={`text-xs font-semibold ${
                        currentRoute === item.route
                          ? 'text-white dark:text-[#0A0A0B]'
                          : 'text-[#0A0A0B] dark:text-[#F4F4F5]'
                      }`}
                    >
                      {item.label}
                    </div>
                    <div
                      className={`text-[11px] mt-0.5 ${
                        currentRoute === item.route
                          ? 'text-neutral-300 dark:text-neutral-600'
                          : 'text-neutral-600 dark:text-neutral-400'
                      }`}
                    >
                      {item.desc}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => go('blog')}
            className={`text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 ${
              currentRoute === 'blog'
                ? 'text-[#0A0A0B] dark:text-white font-semibold'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-[#0A0A0B] dark:hover:text-white'
            }`}
          >
            Blog
          </button>

          <button
            type="button"
            onClick={() => go('contact')}
            className={`text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 ${
              currentRoute === 'contact'
                ? 'text-[#0A0A0B] dark:text-white font-semibold'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-[#0A0A0B] dark:hover:text-white'
            }`}
          >
            Contact
          </button>
        </nav>

        {/* Right Side Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Currency Selector */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setCurrencySearch('');
                setOpenMenu(openMenu === 'currency' ? null : 'currency');
              }}
              aria-expanded={openMenu === 'currency'}
              aria-label={`Select currency (current: ${activeCurrency.code})`}
              className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-lg bg-white dark:bg-[#16161C] border border-black/[0.12] dark:border-white/[0.14] text-xs font-semibold text-[#0A0A0B] dark:text-[#F4F4F5] hover:border-black/30 dark:hover:border-white/30 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 opacity-75 shrink-0" />
              <span className="tabular-nums">{activeCurrency.code}</span>
              <ChevronDown className="w-3 h-3 opacity-70 shrink-0" />
            </button>

            {openMenu === 'currency' && (
              <div className="absolute right-0 top-full mt-3 w-72 rounded-2xl bg-white dark:bg-[#141419] border border-black/[0.08] dark:border-white/[0.12] p-2 shadow-[0_24px_60px_rgba(0,0,0,0.14)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.72)] z-50">
                <div className="relative mb-2">
                  <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={currencySearch}
                    onChange={(e) => setCurrencySearch(e.target.value)}
                    placeholder="Search LKR, USD, EUR, GBP..."
                    aria-label="Search currency"
                    className="w-full pl-8 pr-2.5 py-1.5 rounded-lg bg-[#F4F4F5] dark:bg-[#1B1B22] border border-black/[0.08] dark:border-white/[0.1] text-xs text-[#0A0A0B] dark:text-[#F4F4F5] placeholder:text-neutral-400 focus:outline-none focus:border-black dark:focus:border-white"
                  />
                </div>
                <div className="max-h-64 overflow-y-auto space-y-0.5 pr-0.5">
                  {filteredCurrencies.length === 0 ? (
                    <div className="py-4 text-center text-xs text-neutral-500 dark:text-neutral-400">
                      No matching currency
                    </div>
                  ) : (
                    filteredCurrencies.map((item) => {
                      const active = item.code === currency;
                      return (
                        <button
                          key={item.code}
                          type="button"
                          onClick={() => {
                            setCurrency(item.code);
                            setOpenMenu(null);
                          }}
                          className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#0A0A0B] dark:bg-white text-white dark:text-[#0A0A0B]'
                              : 'hover:bg-neutral-100 dark:hover:bg-white/[0.07] text-[#0A0A0B] dark:text-[#F4F4F5]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 text-xs font-semibold">
                              <span className="tabular-nums">{item.code}</span>
                              <span
                                className={`truncate font-normal ${
                                  active
                                    ? 'text-neutral-300 dark:text-neutral-600'
                                    : 'text-neutral-500 dark:text-neutral-400'
                                }`}
                              >
                                {item.name}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span
                              className={`text-xs font-medium tabular-nums ${
                                active
                                  ? 'text-neutral-200 dark:text-neutral-700'
                                  : 'text-neutral-500 dark:text-neutral-400'
                              }`}
                            >
                              {item.symbol.trim()}
                            </span>
                            {active && <Check className="w-3.5 h-3.5" />}
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
                <div className="mt-2 pt-2 border-t border-black/[0.06] dark:border-white/[0.08] px-2 flex items-center justify-between text-[11px] text-neutral-500 dark:text-neutral-400 tabular-nums">
                  <span>
                    1 USD ={' '}
                    {(exchangeRates[activeCurrency.code] ?? activeCurrency.rateFromUsd).toLocaleString(
                      'en-US',
                      { maximumFractionDigits: activeCurrency.code === 'USD' ? 2 : 2 },
                    )}{' '}
                    {activeCurrency.code}
                  </span>
                  <span>{fxMeta.source === 'live' ? 'Live Auto-Sync' : 'Market Sync'}</span>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Black Mode'}
            title={theme === 'dark' ? 'Light Mode' : 'Black Mode'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-white dark:bg-[#16161C] border border-black/[0.12] dark:border-white/[0.14] text-[#0A0A0B] dark:text-[#F4F4F5] hover:border-black/30 dark:hover:border-white/30 transition-colors shrink-0 cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {cartCount > 0 && (
            <button
              type="button"
              onClick={() => go('shop')}
              aria-label={`Shop cart with ${cartCount} items`}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-[#0A0A0B] dark:text-[#F4F4F5] bg-white dark:bg-[#16161C] border border-black/[0.12] dark:border-white/[0.14] rounded-lg hover:border-black/30 dark:hover:border-white/30 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#0A0A0B] dark:text-[#F4F4F5]" />
              <span className="tabular-nums">{cartCount}</span>
            </button>
          )}

          {user ? (
            <div className="hidden md:flex items-center gap-2">
              <button
                type="button"
                onClick={() => go('dashboard')}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  currentRoute === 'dashboard'
                    ? 'bg-[#0A0A0B] dark:bg-white border-[#0A0A0B] dark:border-white text-white dark:text-[#0A0A0B]'
                    : 'bg-white dark:bg-[#16161C] border-black/[0.12] dark:border-white/[0.14] text-[#0A0A0B] dark:text-[#F4F4F5] hover:border-black/30 dark:hover:border-white/30'
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>Dashboard</span>
              </button>

              {isAdminRole && (
                <button
                  type="button"
                  onClick={() => go('admin')}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    currentRoute === 'admin'
                      ? 'bg-[#0A0A0B] dark:bg-white text-white dark:text-[#0A0A0B] border-[#0A0A0B] dark:border-white'
                      : 'bg-white dark:bg-[#16161C] text-[#0A0A0B] dark:text-[#F4F4F5] border-black/[0.12] dark:border-white/[0.14] hover:border-black/35 dark:hover:border-white/35'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Admin</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  logout();
                  go('home');
                }}
                aria-label="Log out"
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-neutral-600 dark:text-neutral-400 hover:text-[#0A0A0B] dark:hover:text-white hover:bg-black/[0.06] dark:hover:bg-white/[0.08] transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : sessionReady ? (
            <div className="hidden md:flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => go('auth')}
                className="px-3 py-2 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:text-[#0A0A0B] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => go('launch')}
                className="px-4 py-2 text-xs font-semibold text-white dark:text-[#0A0A0B] bg-[#0A0A0B] dark:bg-white rounded-lg hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors shadow-[0_6px_16px_rgba(10,10,11,0.18)] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Get Started
              </button>
            </div>
          ) : (
            <div
              aria-hidden="true"
              className="hidden md:block h-8 w-32 animate-pulse rounded-lg bg-black/[0.06] dark:bg-white/[0.08]"
            />
          )}

          {/* Mobile / Tablet Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="xl:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-neutral-700 dark:text-neutral-300 hover:text-[#0A0A0B] dark:hover:text-white hover:bg-black/[0.06] dark:hover:bg-white/[0.08] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Drawer */}
      {mobileOpen && (
        <div className="xl:hidden bg-white dark:bg-[#121216] border-b border-black/[0.08] dark:border-white/[0.1] px-6 py-5 max-h-[82vh] overflow-y-auto shadow-xl">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {(
              [
                ['Home', 'home'],
                ['About', 'about'],
                ['Products', 'products'],
                ['Cloud', 'cloud'],
                ['Studio', 'studio'],
                ['Shop', 'shop'],
                ['Solutions', 'solutions'],
                ['Pricing', 'pricing'],
                ['Partners', 'partners'],
                ['Community', 'community'],
                ['Careers', 'careers'],
                ['Launch 2027', 'launch'],
                ['Blog', 'blog'],
                ['Support', 'support'],
                ['Contact', 'contact'],
              ] as [string, PageRoute][]
            ).map(([label, r]) => (
              <button
                key={r}
                type="button"
                onClick={() => go(r)}
                className={`text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  currentRoute === r
                    ? 'bg-[#0A0A0B] dark:bg-white text-white dark:text-[#0A0A0B]'
                    : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-white/[0.07] hover:text-[#0A0A0B] dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="mt-5 pt-4 border-t border-black/[0.08] dark:border-white/[0.1] flex flex-wrap gap-3">
            <select
              aria-label="Select currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="py-2.5 px-3 text-xs font-semibold text-[#0A0A0B] dark:text-[#F4F4F5] bg-[#F4F4F5] dark:bg-[#1B1B22] border border-black/15 dark:border-white/15 rounded-lg cursor-pointer"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} ({c.symbol.trim()}) — {c.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-[#0A0A0B] dark:text-[#F4F4F5] bg-[#F4F4F5] dark:bg-[#1B1B22] border border-black/15 dark:border-white/15 rounded-lg cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{theme === 'dark' ? 'Light Mode' : 'Black Mode'}</span>
            </button>
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => go('dashboard')}
                  className="flex-1 py-2.5 px-4 text-xs font-semibold text-white dark:text-[#0A0A0B] bg-[#0A0A0B] dark:bg-white rounded-lg cursor-pointer"
                >
                  Customer Dashboard
                </button>
                {isAdminRole && (
                  <button
                    type="button"
                    onClick={() => go('admin')}
                    className="flex-1 py-2.5 px-4 text-xs font-semibold text-[#0A0A0B] dark:text-[#F4F4F5] bg-white dark:bg-[#1B1B22] border border-black/15 dark:border-white/15 rounded-lg cursor-pointer"
                  >
                    Admin Panel
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    go('home');
                  }}
                  className="py-2.5 px-4 text-xs font-medium text-neutral-700 dark:text-neutral-300 border border-black/15 dark:border-white/15 rounded-lg cursor-pointer"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => go('auth')}
                  className="flex-1 py-2.5 px-4 text-xs font-semibold text-[#0A0A0B] dark:text-[#F4F4F5] border border-black/15 dark:border-white/15 rounded-lg cursor-pointer"
                >
                  Login / Register
                </button>
                <button
                  type="button"
                  onClick={() => go('launch')}
                  className="flex-1 py-2.5 px-4 text-xs font-semibold text-white dark:text-[#0A0A0B] bg-[#0A0A0B] dark:bg-white rounded-lg cursor-pointer"
                >
                  Get Started
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
