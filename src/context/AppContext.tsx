import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { apiRequest, getAuthToken, setAuthToken } from '../lib/api';
import {
  formatCurrencyFromUsd,
  isValidCurrencyCode,
  type CurrencyCode,
} from '../lib/currency';

export type UserRole =
  | 'super_admin'
  | 'admin'
  | 'security_admin'
  | 'finance_manager'
  | 'support_manager'
  | 'moderator'
  | 'staff'
  | 'partner'
  | 'customer';

export const ADMIN_PANEL_ROLES: UserRole[] = [
  'super_admin',
  'admin',
  'security_admin',
  'finance_manager',
  'support_manager',
  'moderator',
  'staff',
];

export function isAdminPanelRole(role: string | undefined | null): boolean {
  return Boolean(role && ADMIN_PANEL_ROLES.includes(role as UserRole));
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: string;
  email_verified: number;
  avatar_url: string;
  notify_email: number;
  notify_security: number;
  totp_enabled?: number;
  last_login_at?: string;
  last_login_ip?: string;
  created_at: string;
}

export interface SiteSettingsGeneral {
  companyName: string;
  domain: string;
  launchDate: string;
  heroHeading: string;
  heroDescription: string;
  supportEmail: string;
  salesEmail: string;
  promoBanner: string;
}

export interface PublicSiteData {
  settings: {
    general?: SiteSettingsGeneral;
    security_controls?: {
      maintenanceLockdown?: boolean;
      loginRestriction?: boolean;
      apiEmergencyReadOnly?: boolean;
      emergencySecurityMode?: boolean;
      requireAdminMfa?: boolean;
      devtoolsDeterrence?: boolean;
    };
  };
  announcements: {
    id: string;
    title: string;
    body: string;
    type: string;
    created_at: string;
  }[];
  faqs: {
    id: string;
    category: string;
    question: string;
    answer: string;
  }[];
  featuredProducts: {
    id: string;
    slug: string;
    name: string;
    category: string;
    price_usd: number;
    stock: number;
    image_url: string;
    badge: string;
    summary: string;
    specs_json: string;
  }[];
  blogPosts: {
    id: string;
    slug: string;
    title: string;
    category: string;
    tags_json: string;
    excerpt: string;
    content: string;
    author_name: string;
    published_at: string;
  }[];
  launch: {
    launchDate: string;
    basePreorders: number;
    totalPreorders: number;
    earlyAccessLimit: number;
    earlyAccessQualified: number;
    earlyAccessRegistrations: number;
    announcementText: string;
  };
}

export type ThemeMode = 'light' | 'dark';

export interface CartItem {
  productId: string;
  name: string;
  priceUsd: number;
  quantity: number;
}

