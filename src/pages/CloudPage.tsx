import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bot,
  Check,
  Cloud,
  Cpu,
  Gamepad2,
  Globe,
  HardDrive,
  Loader2,
  Power,
  RefreshCw,
  RotateCw,
  Server,
  Settings2,
  Shield,
  Square,
} from 'lucide-react';
import { FormEvent, ReactNode, useCallback, useEffect, useState } from 'react';
import botHostingImg from '../assets/images/cloud_bot_hosting_1795952759038.jpg';
import gameHostingImg from '../assets/images/cloud_game_hosting_1795952757162.jpg';
import managedServicesImg from '../assets/images/cloud_managed_services_1795952760500.jpg';
import storageBackupsImg from '../assets/images/cloud_storage_backups_1795952758797.jpg';
import vpsVdsImg from '../assets/images/cloud_vps_vds_1795952758424.jpg';
import webHostingImg from '../assets/images/cloud_web_hosting_1795952758623.jpg';
import { DivisionBanner3D } from '../components/DivisionBanner3D';
import { Surface3D } from '../components/Surface3D';
import { useAppContext } from '../context/AppContext';
import { ApiError, apiRequest } from '../lib/api';
import { PageRoute } from '../types/navigation';

interface CloudPlan {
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

interface CloudServerRecord {
  id: string;
  plan_id: string;
  plan_name: string | null;
  name: string;
  node_name: string;
  pterodactyl_identifier: string;
  status: string;
  location: string;
  cpu?: string;
  ram_gb?: number;
  storage_gb?: number;
  owner_email?: string;
  created_at: string;
}

interface PterodactylStatus {
  configured: boolean;
  panelUrl: string | null;
  hasClientKey: boolean;
  requiredEnvVars: string[];
}

interface CloudPageProps {
  onNavigate: (route: PageRoute, division?: 'cloud') => void;
}

const GLOBAL_LOCATIONS = [
  { code: 'SG', name: 'Singapore' },
  { code: 'IN', name: 'India' },
  { code: 'DE', name: 'Germany' },
  { code: 'HK', name: 'Hong Kong' },
  { code: 'US', name: 'United States' },
  { code: 'VN', name: 'Vietnam' },
  { code: 'AU', name: 'Australia' },
] as const;

const GAME_SERVER_CATEGORIES = new Set(['Minecraft', 'Game Servers']);

type CloudCategoryKey = 'game' | 'vps' | 'web' | 'bot' | 'storage' | 'managed';

interface CloudServiceCategoryCard {
  key: CloudCategoryKey;
  title: string;
  subtitle: string;
  description: string;
  specLine: string;
  imageSrc: string;
  imageAlt: string;
  icon: ReactNode;
  matchesPlan: (plan: CloudPlan) => boolean;
}

const CLOUD_SERVICE_CATEGORIES: CloudServiceCategoryCard[] = [
  {
    key: 'game',
    title: 'Game Server Hosting',
    subtitle: 'Minecraft · Multi-Engine',
    description:
      'High-clock Ryzen EPYC compute nodes with instant setup, Java & Bedrock support, DDoS filtering, and Pterodactyl control.',
    specLine: 'NVMe Gen4 · 20.0 TPS',
    imageSrc: gameHostingImg,
    imageAlt: 'HelzerX Game Server Hosting high-density datacenter cluster',
    icon: <Gamepad2 className="w-5 h-5" />,
    matchesPlan: (p) => GAME_SERVER_CATEGORIES.has(p.category) || p.category === 'Launch 2027',
  },
  {
    key: 'vps',
    title: 'VPS and VDS Hosting',
    subtitle: 'KVM · Bare-Metal',
    description:
      'Root SSH virtual private and dedicated compute slices engineered on Proxmox VE with zero CPU overselling and BGP Anycast.',
    specLine: 'Dedicated vCPU · IPv4/IPv6',
    imageSrc: vpsVdsImg,
    imageAlt: 'HelzerX VPS and VDS modular bare-metal compute blades',
    icon: <Server className="w-5 h-5" />,
    matchesPlan: (p) => p.category === 'VPS Hosting' || p.category === 'VPS and VDS Hosting',
  },
  {
    key: 'web',
    title: 'Web Hosting',
    subtitle: 'Anycast Edge · NVMe',
    description:
      'Low-latency HTTP/3 web runtimes for Node.js, PHP 8.3, and static edge deployments backed by automated TLS and WAF rules.',
    specLine: 'Brotli Cache · Auto SSL',
    imageSrc: webHostingImg,
    imageAlt: 'HelzerX Web Hosting fiber-optic edge switch hardware',
    icon: <Globe className="w-5 h-5" />,
    matchesPlan: (p) => p.category === 'Web Hosting',
  },
  {
    key: 'bot',
    title: 'Bot Hosting',
    subtitle: 'Node.js · Python · Discord',
    description:
      'Persistent 24/7 micro-compute containers with supervisor auto-restart, Git deploy hooks, and real-time console log streaming.',
    specLine: 'Always Online · Low-Jitter',
    imageSrc: botHostingImg,
    imageAlt: 'HelzerX Bot Hosting compact micro-compute worker nodes',
    icon: <Bot className="w-5 h-5" />,
    matchesPlan: (p) => p.category === 'Bot Hosting',
  },
  {
    key: 'storage',
    title: 'Cloud Storage & Backups',
    subtitle: 'ZFS Mirrors · Immutable',
    description:
      'S3-compatible object buckets and automated Restic/Borg snapshot vaults running on RAID-Z2 NVMe arrays with AES-256 encryption.',
    specLine: 'RAID-Z2 Parity · 25 Gbps',
    imageSrc: storageBackupsImg,
    imageAlt: 'HelzerX Cloud Storage and Backups NVMe drive bays',
    icon: <HardDrive className="w-5 h-5" />,
    matchesPlan: (p) => p.category === 'Cloud Storage & Backups',
  },
  {
    key: 'managed',
    title: 'Managed Cloud Services',
    subtitle: 'Proxmox · 24/7 Ops',
    description:
      'Hands-free infrastructure management covering kernel hardening, Proxmox LXC orchestration, security telemetry, and 24/7 SLA response.',
    specLine: 'Dedicated Ops · 99.98% SLA',
    imageSrc: managedServicesImg,
    imageAlt: 'HelzerX Managed Cloud Services architectural control bay',
    icon: <Settings2 className="w-5 h-5" />,
    matchesPlan: (p) => p.category === 'Server Management' || p.category === 'Managed Cloud Services',
  },
];

export function CloudPage({ onNavigate }: CloudPageProps) {
  const { user } = useAppContext();
  const [plans, setPlans] = useState<CloudPlan[]>([]);
  const [activeServiceCategory, setActiveServiceCategory] = useState<CloudCategoryKey | 'all' | null>(null);
  const [gameSubFilter, setGameSubFilter] = useState<'Minecraft' | 'Multi-Engine' | 'All'>('Minecraft');
  const [pteroStatus, setPteroStatus] = useState<PterodactylStatus | null>(null);
  const [servers, setServers] = useState<CloudServerRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingServers, setLoadingServers] = useState(false);

