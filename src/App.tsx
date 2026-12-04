/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { lazy, Suspense, useEffect, useRef, useState, type ComponentType } from 'react';
import { DivisionPageLoader } from './components/DivisionPageLoader';
import { Footer } from './components/Footer';
import { LaunchGateway } from './components/LaunchGateway';
import { Navbar } from './components/Navbar';
import { AppProvider, useAppContext } from './context/AppContext';
import { DivisionId } from './lib/platformData';
import { HomePage } from './pages/HomePage';
import { PageRoute, ROUTE_PATHS, parseRouteFromHash } from './types/navigation';

// Secondary pages are loaded on demand to keep the first paint fast.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const lazyPage = <T extends ComponentType<any>>(loader: () => Promise<{ default: T }>) =>
  lazy(loader);
const AboutPage = lazyPage(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const AdminPage = lazyPage(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));
const AuthPage = lazyPage(() => import('./pages/AuthPage').then((m) => ({ default: m.AuthPage })));
const BlogPage = lazyPage(() => import('./pages/BlogPage').then((m) => ({ default: m.BlogPage })));
const CareersPage = lazyPage(() => import('./pages/CareersPage').then((m) => ({ default: m.CareersPage })));
const CloudPage = lazyPage(() => import('./pages/CloudPage').then((m) => ({ default: m.CloudPage })));
const CommunityPage = lazyPage(() => import('./pages/CommunityPage').then((m) => ({ default: m.CommunityPage })));
const ContactPage = lazyPage(() => import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })));
const DashboardPage = lazyPage(() => import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const Launch2027Page = lazyPage(() => import('./pages/Launch2027Page').then((m) => ({ default: m.Launch2027Page })));
const LegalPage = lazyPage(() => import('./pages/LegalPage').then((m) => ({ default: m.LegalPage })));
const PartnersPage = lazyPage(() => import('./pages/PartnersPage').then((m) => ({ default: m.PartnersPage })));
const PricingPage = lazyPage(() => import('./pages/PricingPage').then((m) => ({ default: m.PricingPage })));
const ProductsPage = lazyPage(() => import('./pages/ProductsPage').then((m) => ({ default: m.ProductsPage })));
const ShopPage = lazyPage(() => import('./pages/ShopPage').then((m) => ({ default: m.ShopPage })));
const SolutionsPage = lazyPage(() => import('./pages/SolutionsPage').then((m) => ({ default: m.SolutionsPage })));
const StudioPage = lazyPage(() => import('./pages/StudioPage').then((m) => ({ default: m.StudioPage })));
const SupportPage = lazyPage(() => import('./pages/SupportPage').then((m) => ({ default: m.SupportPage })));

function PageFallback() {
  return (
    <div className="min-h-[60vh] px-6 py-24 bg-[#F4F4F5] dark:bg-[#09090B]">
      <div className="mx-auto max-w-[1120px] space-y-6">
        <div className="helzerx-shimmer h-10 w-2/3 max-w-md rounded-lg" />
        <div className="helzerx-shimmer h-4 w-1/2 max-w-lg rounded" />
        <div className="grid gap-5 pt-6 sm:grid-cols-2 lg:grid-cols-3">
          <div className="helzerx-shimmer h-40 rounded-2xl" />
          <div className="helzerx-shimmer h-40 rounded-2xl" />
          <div className="helzerx-shimmer h-40 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

function AppShell() {
  const [route, setRoute] = useState<PageRoute>(() =>
    typeof window !== 'undefined' ? parseRouteFromHash(window.location.hash) : 'home',
  );
  const [contactDivision, setContactDivision] = useState<DivisionId>('cloud');
  const [landingPhase, setLandingPhase] = useState<'waiting' | 'jumping' | 'settled'>(() => {
    if (typeof window === 'undefined') return 'settled';
    const initialRoute = parseRouteFromHash(window.location.hash);
    return initialRoute === 'auth' || initialRoute === 'admin' || initialRoute === 'dashboard'
      ? 'settled'
      : 'waiting';
  });
  const { siteData } = useAppContext();
  const shouldReduceMotion = useReducedMotion();
  const [isDivisionPreloading, setIsDivisionPreloading] = useState(false);
  const [loadSeq, setLoadSeq] = useState(0);
  const landingPhaseRef = useRef(landingPhase);
  landingPhaseRef.current = landingPhase;
  const routeRef = useRef(route);
  routeRef.current = route;

  const isTimedLoadRoute = (r: PageRoute) => r === 'cloud' || r === 'shop' || r === 'studio';

  useEffect(() => {
    if (!isDivisionPreloading) return undefined;

    if (route === 'cloud') void import('./pages/CloudPage');
    else if (route === 'shop') void import('./pages/ShopPage');
    else if (route === 'studio') void import('./pages/StudioPage');

    const timer = window.setTimeout(
      () => {
        setIsDivisionPreloading(false);
      },
      shouldReduceMotion ? 140 : 540,
    );
    return () => window.clearTimeout(timer);
  }, [isDivisionPreloading, route, loadSeq, shouldReduceMotion]);

  useEffect(() => {
    const onHashChange = () => {
      const nextRoute = parseRouteFromHash(window.location.hash);
      if (nextRoute !== routeRef.current) {
        routeRef.current = nextRoute;
        if (isTimedLoadRoute(nextRoute) && landingPhaseRef.current !== 'waiting') {
          setIsDivisionPreloading(true);
          setLoadSeq((n) => n + 1);
        } else {
          setIsDivisionPreloading(false);
        }
        setRoute(nextRoute);
      }
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (!siteData?.settings?.security_controls?.devtoolsDeterrence) return;
    const onContextMenu = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      event.preventDefault();
    };
    document.addEventListener('contextmenu', onContextMenu);
    return () => document.removeEventListener('contextmenu', onContextMenu);
  }, [siteData?.settings?.security_controls?.devtoolsDeterrence]);

  const navigateTo = (nextRoute: PageRoute, division?: DivisionId) => {
    if (division) {
      setContactDivision(division);
    }
    routeRef.current = nextRoute;
    if (isTimedLoadRoute(nextRoute) && landingPhaseRef.current !== 'waiting') {
      setIsDivisionPreloading(true);
      setLoadSeq((n) => n + 1);
    } else if (!isTimedLoadRoute(nextRoute)) {
      setIsDivisionPreloading(false);
    }
    setRoute(nextRoute);
    const targetHash = ROUTE_PATHS[nextRoute];
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleEnterFromGateway = (targetRoute: PageRoute = 'home') => {
    setLandingPhase('jumping');
    if (targetRoute !== route) {
      navigateTo(targetRoute);
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  };

  const renderPage = () => {
    switch (route) {
      case 'about':
        return <AboutPage onNavigate={(r) => navigateTo(r)} />;
      case 'products':
        return <ProductsPage onNavigate={(r) => navigateTo(r)} />;
      case 'cloud':
        return <CloudPage onNavigate={(r, d) => navigateTo(r, d)} />;
      case 'studio':
        return <StudioPage onNavigate={(r, d) => navigateTo(r, d)} />;
      case 'shop':
        return <ShopPage onNavigate={(r, d) => navigateTo(r, d)} />;
      case 'solutions':
        return <SolutionsPage onNavigate={(r) => navigateTo(r)} />;
      case 'pricing':
        return <PricingPage onNavigate={(r) => navigateTo(r)} />;
      case 'partners':
        return <PartnersPage onNavigate={(r) => navigateTo(r)} />;
      case 'careers':
        return <CareersPage onNavigate={(r) => navigateTo(r)} />;
      case 'launch':
        return <Launch2027Page onNavigate={(r) => navigateTo(r)} />;
      case 'community':
        return <CommunityPage onNavigate={(r) => navigateTo(r)} />;
      case 'blog':
        return <BlogPage />;
      case 'support':
        return <SupportPage onNavigate={(r) => navigateTo(r)} />;
      case 'contact':
        return <ContactPage selectedDivision={contactDivision} onNavigate={(r) => navigateTo(r)} />;
      case 'auth':
        return <AuthPage onNavigate={(r) => navigateTo(r)} />;
      case 'dashboard':
        return <DashboardPage onNavigate={(r) => navigateTo(r)} />;
      case 'admin':
        return <AdminPage onNavigate={(r) => navigateTo(r)} />;
      case 'terms':
        return <LegalPage docKey="terms" onNavigate={(r) => navigateTo(r)} />;
      case 'privacy':
        return <LegalPage docKey="privacy" onNavigate={(r) => navigateTo(r)} />;
      case 'sla':
        return <LegalPage docKey="sla" onNavigate={(r) => navigateTo(r)} />;
      case 'home':
      default:
        return <HomePage onNavigate={(r, d) => navigateTo(r, d)} />;
    }
  };

  const isDivisionSlowReveal = isTimedLoadRoute(route);
  const showChromeSkeleton = isDivisionSlowReveal && isDivisionPreloading;

  const siteContent = (
    <>
      <Navbar currentRoute={route} onNavigate={(r) => navigateTo(r)} />
      <main className="flex-1">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={showChromeSkeleton ? `chrome-load-${route}-${loadSeq}` : route}
            initial={
              shouldReduceMotion
                ? { opacity: 1 }
                : showChromeSkeleton
                  ? { opacity: 0.4 }
                  : isDivisionSlowReveal
                    ? { opacity: 0, y: 18 }
                    : { opacity: 0, y: 10 }
            }
            animate={{ opacity: 1, y: 0 }}
            exit={
              shouldReduceMotion
                ? { opacity: 1 }
                : showChromeSkeleton
                  ? { opacity: 0, transition: { duration: 0.16 } }
                  : { opacity: 0, y: -8 }
            }
            transition={
              shouldReduceMotion
                ? { duration: 0.16 }
                : showChromeSkeleton
                  ? { duration: 0.16, ease: 'easeOut' }
                  : isDivisionSlowReveal
                    ? { duration: 0.85, ease: [0.16, 1, 0.3, 1] }
                    : { duration: 0.26, ease: [0.16, 1, 0.3, 1] }
            }
          >
            {showChromeSkeleton ? (
              <PageFallback />
            ) : (
              <Suspense fallback={<PageFallback />}>{renderPage()}</Suspense>
            )}
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer onNavigate={(r) => navigateTo(r)} />
    </>
  );

  return (
    <div className="min-h-screen bg-[#F4F4F5] text-[#0A0A0B] dark:bg-[#09090B] dark:text-[#F4F4F5] flex flex-col">
      <LaunchGateway
        visible={landingPhase === 'waiting'}
        onEnterSite={handleEnterFromGateway}
      />
      <DivisionPageLoader
        loading={isDivisionPreloading && landingPhase !== 'waiting'}
        transitionKey={`chrome-bar-${route}-${loadSeq}`}
      />

      {landingPhase === 'settled' ? (
        <div className="flex flex-col min-h-screen">{siteContent}</div>
      ) : (
        <motion.div
          animate={
            shouldReduceMotion
              ? { opacity: 1, scale: 1, y: 0 }
              : landingPhase === 'waiting'
                ? { scale: 0.9, y: 38, opacity: 0.14 }
                : { scale: 1, y: 0, opacity: 1 }
          }
          transition={
            shouldReduceMotion
              ? { duration: 0.2 }
              : landingPhase === 'jumping'
                ? { duration: 0.64, ease: [0.16, 1, 0.3, 1] }
                : { duration: 0.35 }
          }
          onAnimationComplete={() => {
            if (landingPhase === 'jumping') {
              setLandingPhase('settled');
            }
          }}
          className="flex flex-col min-h-screen origin-top"
        >
          {siteContent}
        </motion.div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