interface AppContextValue {
  user: AuthUser | null;
  sessionReady: boolean;
  setSession: (token: string | null, user: AuthUser | null) => void;
  refreshUser: () => Promise<void>;
  logout: () => void;
  logoutAll: () => Promise<void>;
  isAdminRole: boolean;
  siteData: PublicSiteData | null;
  refreshSiteData: () => Promise<void>;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  currency: CurrencyCode;
  setCurrency: (currency: CurrencyCode) => void;
  exchangeRates: Partial<Record<CurrencyCode, number>>;
  fxMeta: { source: 'live' | 'fallback'; updatedAt: string | null };
  formatPrice: (amountUsd: number, options?: { decimals?: number }) => string;
  cart: CartItem[];
  wishlist: string[];
  addToCart: (item: Omit<CartItem, 'quantity'>) => void;
  updateCartQty: (productId: string, qty: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const CART_KEY = 'helzerx.cart';
const WISHLIST_KEY = 'helzerx.wishlist';
const THEME_KEY = 'helzerx.theme';
const CURRENCY_KEY = 'helzerx.currency';
const FX_CACHE_KEY = 'helzerx.fxCache';

interface StoredFxCache {
  rates: Partial<Record<CurrencyCode, number>>;
  source: 'live' | 'fallback';
  updatedAt: string | null;
  syncedAtMs: number;
}

function readStoredFxCache(): StoredFxCache | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(FX_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredFxCache>;
    if (!parsed.rates || typeof parsed.rates !== 'object') return null;
    return {
      rates: parsed.rates,
      source: parsed.source === 'live' ? 'live' : 'fallback',
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
      syncedAtMs: typeof parsed.syncedAtMs === 'number' ? parsed.syncedAtMs : 0,
    };
  } catch {
    return null;
  }
}

function readStoredCurrency(): CurrencyCode {
  if (typeof window === 'undefined') return 'USD';
  try {
    const raw = window.localStorage.getItem(CURRENCY_KEY);
    return isValidCurrencyCode(raw) ? raw : 'USD';
  } catch {
    return 'USD';
  }
}

function readStoredTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    const raw = window.localStorage.getItem(THEME_KEY);
    return raw === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function applyThemeToDom(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.documentElement.style.colorScheme = theme;
}

function readStored<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function persist(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage failures — state still works for this session.
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [siteData, setSiteData] = useState<PublicSiteData | null>(null);
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    const initial = readStoredTheme();
    applyThemeToDom(initial);
    return initial;
  });
  const [currency, setCurrencyState] = useState<CurrencyCode>(() => readStoredCurrency());
  const [exchangeRates, setExchangeRates] = useState<Partial<Record<CurrencyCode, number>>>(
    () => readStoredFxCache()?.rates ?? {},
  );
  const [fxMeta, setFxMeta] = useState<{ source: 'live' | 'fallback'; updatedAt: string | null }>(() => {
    const cached = readStoredFxCache();
    return {
      source: cached?.source ?? 'fallback',
      updatedAt: cached?.updatedAt ?? null,
    };
  });
  const [cart, setCart] = useState<CartItem[]>(() => readStored<CartItem[]>(CART_KEY, []));
  const [wishlist, setWishlist] = useState<string[]>(() => readStored<string[]>(WISHLIST_KEY, []));
  const [sessionReady, setSessionReady] = useState(false);

  const refreshExchangeRates = useCallback(async () => {
    try {
      const fxData = await apiRequest<{
        source?: 'live' | 'fallback';
        updatedAt?: string;
        rates?: Partial<Record<CurrencyCode, number>>;
      }>('/api/public/exchange-rates');
      if (fxData?.rates) {
        const nextSource = fxData.source === 'live' ? 'live' : 'fallback';
        const nextUpdatedAt = fxData.updatedAt ?? null;
        setExchangeRates(fxData.rates);
        setFxMeta({ source: nextSource, updatedAt: nextUpdatedAt });
        persist(FX_CACHE_KEY, {
          rates: fxData.rates,
          source: nextSource,
          updatedAt: nextUpdatedAt,
          syncedAtMs: Date.now(),
        });
      }
    } catch {
      // keep existing live/cached FX rates silently
    }
  }, []);

  const refreshSiteData = useCallback(async () => {
    try {
      const data = await apiRequest<PublicSiteData>('/api/public/site-data');
      setSiteData(data);
    } catch {
      // keep existing siteData if transient fetch error
    }
  }, []);

  useEffect(() => {
    void refreshSiteData();
    void refreshExchangeRates();
  }, [refreshSiteData, refreshExchangeRates]);

  // Keep daily fluctuating FX rates synced automatically every 15 minutes and on tab refocus
  useEffect(() => {
    const intervalId = window.setInterval(() => {
      void refreshExchangeRates();
    }, 15 * 60 * 1000);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        const cached = readStoredFxCache();
        if (!cached || Date.now() - cached.syncedAtMs > 15 * 60 * 1000) {
          void refreshExchangeRates();
        }
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [refreshExchangeRates]);

  const setSession = useCallback((token: string | null, nextUser: AuthUser | null) => {
    setAuthToken(token);
    setUser(nextUser);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await apiRequest<{ user: AuthUser }>('/api/auth/me');
      setUser(res.user);
    } catch {
      setAuthToken(null);
      setUser(null);
    } finally {
      setSessionReady(true);
    }
  }, []);

  // Restore a saved session on load so auth survives reloads and new tabs.
  useEffect(() => {
    if (getAuthToken()) {
      void refreshUser();
    } else {
      setSessionReady(true);
    }
  }, [refreshUser]);

  useEffect(() => persist(CART_KEY, cart), [cart]);
  useEffect(() => persist(WISHLIST_KEY, wishlist), [wishlist]);
  useEffect(() => {
    applyThemeToDom(theme);
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage failures
    }
  }, [theme]);

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const setCurrency = useCallback((next: CurrencyCode) => {
    setCurrencyState(next);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(CURRENCY_KEY, next);
      } catch {
        // Ignore storage failures
      }
    }
  }, []);

  const formatPrice = useCallback(
    (amountUsd: number, options?: { decimals?: number }) =>
      formatCurrencyFromUsd(amountUsd, currency, {
        ...options,
        rateOverrides: exchangeRates,
      }),
    [currency, exchangeRates],
  );

  const logout = useCallback(() => {
    const currentToken = getAuthToken();
    if (currentToken) {
      void fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${currentToken}` },
      }).catch(() => {
        // Ignore network errors while clearing client session
      });
    }
    setAuthToken(null);
    setUser(null);
  }, []);

  const logoutAll = useCallback(async () => {
    try {
      await apiRequest('/api/auth/logout-all', { method: 'POST' });
    } catch {
      // Clear local session regardless
    } finally {
      setAuthToken(null);
      setUser(null);
    }
  }, []);

  const addToCart = useCallback((item: Omit<CartItem, 'quantity'>) => {
    setCart((prev) => {
      const existing = prev.find((p) => p.productId === item.productId);
      if (existing) {
        return prev.map((p) =>
          p.productId === item.productId ? { ...p, quantity: p.quantity + 1 } : p,
        );
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  }, []);

  const updateCartQty = useCallback((productId: string, qty: number) => {
    setCart((prev) => {
      if (qty <= 0) return prev.filter((p) => p.productId !== productId);
      return prev.map((p) => (p.productId === productId ? { ...p, quantity: qty } : p));
    });
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback((productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId],
    );
  }, []);

  const isAdminRole = user !== null && isAdminPanelRole(user.role);

  return (
    <AppContext.Provider
      value={{
        user,
        sessionReady,
        setSession,
        refreshUser,
        logout,
        logoutAll,
        isAdminRole,
        siteData,
        refreshSiteData,
        theme,
        setTheme,
        toggleTheme,
        currency,
        setCurrency,
        exchangeRates,
        fxMeta,
        formatPrice,
        cart,
        wishlist,
        addToCart,
        updateCartQty,
        clearCart,
        toggleWishlist,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppContext must be used within AppProvider');
  }
  return ctx;
}