  // Server provisioning request form
  const [selectedPlanId, setSelectedPlanId] = useState('');
  const [serverName, setServerName] = useState('');
  const [selectedLocation, setSelectedLocation] = useState<string>('Singapore');
  const [requestNotice, setRequestNotice] = useState<string | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Live resource & power states per server
  const [resourceMap, setResourceMap] = useState<Record<string, unknown>>({});
  const [serverOpMsg, setServerOpMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest<{ plans: CloudPlan[] }>('/api/cloud/plans'),
      apiRequest<PterodactylStatus>('/api/cloud/pterodactyl/status'),
    ])
      .then(([plansRes, pteroRes]) => {
        if (!active) return;
        const list = plansRes.plans || [];
        setPlans(list);
        const firstMc = list.find((p) => p.category === 'Minecraft') || list[0];
        if (firstMc) setSelectedPlanId(firstMc.id);
        setPteroStatus(pteroRes);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const loadServers = useCallback(async () => {
    if (!user) {
      setServers([]);
      return;
    }
    setLoadingServers(true);
    try {
      const res = await apiRequest<{
        servers: CloudServerRecord[];
        pterodactyl: PterodactylStatus;
      }>('/api/cloud/servers');
      setServers(res.servers || []);
      setPteroStatus(res.pterodactyl);
    } catch {
      // ignore transient error
    } finally {
      setLoadingServers(false);
    }
  }, [user]);

  useEffect(() => {
    void loadServers();
  }, [loadServers]);

  const activeCategoryMeta =
    activeServiceCategory && activeServiceCategory !== 'all'
      ? CLOUD_SERVICE_CATEGORIES.find((c) => c.key === activeServiceCategory) ?? null
      : null;

  const selectServiceCategory = (next: CloudCategoryKey | 'all' | null) => {
    setActiveServiceCategory(next);
    if (next === 'game') {
      setGameSubFilter('Minecraft');
      const firstMc = plans.find((p) => p.category === 'Minecraft') || plans[0];
      if (firstMc) setSelectedPlanId(firstMc.id);
    } else if (next && next !== 'all') {
      const cardMeta = CLOUD_SERVICE_CATEGORIES.find((c) => c.key === next);
      const firstMatch = cardMeta ? plans.find((p) => cardMeta.matchesPlan(p)) : undefined;
      if (firstMatch) setSelectedPlanId(firstMatch.id);
    }
    if (next !== null) {
      window.requestAnimationFrame(() => {
        document.getElementById('cloud-plans')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  };

  const visiblePlans = plans.filter((p) => {
    if (!activeServiceCategory || activeServiceCategory === 'all') return true;
    if (activeServiceCategory === 'game') {
      if (gameSubFilter === 'Minecraft') return p.category === 'Minecraft';
      if (gameSubFilter === 'Multi-Engine') return p.category === 'Game Servers';
      return GAME_SERVER_CATEGORIES.has(p.category) || p.category === 'Launch 2027';
    }
    return activeCategoryMeta ? activeCategoryMeta.matchesPlan(p) : true;
  });

  const selectedPlanObj = plans.find((p) => p.id === selectedPlanId);
  const showMinecraftSpecs =
    activeServiceCategory === 'all' ||
    (activeServiceCategory === 'game' && gameSubFilter !== 'Multi-Engine');

  const handleRequestServer = async (e: FormEvent) => {
    e.preventDefault();
    setRequestError(null);
    setRequestNotice(null);

    if (!user) {
      onNavigate('auth');
      return;
    }
    if (!selectedPlanId || serverName.trim().length < 3) {
      setRequestError('Select a hosting tier and provide a server hostname (min 3 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<{ server: CloudServerRecord }>('/api/cloud/servers/request', {
        method: 'POST',
        body: JSON.stringify({
          planId: selectedPlanId,
          name: serverName.trim(),
          location: selectedPlanObj?.category === 'Minecraft' ? selectedLocation : undefined,
        }),
      });
      setServerName('');
      setRequestNotice(
        `Server request "${res.server.name}" (${res.server.id}) queued for ${res.server.location} as pending provisioning.`,
      );
      await loadServers();
    } catch (err) {
      setRequestError(err instanceof ApiError ? err.message : 'Unable to submit server request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleInspectResources = async (serverId: string) => {
    setServerOpMsg(null);
    try {
      const res = await apiRequest<{ resources: unknown }>(`/api/cloud/servers/${serverId}/resources`);
      setResourceMap((prev) => ({ ...prev, [serverId]: res.resources }));
    } catch (err) {
      setServerOpMsg(err instanceof ApiError ? err.message : 'Unable to fetch server telemetry.');
    }
  };

  const handlePower = async (serverId: string, signal: 'start' | 'stop' | 'restart') => {
    setServerOpMsg(null);
    try {
      await apiRequest(`/api/cloud/servers/${serverId}/power`, {
        method: 'POST',
        body: JSON.stringify({ signal }),
      });
      setServerOpMsg(`Power signal "${signal}" dispatched to Pterodactyl daemon.`);
    } catch (err) {
      setServerOpMsg(err instanceof ApiError ? err.message : 'Power signal rejected.');
    }
  };

  return (
    <div className="bg-[#F4F4F5] dark:bg-[#09090B] text-[#0A0A0B] dark:text-[#F4F4F5]">
      {/* Smooth Full-Bleed Atmospheric Cloud Banner Background + Floating 3D Spec Cards */}
      <DivisionBanner3D
        imageSrc="/assets/aistudio/file_0000000027788211b1e314262e805179_c9c9b7ff.png"
        imageAlt="HelzerX Cloud — Modern Cloud Solutions 2026 Background Banner"
        divisionLabel="HelzerX Cloud · Minecraft & Game Nodes · Proxmox LXC · sn1.helzerx.cyou"
        description="Provision isolated Proxmox LXC VPS nodes and high-tick Paper Minecraft servers backed by server-side Pterodactyl orchestration, DDoS filtering, and automated ZFS snapshots."
        fallbackTitle="HelzerX Cloud"
        fallbackSubtitle="Modern Cloud Solutions · Proxmox LXC & Pterodactyl Compute"
        icon={<Cloud className="w-6 h-6" />}
        actions={
          <>
            <a
              href="#cloud-plans"
              className="px-6 py-3 text-sm font-semibold text-white dark:text-[#0A0A0B] bg-[#0A0A0B] dark:bg-white rounded-xl hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors shadow-[0_10px_24px_rgba(10,10,11,0.18)] dark:shadow-[0_10px_24px_rgba(0,0,0,0.45)] cursor-pointer"
            >
              Browse Hosting Plans
            </a>
            <button
              type="button"
              onClick={() => onNavigate(user ? 'dashboard' : 'auth')}
              className="inline-flex items-center gap-1.5 px-6 py-3 text-sm font-semibold text-[#0A0A0B] dark:text-[#F4F4F5] bg-white dark:bg-[#16161C] border border-black/15 dark:border-white/15 rounded-xl hover:border-black/35 dark:hover:border-white/35 dark:hover:bg-[#1F1F28] transition-colors shadow-sm cursor-pointer"
            >
              <span>{user ? 'Open Server Console' : 'Sign In to Provision'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </>
        }
        specs={[
          {
            value: '20.0 TPS',
            label: 'Paper & Purpur Tick',
            detail: 'High-clock AMD Ryzen EPYC compute tuned for zero-lag multiplayer worlds.',
          },
          {
            value: 'ZFS NVMe',
            label: 'Mirrored Gen4 Arrays',
            detail: 'Instant snapshots and isolated Proxmox LXC containers with root SSH.',
          },
          {
            value: '10 Gbps',
            label: 'Anycast DDoS Mesh',
            detail: 'Always-on Layer 4 & Layer 7 mitigation shielding sn1.helzerx.cyou.',
          },
          {
            value: '99.98%',
            label: 'Target Uptime SLA',
            detail: 'Zero-leak backend Pterodactyl orchestration with live daemon power controls.',
          },
        ]}
      />

      {/* Preserved Member Cloud Console 3D Hardware Bezel Showcase */}
      <section className="relative bg-[#F4F4F5] dark:bg-[#09090B] pt-4 pb-20 md:pb-24 z-10">
        <div className="max-w-[840px] mx-auto px-6">
          <div className="text-center mb-8">
            <div className="text-xs font-medium text-neutral-500 dark:text-neutral-400">Live Infrastructure Interface</div>
            <h2 className="mt-1 text-2xl md:text-3xl font-extrabold tracking-tight text-[#0A0A0B] dark:text-[#F4F4F5]">
              Member Cloud Console
            </h2>
          </div>
          <div className="relative">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-7 inset-x-10 h-14 rounded-full bg-black/25 dark:bg-black/60 blur-2xl"
            />
            <div className="helzerx-perspective-frame rounded-[24px] overflow-hidden border-[6px] border-[#141417] dark:border-[#24242C] bg-[#141417] dark:ring-1 dark:ring-white/[0.12] shadow-[0_42px_95px_-20px_rgba(10,10,14,0.44)] dark:shadow-[0_42px_95px_-20px_rgba(0,0,0,0.85)]">
              <img
                src="/assets/aistudio/IMG_20261121_083503_16556201.JPG"
                alt="HelzerX Member Cloud Console showing verified HZL credit wallet and active Proxmox LXC and Minecraft servers"
                referrerPolicy="no-referrer"
                className="w-full h-auto block object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Pterodactyl Live Integration Status & Server Locations */}
      <section className="bg-[#F4F4F5] dark:bg-[#09090B] py-14 border-t border-black/[0.06] dark:border-white/[0.08]">
        <div className="max-w-[1160px] mx-auto px-6 space-y-10">
          <Surface3D intensity={8}>
            <div className="p-7 md:p-9 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="space-y-2.5 max-w-2xl">
                <div className="flex items-center gap-2 text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                  <Cpu className="w-4 h-4 text-[#0A0A0B] dark:text-white" />
                  <span>Pterodactyl Panel Orchestration</span>
                </div>
                <h2 className="text-xl md:text-2xl font-bold text-[#0A0A0B] dark:text-[#F4F4F5] tracking-tight">
                  {pteroStatus?.configured
                    ? `Connected to ${pteroStatus.panelUrl}`
                    : 'Server-Side Pterodactyl Proxy Ready'}
                </h2>
                <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  {pteroStatus?.configured
                    ? 'Authenticated users linked to a Pterodactyl server identifier can inspect live CPU and RAM metrics and trigger power signals directly from this console.'
                    : 'All Pterodactyl calls execute strictly on the Express backend so panel credentials are never exposed in client bundles. Set the environment variables on your server to enable live daemon telemetry.'}
                </p>
                {!pteroStatus?.configured && pteroStatus?.requiredEnvVars && (
                  <div className="pt-2 flex flex-wrap gap-2">
                    {pteroStatus.requiredEnvVars.map((envVar) => (
                      <span
                        key={envVar}
                        className="text-xs font-medium px-3 py-1 rounded-lg bg-[#F4F4F5] dark:bg-[#1B1B22] border border-black/[0.1] dark:border-white/[0.14] text-[#0A0A0B] dark:text-[#F4F4F5]"
                      >
                        {envVar}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-2xl bg-[#111114] text-white p-6 min-w-[260px] space-y-3 text-xs shadow-[0_24px_50px_-14px_rgba(0,0,0,0.45)] border border-white/[0.08] dark:border-white/[0.14]">
                <div className="flex items-center justify-between">
                  <span className="text-neutral-400">API Connection</span>
                  <span className="font-semibold text-white">
                    {pteroStatus?.configured ? 'Configured' : 'Awaiting Key'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-neutral-400">Client Power Control</span>
                  <span className="font-semibold text-neutral-200">
                    {pteroStatus?.hasClientKey ? 'Enabled' : 'Pending Key'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-neutral-400">Primary Node</span>
                  <span className="font-semibold text-white">hx-nd-01-10</span>
                </div>
              </div>
            </div>
          </Surface3D>

          {/* Infrastructure Pillars + Regions (Elevated 3D Staggered Cards) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <Surface3D intensity={12} delay={0}>
              <article className="p-6 h-full flex flex-col justify-between">
                <div>
                  <div className="w-11 h-11 rounded-2xl bg-[#111114] flex items-center justify-center shadow-[0_12px_24px_rgba(10,10,14,0.28)] border border-white/10 dark:border-white/15">
                    <Server className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="mt-5 text-base font-bold text-[#0A0A0B] dark:text-[#F4F4F5]">Minecraft Hosting</h3>
                </div>
                <p className="mt-2.5 text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  Paper, Purpur, Forge, and Velocity proxy nodes tuned for stable 20.0 TPS under load.
                </p>
              </article>
            </Surface3D>
            <Surface3D intensity={12} delay={0.05}>
              <article className="p-6 h-full flex flex-col justify-between">
                <div>
                  <div className="w-11 h-11 rounded-2xl bg-[#111114] flex items-center justify-center shadow-[0_12px_24px_rgba(10,10,14,0.28)] border border-white/10 dark:border-white/15">
                    <Cloud className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="mt-5 text-base font-bold text-[#0A0A0B] dark:text-[#F4F4F5]">Proxmox LXC &amp; VPS</h3>
                </div>
                <p className="mt-2.5 text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  Root SSH Debian &amp; Ubuntu containers backed by ECC DDR5 and mirrored ZFS NVMe pools.
                </p>
              </article>
            </Surface3D>
            <Surface3D intensity={12} delay={0.1}>
              <article className="p-6 h-full flex flex-col justify-between">
                <div>
                  <div className="w-11 h-11 rounded-2xl bg-[#111114] flex items-center justify-center shadow-[0_12px_24px_rgba(10,10,14,0.28)] border border-white/10 dark:border-white/15">
                    <Shield className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="mt-5 text-base font-bold text-[#0A0A0B] dark:text-[#F4F4F5]">Server Management</h3>
                </div>
                <p className="mt-2.5 text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  Automated snapshot scheduling, firewall hardening, and 24/7 engineering escalation.
                </p>
              </article>
            </Surface3D>
            <Surface3D intensity={12} delay={0.15}>
              <article className="p-6 h-full flex flex-col justify-between">
                <div>
                  <div className="w-11 h-11 rounded-2xl bg-[#111114] flex items-center justify-center shadow-[0_12px_24px_rgba(10,10,14,0.28)] border border-white/10 dark:border-white/15">
                    <Globe className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="mt-5 text-base font-bold text-[#0A0A0B] dark:text-[#F4F4F5]">Global Server Locations</h3>
                </div>
                <p className="mt-2.5 text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  Singapore (sn1.helzerx.cyou), Frankfurt EU, and US-East anycast routing.
                </p>
              </article>
            </Surface3D>
          </div>
        </div>
      </section>

      {/* Cloud Service Category Cards + Drill-Down Live Plans */}
      <section id="cloud-plans" className="bg-[#F4F4F5] dark:bg-[#09090B] py-16 md:py-24 border-t border-black/[0.06] dark:border-white/[0.08]">
        <div className="max-w-[1200px] mx-auto px-6">
          {activeServiceCategory === null ? (
            <div>
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-10">
                <div>
                  <div className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                    HelzerX Cloud Services
                  </div>
                  <h2 className="mt-1 text-[clamp(1.85rem,3.5vw,2.75rem)] font-extrabold tracking-tight text-[#0A0A0B] dark:text-[#F4F4F5]">
                    Choose a Cloud Platform
                  </h2>
                  <p className="mt-2 max-w-[60ch] text-sm text-neutral-600 dark:text-neutral-400">
                    Select a hosting category below to inspect dedicated hardware specifications, transparent pricing, and instant provisioning tiers.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => selectServiceCategory('all')}
                  className="inline-flex items-center gap-2 self-start lg:self-auto px-4 py-2.5 text-xs font-semibold text-[#0A0A0B] dark:text-[#F4F4F5] bg-white dark:bg-[#141418] border border-black/[0.1] dark:border-white/[0.12] rounded-xl hover:border-black/30 dark:hover:border-white/30 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>View Full Plan Catalog</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {CLOUD_SERVICE_CATEGORIES.map((category) => {
                  const matching = plans.filter((p) => category.matchesPlan(p));
                  const paidPlans = matching.filter((p) => p.price_monthly_usd > 0);
                  const lowestPrice =
                    paidPlans.length > 0
                      ? Math.min(...paidPlans.map((p) => p.price_monthly_usd))
                      : null;

                  return (
                    <button
                      key={category.key}
                      type="button"
                      onClick={() => selectServiceCategory(category.key)}
                      className="group relative aspect-[4/3] min-h-[290px] w-full rounded-[22px] overflow-hidden text-left bg-[#111114] border border-black/[0.1] dark:border-white/[0.12] shadow-[0_20px_48px_-18px_rgba(10,10,14,0.34)] dark:shadow-[0_24px_56px_-16px_rgba(0,0,0,0.8)] transition-[transform,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-black/30 dark:hover:border-white/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0B] dark:focus-visible:ring-white cursor-pointer"
                    >
                      <img
                        src={category.imageSrc}
                        alt={category.imageAlt}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06] will-change-transform"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#08080A]/95 via-[#09090C]/60 to-[#09090C]/25 transition-opacity duration-500 group-hover:opacity-95"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-[22px] ring-1 ring-inset ring-white/15"
                      />

                      <div className="relative z-10 h-full p-6 md:p-7 flex flex-col justify-between">
                        <div className="flex items-center justify-between gap-3">
                          <div className="w-10 h-10 rounded-xl bg-black/55 backdrop-blur-md border border-white/15 flex items-center justify-center text-white shadow-sm">
                            {category.icon}
                          </div>
                          <div className="text-xs font-medium text-neutral-200 tabular-nums text-right">
                            {matching.length > 0 ? (
                              <>
                                <span>
                                  {matching.length} {matching.length === 1 ? 'Plan' : 'Plans'}
                                </span>
                                {lowestPrice !== null && (
                                  <>
                                    <span aria-hidden="true" className="mx-1.5 text-neutral-400">
                                      ·
                                    </span>
                                    <span className="text-white font-semibold">
                                      From ${lowestPrice.toFixed(2)}/mo
                                    </span>
                                  </>
                                )}
                              </>
                            ) : (
                              <span>{category.specLine}</span>
                            )}
                          </div>
                        </div>

                        <div>
                          <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-neutral-300">
                            {category.subtitle}
                          </div>
                          <h3 className="mt-1 text-xl md:text-2xl font-extrabold tracking-tight text-white">
                            {category.title}
                          </h3>
                          <p className="mt-2 text-xs md:text-[13px] text-neutral-200/90 leading-relaxed line-clamp-2">
                            {category.description}
                          </p>

                          <div className="mt-4 pt-3.5 border-t border-white/15 flex items-center justify-between gap-3 text-xs font-semibold text-white">
                            <span className="text-neutral-300 font-medium truncate">
                              {category.specLine}
                            </span>
                            <span className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0">
                              <span>Explore Plans</span>
                              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                            </span>
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div>
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8">
                <div>
                  <button
                    type="button"
                    onClick={() => selectServiceCategory(null)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 dark:text-neutral-300 hover:text-[#0A0A0B] dark:hover:text-white mb-3 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>All Cloud Categories</span>
                  </button>

                  <div className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                    <span>HelzerX Cloud</span>
                    <span aria-hidden="true" className="mx-2 text-neutral-400 dark:text-neutral-600">/</span>
                    <span className="font-semibold text-[#0A0A0B] dark:text-white">
                      {activeCategoryMeta ? activeCategoryMeta.title : 'All Hosting Plans'}
                    </span>
                    {activeServiceCategory === 'game' && gameSubFilter !== 'All' && (
                      <>
                        <span aria-hidden="true" className="mx-2 text-neutral-400 dark:text-neutral-600">/</span>
                        <span className="font-semibold text-[#0A0A0B] dark:text-white">{gameSubFilter}</span>
                      </>
                    )}
                  </div>

                  <h2 className="mt-1 text-[clamp(1.85rem,3.5vw,2.75rem)] font-extrabold tracking-tight text-[#0A0A0B] dark:text-[#F4F4F5]">
                    {activeServiceCategory === 'game' && gameSubFilter === 'Minecraft'
                      ? 'Minecraft Server Hosting Plans'
                      : activeCategoryMeta
                        ? `${activeCategoryMeta.title} Plans`
                        : 'Hosting Plans & Provisioning'}
                  </h2>
                  <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400 max-w-[60ch]">
                    {activeServiceCategory === 'game' && gameSubFilter === 'Minecraft'
                      ? 'Transparent RAM, dedicated CPU power, NVMe storage, and global locations with instant setup.'
                      : activeCategoryMeta?.description ||
                        'Select a tier from the live catalog to submit a server provisioning request.'}
                  </p>
                </div>

                <div className="flex flex-col sm:items-end gap-2.5">
                  <div className="inline-flex flex-wrap gap-1 p-1.5 rounded-xl bg-white dark:bg-[#141418] border border-black/[0.08] dark:border-white/[0.1] shadow-sm">
                    <button
                      type="button"
                      onClick={() => selectServiceCategory('all')}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        activeServiceCategory === 'all'
                          ? 'bg-[#0A0A0B] dark:bg-white text-white dark:text-[#0A0A0B]'
                          : 'text-neutral-600 dark:text-neutral-400 hover:text-[#0A0A0B] dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-white/[0.08]'
                      }`}
                    >
                      All Plans
                    </button>
                    {CLOUD_SERVICE_CATEGORIES.map((cat) => (
                      <button
                        key={cat.key}
                        type="button"
                        onClick={() => selectServiceCategory(cat.key)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          activeServiceCategory === cat.key
                            ? 'bg-[#0A0A0B] dark:bg-white text-white dark:text-[#0A0A0B]'
                            : 'text-neutral-600 dark:text-neutral-400 hover:text-[#0A0A0B] dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-white/[0.08]'
                        }`}
                      >
                        {cat.title}
                      </button>
                    ))}
                  </div>

                  {activeServiceCategory === 'game' && (
                    <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-white/90 dark:bg-[#141418]/90 border border-black/[0.08] dark:border-white/[0.1]">
                      {(
                        [
                          ['Minecraft', 'Minecraft'],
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
                </div>
              </div>

              {loading ? (
                <div className="py-12 flex items-center justify-center gap-2 text-sm text-neutral-600 dark:text-neutral-400">
                  <Loader2 className="w-4 h-4 animate-spin text-[#0A0A0B] dark:text-white" />
                  <span>Loading compute tiers...</span>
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
                    const isSelected = selectedPlanId === plan.id;
                    const displayCategory =
                      plan.category === 'Minecraft' ? 'Game Servers · Minecraft' : plan.category;
                    return (
                      <Surface3D
                        key={plan.id}
                        intensity={14}
                        delay={Math.min(idx, 6) * 0.04}
                        variant={isSelected ? 'dark' : 'light'}
                      >
                        <article className="h-full flex flex-col justify-between p-7">
                          <div>
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span
                                className={`font-semibold ${
                                  isSelected ? 'text-neutral-300 dark:text-neutral-400' : 'text-neutral-600 dark:text-neutral-400'
                                }`}
                              >
                                {displayCategory}
                              </span>
                              <span className={isSelected ? 'text-neutral-400' : 'text-neutral-500 dark:text-neutral-400'}>
                                {plan.location}
                              </span>
                            </div>
                            <h3
                              className={`mt-2 text-xl font-bold ${
                                isSelected ? 'text-white' : 'text-[#0A0A0B] dark:text-[#F4F4F5]'
                              }`}
                            >
                              {plan.name}
                            </h3>
                            <div className="mt-3 flex items-baseline gap-2">
                              <span
                                className={`text-3xl font-extrabold tabular-nums tracking-tight ${
                                  isSelected ? 'text-white' : 'text-[#0A0A0B] dark:text-white'
                                }`}
                              >
                                ${plan.price_monthly_usd.toFixed(2)}
                              </span>
                              <span
                                className={`text-xs ${
                                  isSelected ? 'text-neutral-400' : 'text-neutral-600 dark:text-neutral-400'
                                }`}
                              >
                                / month · {plan.hzl_cost} HZL
                              </span>
                            </div>

                            <div
                              className={`mt-4 pt-4 border-t grid grid-cols-2 gap-2 text-xs tabular-nums font-medium ${
                                isSelected
                                  ? 'border-white/10 text-neutral-200'
                                  : 'border-black/[0.08] dark:border-white/[0.1] text-neutral-700 dark:text-neutral-300'
                              }`}
                            >
                              <div>{plan.ram_gb} GB RAM</div>
                              <div>{plan.cpu}</div>
                              <div>{plan.storage_gb} GB NVMe</div>
                              <div>{plan.network}</div>
                            </div>

                            <ul className="mt-4 space-y-2">
                              {features.map((f) => (
                                <li
                                  key={f}
                                  className={`flex items-center gap-2 text-xs ${
                                    isSelected ? 'text-neutral-200' : 'text-neutral-700 dark:text-neutral-300'
                                  }`}
                                >
                                  <Check
                                    className={`w-3.5 h-3.5 shrink-0 ${
                                      isSelected ? 'text-white' : 'text-[#0A0A0B] dark:text-white'
                                    }`}
                                  />
                                  <span>{f}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              setSelectedPlanId(plan.id);
                              document.getElementById('request-server-form')?.scrollIntoView({
                                behavior: 'smooth',
                                block: 'center',
                              });
                            }}
                            className={`mt-6 w-full py-2.5 px-4 text-xs font-bold rounded-xl transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-white text-[#0A0A0B] hover:bg-neutral-200 shadow-lg'
                                : 'bg-[#0A0A0B] dark:bg-white text-white dark:text-[#0A0A0B] hover:bg-neutral-800 dark:hover:bg-neutral-200'
                            }`}
                          >
                            {isSelected ? 'Selected · Click Request Below' : `Buy ${plan.name}`}
                          </button>
                        </article>
                      </Surface3D>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {showMinecraftSpecs && (
            <div className="mt-12 space-y-6">
              <Surface3D intensity={6}>
                <div className="p-6 md:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                      Included With Every Minecraft Plan
                    </div>
                    <p className="text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
                      Instant setup, high-speed NVMe storage, DDoS protection, Java &amp; Bedrock
                      support, plugin &amp; mod support, automated backups, full server control, and
                      24/7 monitoring &amp; support.
                    </p>
                  </div>
                  <div className="text-xs font-semibold text-[#0A0A0B] dark:text-white whitespace-nowrap shrink-0">
                    © 2026 HelzerX Cloud (Pvt) Ltd.
                  </div>
                </div>
              </Surface3D>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Surface3D intensity={8}>
                  <article className="p-7 h-full flex flex-col justify-between">
                    <div>
                      <h3 className="text-base font-bold text-[#0A0A0B] dark:text-[#F4F4F5]">
                        Reliable Infrastructure
                      </h3>
                      <p className="mt-2 text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                        Built on modern enterprise-grade infrastructure with high-performance NVMe
                        storage and dedicated resource allocation.
                      </p>
                      <ul className="mt-4 space-y-2 border-t border-black/[0.06] dark:border-white/[0.08] pt-4 text-xs text-neutral-700 dark:text-neutral-300">
                        {[
                          'High-Performance NVMe Storage',
                          'Reliable CPU Resources',
                          'Multiple Global Locations',
                          'Network Monitoring',
                          'Resource Isolation',
                        ].map((item) => (
                          <li key={item} className="flex items-center gap-2">
                            <Check className="w-3.5 h-3.5 text-[#0A0A0B] dark:text-white shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </article>
                </Surface3D>

                <Surface3D intensity={8}>
                  <article className="p-7 h-full flex flex-col justify-between">
                    <div>
                      <h3 className="text-base font-bold text-[#0A0A0B] dark:text-[#F4F4F5]">
                        Global Server Locations
                      </h3>
                      <p className="mt-2 text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                        Choose the location closest to your players for lower latency. Click a
                        region below to set your preferred deployment node.
                      </p>
                      <div className="mt-4 grid grid-cols-2 gap-2 border-t border-black/[0.06] dark:border-white/[0.08] pt-4">
                        {GLOBAL_LOCATIONS.map((loc) => {
                          const active = selectedLocation === loc.name;
                          return (
                            <button
                              key={loc.code}
                              type="button"
                              onClick={() => setSelectedLocation(loc.name)}
                              className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#0A0A0B] dark:bg-white text-white dark:text-[#0A0A0B] border-[#0A0A0B] dark:border-white'
                                  : 'bg-[#F8F8FA] dark:bg-[#1A1A22] text-[#0A0A0B] dark:text-[#F4F4F5] border-black/[0.08] dark:border-white/[0.1] hover:border-black/25 dark:hover:border-white/30'
                              }`}
                            >
                              <span className="truncate">{loc.name}</span>
                              <span
                                className={`tabular-nums font-semibold ml-2 ${
                                  active ? 'text-neutral-300 dark:text-neutral-600' : 'text-neutral-500 dark:text-neutral-400'
                                }`}
                              >
                                {loc.code}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </article>
                </Surface3D>

                <Surface3D intensity={8}>
                  <article className="p-7 h-full flex flex-col justify-between">
                    <div>
                      <h3 className="text-base font-bold text-[#0A0A0B] dark:text-[#F4F4F5]">
                        Transparent Resources
                      </h3>
                      <p className="mt-2 text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                        Know exactly what you&apos;re getting before you purchase.
                      </p>
                      <ul className="mt-4 space-y-2 border-t border-black/[0.06] dark:border-white/[0.08] pt-4 text-xs text-neutral-700 dark:text-neutral-300">
                        {[
                          'Clearly Listed RAM & CPU Resources',
                          'Clearly Listed NVMe Storage',
                          'Transparent Resource Allocation',
                          'Processor-Based Pricing',
                          'No Hidden Setup Fees',
                          'Clear Pricing Before Purchase',
                        ].map((item) => (
                          <li key={item} className="flex items-center gap-2">
                            <Check className="w-3.5 h-3.5 text-[#0A0A0B] dark:text-white shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </article>
                </Surface3D>

                <Surface3D intensity={8}>
                  <article className="p-7 h-full flex flex-col justify-between">
                    <div>
                      <h3 className="text-base font-bold text-[#0A0A0B] dark:text-[#F4F4F5]">Customer Protection</h3>
                      <ul className="mt-4 space-y-2 border-t border-black/[0.06] dark:border-white/[0.08] pt-4 text-xs text-neutral-700 dark:text-neutral-300">
                        {[
                          'Secure Payment Processing',
                          'Clear Pricing',
                          'No Hidden Fees',
                          'Easy Plan Upgrades',
                          'Clearly Defined Refund Policy',
                          'Transparent Renewal Pricing',
                          'Dedicated Customer Support',
                        ].map((item) => (
                          <li key={item} className="flex items-center gap-2">
                            <Check className="w-3.5 h-3.5 text-[#0A0A0B] dark:text-white shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </article>
                </Surface3D>

                <Surface3D intensity={8} className="lg:col-span-2">
                  <article className="p-7 h-full flex flex-col justify-between gap-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h3 className="text-base font-bold text-[#0A0A0B] dark:text-[#F4F4F5]">
                          Trusted by the Community
                        </h3>
                        <p className="mt-2 text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                          HelzerX Cloud is built to provide affordable, reliable infrastructure for
                          Minecraft communities, developers, and server owners.
                        </p>
                        <div className="mt-4 space-y-1.5 text-xs font-semibold text-[#0A0A0B] dark:text-white">
                          <div>Trusted by 26+ Customers</div>
                          <div>99.99% Network Uptime</div>
                          <div className="text-neutral-600 dark:text-neutral-400 font-medium">
                            Real Customers. Real Infrastructure. Real Support.
                          </div>
                        </div>
                      </div>

                      <div className="border-t md:border-t-0 md:border-l border-black/[0.08] dark:border-white/[0.1] pt-4 md:pt-0 md:pl-6">
                        <h3 className="text-base font-bold text-[#0A0A0B] dark:text-[#F4F4F5]">
                          Important Information
                        </h3>
                        <p className="mt-2 text-xs text-neutral-600 dark:text-neutral-400">
                          Before purchasing, please review our published service policies:
                        </p>
                        <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs font-semibold">
                          <button
                            type="button"
                            onClick={() => onNavigate('terms')}
                            className="text-left text-[#0A0A0B] dark:text-white hover:underline cursor-pointer"
                          >
                            Terms of Service →
                          </button>
                          <button
                            type="button"
                            onClick={() => onNavigate('privacy')}
                            className="text-left text-[#0A0A0B] dark:text-white hover:underline cursor-pointer"
                          >
                            Privacy Policy →
                          </button>
                          <button
                            type="button"
                            onClick={() => onNavigate('sla')}
                            className="text-left text-[#0A0A0B] dark:text-white hover:underline cursor-pointer"
                          >
                            Refund Policy →
                          </button>
                          <button
                            type="button"
                            onClick={() => onNavigate('terms')}
                            className="text-left text-[#0A0A0B] dark:text-white hover:underline cursor-pointer"
                          >
                            Service Agreement →
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                </Surface3D>
              </div>
            </div>
          )}

          {/* Provisioning Request Form & User Servers */}
          <div
            id="request-server-form"
            className="mt-14 grid grid-cols-1 lg:grid-cols-[420px_1fr] gap-8 items-start"
          >
            <Surface3D intensity={6}>
              <form onSubmit={handleRequestServer} className="p-7 space-y-5">
                <div>
                  <div className="text-xs font-medium text-neutral-500 dark:text-neutral-400">Server Provisioning</div>
                  <h3 className="mt-1 text-lg font-bold text-[#0A0A0B] dark:text-[#F4F4F5]">
                    Request New Server Instance
                  </h3>
                </div>

                <div>
                  <label
                    htmlFor="cloud-plan-select"
                    className="block text-xs font-semibold text-[#0A0A0B] dark:text-[#F4F4F5] mb-1.5"
                  >
                    Hosting Plan
                  </label>
                  <select
                    id="cloud-plan-select"
                    value={selectedPlanId}
                    onChange={(e) => setSelectedPlanId(e.target.value)}
                    className="w-full rounded-xl bg-[#F8F8FA] dark:bg-[#1A1A22] border border-black/[0.12] dark:border-white/[0.14] px-3.5 py-2.5 text-sm text-[#0A0A0B] dark:text-[#F4F4F5] focus:outline-none focus:border-black dark:focus:border-white"
                  >
                    {plans.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.ram_gb}GB RAM · {p.storage_gb}GB NVMe · $
                        {p.price_monthly_usd.toFixed(2)}/mo)
                      </option>
                    ))}
                  </select>
                </div>

                {selectedPlanObj?.category === 'Minecraft' && (
                  <div>
                    <label
                      htmlFor="cloud-location-select"
                      className="block text-xs font-semibold text-[#0A0A0B] dark:text-[#F4F4F5] mb-1.5"
                    >
                      Server Location
                    </label>
                    <select
                      id="cloud-location-select"
                      value={selectedLocation}
                      onChange={(e) => setSelectedLocation(e.target.value)}
                      className="w-full rounded-xl bg-[#F8F8FA] dark:bg-[#1A1A22] border border-black/[0.12] dark:border-white/[0.14] px-3.5 py-2.5 text-sm text-[#0A0A0B] dark:text-[#F4F4F5] focus:outline-none focus:border-black dark:focus:border-white"
                    >
                      {GLOBAL_LOCATIONS.map((loc) => (
                        <option key={loc.code} value={loc.name}>
                          {loc.name} ({loc.code})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="cloud-srv-name"
                    className="block text-xs font-semibold text-[#0A0A0B] dark:text-[#F4F4F5] mb-1.5"
                  >
                    Instance Hostname
                  </label>
                  <input
                    id="cloud-srv-name"
                    type="text"
                    value={serverName}
                    onChange={(e) => setServerName(e.target.value)}
                    placeholder="my-smp-node-01"
                    className="w-full rounded-xl bg-[#F8F8FA] dark:bg-[#1A1A22] border border-black/[0.12] dark:border-white/[0.14] px-3.5 py-2.5 text-sm text-[#0A0A0B] dark:text-[#F4F4F5] placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-black dark:focus:border-white"
                  />
                </div>

                {requestError && (
                  <p role="alert" className="text-xs text-rose-700 dark:text-rose-400 font-medium">
                    {requestError}
                  </p>
                )}
                {requestNotice && (
                  <p className="text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 rounded-xl p-3">
                    {requestNotice}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-white dark:text-[#0A0A0B] bg-[#0A0A0B] dark:bg-white rounded-xl hover:bg-neutral-800 dark:hover:bg-neutral-200 disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{user ? 'Submit Server Request' : 'Sign In to Request Server'}</span>
                </button>
              </form>
            </Surface3D>

            {/* User Server Table / Console */}
            <Surface3D intensity={6}>
              <div className="p-7">
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-black/[0.08] dark:border-white/[0.1]">
                  <div>
                    <h3 className="text-lg font-bold text-[#0A0A0B] dark:text-[#F4F4F5]">Your Cloud Servers</h3>
                    <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">
                      Real-time container records and Pterodactyl daemon controls.
                    </p>
                  </div>
                  {user && (
                    <button
                      type="button"
                      onClick={() => void loadServers()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0A0A0B] dark:text-[#F4F4F5] border border-black/15 dark:border-white/15 rounded-lg hover:bg-neutral-100 dark:hover:bg-white/[0.08] cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${loadingServers ? 'animate-spin' : ''}`} />
                      <span>Refresh</span>
                    </button>
                  )}
                </div>

                {serverOpMsg && (
                  <div className="mt-4 rounded-xl bg-neutral-100 dark:bg-white/[0.06] border border-black/10 dark:border-white/15 p-3 text-xs text-[#0A0A0B] dark:text-[#F4F4F5] flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{serverOpMsg}</span>
                  </div>
                )}

                {!user ? (
                  <div className="py-10 text-center space-y-3">
                    <p className="text-sm text-neutral-600 dark:text-neutral-400">
                      Sign in to view your provisioned servers, allocations, and Pterodactyl controls.
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigate('auth')}
                      className="px-5 py-2.5 text-xs font-semibold text-white dark:text-[#0A0A0B] bg-[#0A0A0B] dark:bg-white rounded-xl hover:bg-neutral-800 dark:hover:bg-neutral-200 cursor-pointer"
                    >
                      Sign In / Create Account
                    </button>
                  </div>
                ) : servers.length === 0 ? (
                  <div className="py-10 text-center text-sm text-neutral-600 dark:text-neutral-400">
                    No cloud servers requested yet. Select a hosting plan on the left to deploy your
                    first instance.
                  </div>
                ) : (
                  <div className="mt-4 space-y-4">
                    {servers.map((srv) => {
                      const hasIdentifier = Boolean(srv.pterodactyl_identifier);
                      const telemetry = resourceMap[srv.id] as Record<string, unknown> | undefined;
                      return (
                        <div
                          key={srv.id}
                          className="rounded-2xl bg-[#F8F8FA] dark:bg-[#1A1A22] border border-black/[0.08] dark:border-white/[0.1] p-4 space-y-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <div className="text-sm font-bold text-[#0A0A0B] dark:text-[#F4F4F5]">{srv.name}</div>
                              <div className="text-xs text-neutral-600 dark:text-neutral-400 tabular-nums mt-0.5">
                                {srv.plan_name || srv.plan_id} · {srv.node_name} · {srv.location}
                              </div>
                            </div>
                            <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#0A0A0B] dark:bg-white text-white dark:text-[#0A0A0B]">
                              {srv.status}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-black/[0.06] dark:border-white/[0.08]">
                            <div className="text-xs text-neutral-600 dark:text-neutral-400">
                              {hasIdentifier
                                ? `Pterodactyl ID: ${srv.pterodactyl_identifier}`
                                : 'Awaiting Admin Pterodactyl identifier binding'}
                            </div>

                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                disabled={!hasIdentifier}
                                onClick={() => void handleInspectResources(srv.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-lg border border-black/15 dark:border-white/15 text-[#0A0A0B] dark:text-[#F4F4F5] hover:bg-neutral-200 dark:hover:bg-white/10 disabled:opacity-40 cursor-pointer"
                              >
                                <Activity className="w-3 h-3" />
                                <span>Metrics</span>
                              </button>
                              <button
                                type="button"
                                disabled={!hasIdentifier}
                                onClick={() => void handlePower(srv.id, 'start')}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-lg border border-emerald-300 dark:border-emerald-700/60 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 disabled:opacity-40 cursor-pointer"
                              >
                                <Power className="w-3 h-3" />
                                <span>Start</span>
                              </button>
                              <button
                                type="button"
                                disabled={!hasIdentifier}
                                onClick={() => void handlePower(srv.id, 'restart')}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-lg border border-amber-300 dark:border-amber-700/60 bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/60 disabled:opacity-40 cursor-pointer"
                              >
                                <RotateCw className="w-3 h-3" />
                                <span>Restart</span>
                              </button>
                              <button
                                type="button"
                                disabled={!hasIdentifier}
                                onClick={() => void handlePower(srv.id, 'stop')}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-lg border border-rose-300 dark:border-rose-700/60 bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/60 disabled:opacity-40 cursor-pointer"
                              >
                                <Square className="w-3 h-3" />
                                <span>Stop</span>
                              </button>
                            </div>
                          </div>

                          {telemetry && (
                            <pre className="text-xs font-mono text-neutral-200 bg-[#0A0A0C] p-3 rounded-xl border border-black dark:border-white/[0.14] overflow-x-auto">
                              {JSON.stringify(telemetry, null, 2)}
                            </pre>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </Surface3D>
          </div>
        </div>
      </section>
    </div>
  );
}
