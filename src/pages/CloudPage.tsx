import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Boxes,
  Check,
  Cloud,
  Code2,
  Cpu,
  Crosshair,
  Database,
  Flame,
  Gamepad2,
  Globe,
  HardDrive,
  Layers,
  Loader2,
  Server,
  Settings2,
  Shield,
  Terminal,
  Zap,
} from 'lucide-react';
import { ReactNode, useEffect, useId, useState } from 'react';
import gameBannerRustImg from '../assets/images/game_banner_rust_1795968779349.jpg';
import managedServicesImg from '../assets/images/cloud_managed_services_1795952760500.jpg';
import { DivisionBanner3D } from '../components/DivisionBanner3D';
import {
  DEFAULT_GAME_SHOWCASE_THEME,
  GamePlansCarousel,
  GameShowcaseTheme,
} from '../components/MinecraftPlansCarousel';
import { Surface3D } from '../components/Surface3D';
import { useAppContext } from '../context/AppContext';
import { apiRequest } from '../lib/api';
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

const GAME_SERVER_CATEGORIES = new Set(['Minecraft', 'Rust', 'Game Servers']);

const PLAN_BANNERS: Record<string, string> = {
  plan_hxc_m02: '/assets/aistudio/IMG_20260927_175937_67d13984.JPG',
  'HXC-M02': '/assets/aistudio/IMG_20260927_175937_67d13984.JPG',
  plan_hxc_s04: '/assets/aistudio/HXC-S04_8802cc84.png',
  'HXC-S04': '/assets/aistudio/HXC-S04_8802cc84.png',
  plan_hxc_s06: '/assets/aistudio/IMG_20260927_175753_5b1904e8.JPG',
  'HXC-S06': '/assets/aistudio/IMG_20260927_175753_5b1904e8.JPG',
  plan_hxc_s08: '/assets/aistudio/IMG_20260927_175810_68a19809.JPG',
  'HXC-S08': '/assets/aistudio/IMG_20260927_175810_68a19809.JPG',
  plan_hxc_s12: '/assets/aistudio/IMG_20260927_175841_dfa61b9f.JPG',
  'HXC-S12': '/assets/aistudio/IMG_20260927_175841_dfa61b9f.JPG',
  plan_hxc_s16: '/assets/aistudio/IMG_20260927_175825_821bd51c.JPG',
  'HXC-S16': '/assets/aistudio/IMG_20260927_175825_821bd51c.JPG',
  plan_hxc_s24: '/assets/aistudio/HXC-S24_eeb417a1.png',
  'HXC-S24': '/assets/aistudio/HXC-S24_eeb417a1.png',
  plan_hxc_s32: '/assets/aistudio/IMG_20260927_175906_27b7068c.JPG',
  'HXC-S32': '/assets/aistudio/IMG_20260927_175906_27b7068c.JPG',
  plan_hxc_s48: '/assets/aistudio/IMG_20260927_175744_1c09e9c8.JPG',
  'HXC-S48': '/assets/aistudio/IMG_20260927_175744_1c09e9c8.JPG',
  plan_hxc_s64: '/assets/aistudio/IMG_20260927_175918_5ab55b42.JPG',
  'HXC-S64': '/assets/aistudio/IMG_20260927_175918_5ab55b42.JPG',
  plan_hxr_r04: '/assets/aistudio/HXR-R04_e44ac6a5.png',
  'HXR-R04': '/assets/aistudio/HXR-R04_e44ac6a5.png',
  plan_hxr_r06: '/assets/aistudio/HXR-R06_add43c84.png',
  'HXR-R06': '/assets/aistudio/HXR-R06_add43c84.png',
  plan_hxr_r08: '/assets/aistudio/HXR-R08_2de2aefd.png',
  'HXR-R08': '/assets/aistudio/HXR-R08_2de2aefd.png',
  plan_hxr_r12: '/assets/aistudio/HXR-R12_62e02296.png',
  'HXR-R12': '/assets/aistudio/HXR-R12_62e02296.png',
  plan_hxr_r16: '/assets/aistudio/HXR-R16_43a56393.png',
  'HXR-R16': '/assets/aistudio/HXR-R16_43a56393.png',
  plan_hxr_r24: '/assets/aistudio/HXR-R24_8faaafd2.png',
  'HXR-R24': '/assets/aistudio/HXR-R24_8faaafd2.png',
  plan_hxr_r32: '/assets/aistudio/HXR-R32_74c73e39.png',
  'HXR-R32': '/assets/aistudio/HXR-R32_74c73e39.png',
  plan_hxr_r48: '/assets/aistudio/HXR-R48_84ae3d32.png',
  'HXR-R48': '/assets/aistudio/HXR-R48_84ae3d32.png',
  plan_hxr_r64: '/assets/aistudio/HXR-R64_c8ae423a.png',
  'HXR-R64': '/assets/aistudio/HXR-R64_c8ae423a.png',
};

const GAME_SHOWCASE_THEMES: Record<string, GameShowcaseTheme> = {
  minecraft: DEFAULT_GAME_SHOWCASE_THEME,
  rust: {
    ariaLabel: 'Rust game server hosting plan showcase',
    eyebrow: 'Rust hosting',
    headlinePrefix: 'Dominate Every',
    headlineHighlight: 'Rust Wipe.',
    subtitle:
      'High-frequency HXR tiers from 4 GB to 64 GB RAM with Oxide, uMod, and 7 global server locations.',
    backdropSrc: gameBannerRustImg,
    backdropPosition: 'object-center',
    fallbackGradient: 'from-[#2A140B] via-[#120C0A] to-[#08080A]',
    radialGlow:
      'radial-gradient(62% 52% at 22% 18%, rgba(249, 115, 22, 0.16) 0%, transparent 72%)',
    accentTextClass: 'text-orange-300',
    accentBgClass: 'bg-orange-400',
    accentHoverTextClass: 'hover:text-orange-200',
    ringFocusClass: 'focus-visible:ring-orange-300',
    prevAriaLabel: 'Previous Rust plan',
    nextAriaLabel: 'Next Rust plan',
    tablistAriaLabel: 'Select Rust tier',
  },
  cs2: {
    ariaLabel: 'Counter-Strike 2 server hosting plan showcase',
    eyebrow: 'Counter-Strike 2 hosting',
    headlinePrefix: 'Sub-Tick Ready',
    headlineHighlight: 'CS2 Nodes.',
    subtitle:
      'Low-jitter Source 2 match and community servers with Workshop sync, Metamod, and Valve Anti-DDoS.',
    backdropSrc: '/assets/aistudio/378f6a0e-200b-42fa-ae04-c44d14e87e3e_b5939610.jpeg',
    backdropPosition: 'object-[center_18%]',
    fallbackGradient: 'from-[#0E1B2A] via-[#0B1017] to-[#08090C]',
    radialGlow:
      'radial-gradient(62% 52% at 22% 18%, rgba(56, 189, 248, 0.15) 0%, transparent 72%)',
    accentTextClass: 'text-sky-300',
    accentBgClass: 'bg-sky-300',
    accentHoverTextClass: 'hover:text-sky-200',
    ringFocusClass: 'focus-visible:ring-sky-300',
    prevAriaLabel: 'Previous Counter-Strike 2 plan',
    nextAriaLabel: 'Next Counter-Strike 2 plan',
    tablistAriaLabel: 'Select Counter-Strike 2 tier',
  },
  palworld: {
    ariaLabel: 'Palworld server hosting plan showcase',
    eyebrow: 'Palworld hosting',
    headlinePrefix: 'Co-Op Worlds for',
    headlineHighlight: 'Palworld.',
    subtitle:
      'Crash-safe dedicated guild worlds up to 32 players with automated save loops and smooth base tick rates.',
    backdropSrc: '/assets/aistudio/87d2213d-fd17-472f-a460-cd5be05b5fc7_2d22cc80.jpeg',
    backdropPosition: 'object-[center_28%]',
    fallbackGradient: 'from-[#0D211B] via-[#0A1110] to-[#070909]',
    radialGlow:
      'radial-gradient(62% 52% at 22% 18%, rgba(52, 211, 153, 0.15) 0%, transparent 72%)',
    accentTextClass: 'text-emerald-300',
    accentBgClass: 'bg-emerald-300',
    accentHoverTextClass: 'hover:text-emerald-200',
    ringFocusClass: 'focus-visible:ring-emerald-300',
    prevAriaLabel: 'Previous Palworld plan',
    nextAriaLabel: 'Next Palworld plan',
    tablistAriaLabel: 'Select Palworld tier',
  },
  ark: {
    ariaLabel: 'ARK Survival Ascended server hosting plan showcase',
    eyebrow: 'ARK: Survival Ascended',
    headlinePrefix: 'Cluster Worlds for',
    headlineHighlight: 'ARK.',
    subtitle:
      'High-IOPS NVMe game clusters built for Cross-ARK travel, CurseForge mod sync, and fast world saves.',
    backdropSrc: '/assets/aistudio/e6c3e645-60c9-46e2-a762-c2a7f909743d_bc7e4667.jpeg',
    backdropPosition: 'object-[center_35%]',
    fallbackGradient: 'from-[#0E2226] via-[#0B1114] to-[#07090B]',
    radialGlow:
      'radial-gradient(62% 52% at 22% 18%, rgba(45, 212, 191, 0.15) 0%, transparent 72%)',
    accentTextClass: 'text-teal-300',
    accentBgClass: 'bg-teal-300',
    accentHoverTextClass: 'hover:text-teal-200',
    ringFocusClass: 'focus-visible:ring-teal-300',
    prevAriaLabel: 'Previous ARK plan',
    nextAriaLabel: 'Next ARK plan',
    tablistAriaLabel: 'Select ARK tier',
  },
  fivem: {
    ariaLabel: 'FiveM GTA V server hosting plan showcase',
    eyebrow: 'FiveM / GTA V hosting',
    headlinePrefix: 'Roleplay Cities on',
    headlineHighlight: 'FiveM.',
    subtitle:
      'Dedicated RP servers with txAdmin built in, MariaDB databases, and specialized Layer-7 shielding.',
    backdropSrc: '/assets/aistudio/IMG_20261201_072848_14058af2.JPG',
    backdropPosition: 'object-[center_18%]',
    fallbackGradient: 'from-[#26111B] via-[#110B10] to-[#080709]',
    radialGlow:
      'radial-gradient(62% 52% at 22% 18%, rgba(251, 113, 133, 0.16) 0%, transparent 72%)',
    accentTextClass: 'text-rose-300',
    accentBgClass: 'bg-rose-300',
    accentHoverTextClass: 'hover:text-rose-200',
    ringFocusClass: 'focus-visible:ring-rose-300',
    prevAriaLabel: 'Previous FiveM plan',
    nextAriaLabel: 'Next FiveM plan',
    tablistAriaLabel: 'Select FiveM tier',
  },
  all: {
    ariaLabel: 'All game server hosting plan showcase',
    eyebrow: 'Game server hosting',
    headlinePrefix: 'Explore All',
    headlineHighlight: 'Game Tiers.',
    subtitle:
      'Browse Minecraft, Rust, Counter-Strike 2, Palworld, ARK, and FiveM server tiers with instant setup.',
    backdropSrc: '/assets/aistudio/images__8__c06d2807.jpeg',
    backdropPosition: 'object-center',
    fallbackGradient: 'from-[#172116] via-[#0B0E11] to-[#080A0C]',
    radialGlow:
      'radial-gradient(62% 52% at 22% 18%, rgba(245, 180, 62, 0.14) 0%, transparent 72%)',
    accentTextClass: 'text-amber-300',
    accentBgClass: 'bg-amber-300',
    accentHoverTextClass: 'hover:text-amber-200',
    ringFocusClass: 'focus-visible:ring-amber-300',
    prevAriaLabel: 'Previous game plan',
    nextAriaLabel: 'Next game plan',
    tablistAriaLabel: 'Select game server tier',
  },
};

function HangingSaleTag() {
  const uid = useId().replace(/:/g, '');
  const tagGradId = `hx-tag-grad-${uid}`;
  const ringGradId = `hx-ring-grad-${uid}`;
  const cordGradId = `hx-cord-grad-${uid}`;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -right-3 top-2.5 z-30 select-none drop-shadow-[0_14px_20px_rgba(0,0,0,0.42)]"
    >
      <svg
        width="88"
        height="118"
        viewBox="0 0 92 124"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="overflow-visible"
      >
        <defs>
          <linearGradient id={tagGradId} x1="12" y1="27" x2="82" y2="115" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#EF233C" />
            <stop offset="55%" stopColor="#D90429" />
            <stop offset="100%" stopColor="#9B061E" />
          </linearGradient>
          <linearGradient id={ringGradId} x1="38" y1="30" x2="54" y2="46" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="50%" stopColor="#94A3B8" />
            <stop offset="100%" stopColor="#E2E8F0" />
          </linearGradient>
          <linearGradient id={cordGradId} x1="46" y1="10" x2="46" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F1F5F9" />
            <stop offset="100%" stopColor="#94A3B8" />
          </linearGradient>
        </defs>

        {/* Metallic corner anchor pin */}
        <circle cx="46" cy="10" r="5" fill="#18181B" fillOpacity="0.45" />
        <circle cx="46" cy="9.5" r="4" fill={`url(#${ringGradId})`} stroke="#1E293B" strokeWidth="0.9" />
        <circle cx="45" cy="8.5" r="1.3" fill="#FFFFFF" fillOpacity="0.85" />

        {/* Swaying cord + crimson beveled tag */}
        <g className="helzerx-hanging-tag">
          {/* Twine cord strands */}
          <path
            d="M46 10 C42 20, 41 29, 44.5 36.5"
            stroke="#0F172A"
            strokeOpacity="0.35"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M46 10 C42 20, 41 29, 44.5 36.5"
            stroke={`url(#${cordGradId})`}
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d="M46 10 C50 20, 51 29, 47.5 36.5"
            stroke={`url(#${cordGradId})`}
            strokeWidth="1.7"
            strokeLinecap="round"
          />

          {/* Red chamfered tag body with cutout eyelet */}
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M25 27 H67 L83 43 V108 C83 112 80 115 76 115 H16 C12 115 9 112 9 108 V43 L25 27 Z M46 43 A5 5 0 1 0 46 33 A5 5 0 1 0 46 43 Z"
            fill={`url(#${tagGradId})`}
            stroke="#FCA5A5"
            strokeOpacity="0.45"
            strokeWidth="1.1"
          />

          {/* Subtle specular bevel inside tag */}
          <path
            d="M26 29 H66 L81 44 V107 C81 110.3 78.3 113 75 113 H17 C13.7 113 11 110.3 11 107 V44 L26 29 Z"
            stroke="#FFFFFF"
            strokeOpacity="0.18"
            strokeWidth="0.9"
          />

          {/* Metallic grommet eyelet */}
          <circle cx="46" cy="38" r="6.4" fill="none" stroke={`url(#${ringGradId})`} strokeWidth="2.4" />
          <circle cx="46" cy="38" r="4.6" fill="none" stroke="#1E293B" strokeOpacity="0.45" strokeWidth="0.7" />

          {/* Bold crisp typography */}
          <text
            x="46"
            y="60"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="10.5"
            fontWeight="900"
            letterSpacing="1.6"
            fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
          >
            SALE
          </text>
          <text
            x="46"
            y="88"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="26"
            fontWeight="900"
            letterSpacing="-1"
            fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
          >
            50%
          </text>
          <text
            x="46"
            y="104"
            textAnchor="middle"
            fill="#FEE2E2"
            fontSize="10.5"
            fontWeight="900"
            letterSpacing="1.8"
            fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
          >
            OFF
          </text>
        </g>
      </svg>
    </div>
  );
}

type CloudCategoryKey = 'game' | 'vps' | 'web' | 'bot' | 'storage' | 'managed';

interface CloudSubServiceCard {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  specLine: string;
  imageSrc?: string;
  imageAlt?: string;
  imagePosition?: string;
  icon: ReactNode;
  matchesPlan: (plan: CloudPlan) => boolean;
}

interface CloudServiceCategoryCard {
  key: CloudCategoryKey;
  title: string;
  subtitle: string;
  description: string;
  specLine: string;
  imageSrc: string;
  imageAlt: string;
  icon: ReactNode;
  subServicesHeading: string;
  subServicesSubtitle: string;
  subServices: CloudSubServiceCard[];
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
    imageSrc: '/assets/aistudio/images__8__c06d2807.jpeg',
    imageAlt: 'HelzerX Game Server Hosting multi-game artwork',
    icon: <Gamepad2 className="w-5 h-5" />,
    subServicesHeading: 'Select a Game Title',
    subServicesSubtitle: 'Choose a game below to inspect tailored compute tiers, RAM allocations, and instant provisioning plans.',
    subServices: [
      {
        id: 'minecraft',
        title: 'Minecraft',
        subtitle: 'Java & Bedrock · Paper / Forge',
        description:
          'Dedicated HXC tiers tuned for 20.0 TPS stability, modpacks, Velocity networks, and 7 global server locations.',
        specLine: '100%–1200% CPU · Instant Setup',
        imageSrc: '/assets/aistudio/4f8d6d55-2c89-4297-afbd-cb47e5a53c6f_5e6fc62e.jpeg',
        imageAlt: 'Minecraft Steve, Alex, and Creeper server hosting artwork',
        imagePosition: 'object-center',
        icon: <Boxes className="w-5 h-5" />,
        matchesPlan: (p) => p.category === 'Minecraft' || p.category === 'Launch 2027',
      },
      {
        id: 'rust',
        title: 'Rust',
        subtitle: 'Oxide · uMod · Custom Maps',
        description:
          'Dedicated HXR tiers built for Rust communities with high-frequency CPU resources, NVMe storage, and 7 global server locations.',
        specLine: '200%–1200% CPU · Instant Setup',
        imageSrc: gameBannerRustImg,
        imageAlt: 'Rust industrial dome monument survival server hosting banner',
        imagePosition: 'object-center',
        icon: <Flame className="w-5 h-5" />,
        matchesPlan: (p) => p.category === 'Rust' || p.id.startsWith('plan_hxr_r'),
      },
      {
        id: 'cs2',
        title: 'Counter-Strike 2',
        subtitle: 'Source 2 · Sub-Tick Ready',
        description:
          'Low-jitter match and community nodes supporting Workshop maps, Metamod, CounterStrikeSharp, and GOTV demo archives.',
        specLine: 'Valve Anti-DDoS · FastDL',
        imageSrc: '/assets/aistudio/378f6a0e-200b-42fa-ae04-c44d14e87e3e_b5939610.jpeg',
        imageAlt: 'Counter-Strike 2 operators key art banner',
        imagePosition: 'object-[center_18%]',
        icon: <Crosshair className="w-5 h-5" />,
        matchesPlan: (p) => p.id.startsWith('plan_cs2_') || p.id === 'plan_game_apex',
      },
      {
        id: 'palworld',
        title: 'Palworld',
        subtitle: 'Dedicated Co-Op & Guild Worlds',
        description:
          'Crash-safe Palworld instances featuring automated save loops, world configuration editing, and smooth base tick rates.',
        specLine: 'Up to 32 Players · Auto Backups',
        imageSrc: '/assets/aistudio/87d2213d-fd17-472f-a460-cd5be05b5fc7_2d22cc80.jpeg',
        imageAlt: 'Palworld multiplayer creatures server hosting artwork',
        imagePosition: 'object-[center_28%]',
        icon: <Zap className="w-5 h-5" />,
        matchesPlan: (p) => p.id.startsWith('plan_palworld_') || p.id === 'plan_game_apex',
      },
      {
        id: 'ark',
        title: 'ARK: Survival Ascended',
        subtitle: 'Cross-ARK Clusters · CurseForge',
        description:
          'High-memory NVMe game clusters built for multi-map travel, automatic CurseForge mod sync, and fast world saves.',
        specLine: 'High-IOPS NVMe · Cross-ARK',
        imageSrc: '/assets/aistudio/e6c3e645-60c9-46e2-a762-c2a7f909743d_bc7e4667.jpeg',
        imageAlt: 'ARK Survival Ascended prehistoric dinosaurs and obelisk artwork',
        imagePosition: 'object-[center_35%]',
        icon: <Layers className="w-5 h-5" />,
        matchesPlan: (p) => p.id.startsWith('plan_ark_') || p.id === 'plan_game_apex',
      },
      {
        id: 'fivem',
        title: 'FiveM / GTA V',
        subtitle: 'txAdmin · ESX & QBCore RP',
        description:
          'Roleplay infrastructure with built-in txAdmin console, included MariaDB databases, and specialized Layer-7 FiveM shielding.',
        specLine: 'txAdmin Built-In · L7 Shield',
        imageSrc: '/assets/aistudio/IMG_20261201_072848_14058af2.JPG',
        imageAlt: 'FiveM GTA V roleplay server hosting artwork',
        imagePosition: 'object-[center_18%]',
        icon: <Shield className="w-5 h-5" />,
        matchesPlan: (p) => p.id.startsWith('plan_fivem_') || p.id === 'plan_game_apex',
      },
    ],
    matchesPlan: (p) => GAME_SERVER_CATEGORIES.has(p.category) || p.category === 'Launch 2027',
  },
  {
    key: 'vps',
    title: 'VPS and VDS Hosting',
    subtitle: 'KVM · Bare-Metal',
    description:
      'Root SSH virtual private and dedicated compute slices engineered on Proxmox VE with zero CPU overselling and BGP Anycast.',
    specLine: 'Dedicated vCPU · IPv4/IPv6',
    imageSrc: '/assets/aistudio/a65152c7-a65e-4eb1-a2bc-35c165206d66_570b5e14.jpeg',
    imageAlt: 'HelzerX VPS and VDS isometric cloud server cluster',
    icon: <Server className="w-5 h-5" />,
    subServicesHeading: 'Select Compute Architecture',
    subServicesSubtitle: 'Choose between flexible KVM virtual private servers or zero-oversell bare-metal VDS slices.',
    subServices: [
      {
        id: 'vps_kvm',
        title: 'KVM Virtual Private Servers (VPS)',
        subtitle: 'Proxmox VE · Full Kernel Isolation',
        description:
          'Dedicated AMD EPYC vCPU instances with root SSH, custom ISO mounting, IPv4 + /64 IPv6, and automated ZFS snapshots.',
        specLine: '4–8 vCPU · 10 Gbps BGP',
        icon: <Server className="w-5 h-5" />,
        matchesPlan: (p) => p.id === 'plan_vps_core' || p.id === 'plan_vps_dedicated',
      },
      {
        id: 'vds_metal',
        title: 'Bare-Metal VDS Slices',
        subtitle: '16 Dedicated Cores · Zero Oversell',
        description:
          'Pinned physical hardware threads and 64 GB ECC RAM for heavy production workloads, hypervisors, and high-throughput nodes.',
        specLine: '16 Physical Threads · 25 Gbps',
        icon: <Cpu className="w-5 h-5" />,
        matchesPlan: (p) => p.id === 'plan_vds_metal',
      },
    ],
    matchesPlan: (p) => p.category === 'VPS Hosting' || p.category === 'VPS and VDS Hosting',
  },
  {
    key: 'web',
    title: 'Web Hosting',
    subtitle: 'Anycast Edge · NVMe',
    description:
      'Low-latency HTTP/3 web runtimes for Node.js, PHP 8.3, and static edge deployments backed by automated TLS and WAF rules.',
    specLine: 'Brotli Cache · Auto SSL',
    imageSrc: '/assets/aistudio/Which_Web_Hosting_Type_Is_Right_for_Your_Website__e127abf5.jpeg',
    imageAlt: 'HelzerX Web Hosting cloud server and web architecture illustration',
    icon: <Globe className="w-5 h-5" />,
    subServicesHeading: 'Select Web Runtime Tier',
    subServicesSubtitle: 'Choose a web hosting runtime optimized for personal sites, web apps, or clustered production workloads.',
    subServices: [
      {
        id: 'web_edge',
        title: 'Edge Web Applications',
        subtitle: 'Node.js · PHP 8.3 · Static Edge',
        description:
          'Fast NVMe web hosting with automated Let’s Encrypt SSL, HTTP/3 Brotli caching, and daily offsite snapshots.',
        specLine: 'Anycast Edge · 4 GB RAM',
        icon: <Globe className="w-5 h-5" />,
        matchesPlan: (p) => p.id === 'plan_web_starter',
      },
      {
        id: 'web_cluster',
        title: 'Managed Web Clusters',
        subtitle: 'Isolated Containers · MariaDB & Redis',
        description:
          'Production application stacks with Git deploy hooks, staging environments, managed databases, and edge WAF filtering.',
        specLine: '10 Gbps Edge · WAF Shield',
        icon: <Code2 className="w-5 h-5" />,
        matchesPlan: (p) => p.id === 'plan_web_pro',
      },
    ],
    matchesPlan: (p) => p.category === 'Web Hosting',
  },
  {
    key: 'bot',
    title: 'Bot Hosting',
    subtitle: 'Node.js · Python · Discord',
    description:
      'Persistent 24/7 micro-compute containers with supervisor auto-restart, Git deploy hooks, and real-time console log streaming.',
    specLine: 'Always Online · Low-Jitter',
    imageSrc: '/assets/aistudio/Blog_-_Baytech_Consulting_5b2290d2.jpeg',
    imageAlt: 'HelzerX Bot Hosting automated worker bot interface',
    icon: <Bot className="w-5 h-5" />,
    subServicesHeading: 'Select Bot Hosting Environment',
    subServicesSubtitle: 'Pick an always-online worker node for single bots or a sharded cluster for high-guild communities.',
    subServices: [
      {
        id: 'bot_worker',
        title: 'Discord & Telegram Bot Nodes',
        subtitle: 'Node.js · Python · Go · Rust',
        description:
          'Lightweight 24/7 containers featuring automated process supervision, Git integration, and instant console log access.',
        specLine: 'Always Online · 2 GB RAM',
        icon: <Terminal className="w-5 h-5" />,
        matchesPlan: (p) => p.id === 'plan_bot_lite',
      },
      {
        id: 'bot_cluster',
        title: 'Sharded Bot Clusters',
        subtitle: 'PostgreSQL · Redis · Zero-Downtime',
        description:
          'High-concurrency automation nodes engineered for sharded Discord bots, AI webhook pipelines, and encrypted secrets.',
        specLine: '4 Dedicated vCPU · DB Included',
        icon: <Bot className="w-5 h-5" />,
        matchesPlan: (p) => p.id === 'plan_bot_cluster',
      },
    ],
    matchesPlan: (p) => p.category === 'Bot Hosting',
  },
  {
    key: 'storage',
    title: 'Cloud Storage & Backups',
    subtitle: 'ZFS Mirrors · Immutable',
    description:
      'S3-compatible object buckets and automated Restic/Borg snapshot vaults running on RAID-Z2 NVMe arrays with AES-256 encryption.',
    specLine: 'RAID-Z2 Parity · 25 Gbps',
    imageSrc: '/assets/aistudio/ee07a911-3840-4bf4-adc3-27ea93c1c12d_e4678a3b.jpeg',
    imageAlt: 'HelzerX Cloud Storage and Backups distributed cloud replication',
    icon: <HardDrive className="w-5 h-5" />,
    subServicesHeading: 'Select Storage Architecture',
    subServicesSubtitle: 'Choose immutable S3 object storage or high-capacity multi-region ZFS replication vaults.',
    subServices: [
      {
        id: 'storage_s3',
        title: 'S3 Object & Backup Vaults',
        subtitle: 'S3 Endpoint · Restic & Borg Ready',
        description:
          'Fast RAID-Z2 protected NVMe backup buckets with immutable snapshot locks and 10 Gbps replication throughput.',
        specLine: '500 GB NVMe · RAID-Z2',
        icon: <Database className="w-5 h-5" />,
        matchesPlan: (p) => p.id === 'plan_storage_vault_500',
      },
      {
        id: 'storage_archive',
        title: 'Offsite ZFS Archive & Replication',
        subtitle: 'Multi-Region · AES-256 Encrypted',
        description:
          '2 TB cross-node ZFS send/receive replication archive with zero internal HelzerX egress fees and automated integrity scrubs.',
        specLine: '2 TB Vault · 25 Gbps Mesh',
        icon: <HardDrive className="w-5 h-5" />,
        matchesPlan: (p) => p.id === 'plan_storage_vault_2tb',
      },
    ],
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
    subServicesHeading: 'Select Managed Operations Scope',
    subServicesSubtitle: 'Choose managed Proxmox LXC container nodes or full 24/7 infrastructure SRE operations.',
    subServices: [
      {
        id: 'managed_lxc',
        title: 'Proxmox LXC Managed Nodes',
        subtitle: 'Debian 12 · Ubuntu 24.04 · ZFS',
        description:
          'Managed Linux container clusters with ZFS NVMe mirroring, automated TLS rotation, and instant snapshot rollbacks.',
        specLine: '16 GB RAM · 2.5 Gbps Bridge',
        icon: <Layers className="w-5 h-5" />,
        matchesPlan: (p) => p.id === 'plan_lxc_compute',
      },
      {
        id: 'managed_sre',
        title: '24/7 Cloud Operations & SRE',
        subtitle: 'Hardening · CI/CD · Telemetry',
        description:
          'Full-stack infrastructure engineering covering zero-downtime patching, security telemetry, and redundant cluster mesh.',
        specLine: '8 vCPU HA · 99.98% SLA',
        icon: <Settings2 className="w-5 h-5" />,
        matchesPlan: (p) => p.id === 'plan_managed_ops',
      },
    ],
    matchesPlan: (p) => p.category === 'Server Management' || p.category === 'Managed Cloud Services',
  },
];

export function CloudPage({ onNavigate }: CloudPageProps) {
  const { user, formatPrice } = useAppContext();
  const [plans, setPlans] = useState<CloudPlan[]>([]);
  const [activeServiceCategory, setActiveServiceCategory] = useState<CloudCategoryKey | 'all' | null>(null);
  const [activeSubServiceId, setActiveSubServiceId] = useState<string | 'all' | null>(null);
  const [pteroStatus, setPteroStatus] = useState<PterodactylStatus | null>(null);
  const [loading, setLoading] = useState(true);

  const [selectedPlanId, setSelectedPlanId] = useState('');
  const [selectedLocation, setSelectedLocation] = useState<string>('Singapore');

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

  const activeCategoryMeta =
    activeServiceCategory && activeServiceCategory !== 'all'
      ? CLOUD_SERVICE_CATEGORIES.find((c) => c.key === activeServiceCategory) ?? null
      : null;

  const activeSubServiceMeta =
    activeCategoryMeta && activeSubServiceId && activeSubServiceId !== 'all'
      ? activeCategoryMeta.subServices.find((s) => s.id === activeSubServiceId) ?? null
      : null;

  const selectServiceCategory = (
    next: CloudCategoryKey | 'all' | null,
    subId: string | 'all' | null = null,
  ) => {
    setActiveServiceCategory(next);
    setActiveSubServiceId(next === 'all' ? 'all' : subId);

    if (next && next !== 'all') {
      const cardMeta = CLOUD_SERVICE_CATEGORIES.find((c) => c.key === next);
      if (cardMeta) {
        const subMeta =
          subId && subId !== 'all' ? cardMeta.subServices.find((s) => s.id === subId) : undefined;
        const firstMatch = subMeta
          ? plans.find((p) => subMeta.matchesPlan(p))
          : plans.find((p) => cardMeta.matchesPlan(p));
        if (firstMatch) setSelectedPlanId(firstMatch.id);
      }
    }

    if (next !== null) {
      window.requestAnimationFrame(() => {
        document.getElementById('cloud-plans')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  };

  const selectSubService = (subId: string | 'all' | null) => {
    setActiveSubServiceId(subId);
    if (activeCategoryMeta && subId) {
      if (subId === 'all') {
        const firstMatch = plans.find((p) => activeCategoryMeta.matchesPlan(p));
        if (firstMatch) setSelectedPlanId(firstMatch.id);
      } else {
        const subMeta = activeCategoryMeta.subServices.find((s) => s.id === subId);
        const firstMatch = subMeta ? plans.find((p) => subMeta.matchesPlan(p)) : undefined;
        if (firstMatch) setSelectedPlanId(firstMatch.id);
      }
      window.requestAnimationFrame(() => {
        document.getElementById('cloud-plans')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  };

  const visiblePlans = plans.filter((p) => {
    if (!activeServiceCategory || activeServiceCategory === 'all') return true;
    if (!activeCategoryMeta) return true;
    if (activeSubServiceMeta) return activeSubServiceMeta.matchesPlan(p);
    return activeCategoryMeta.matchesPlan(p);
  });

  const showMinecraftSpecs =
    activeServiceCategory === 'all' ||
    (activeServiceCategory === 'game' &&
      (activeSubServiceId === 'minecraft' || activeSubServiceId === 'all'));

  const showRustSpecs =
    activeServiceCategory === 'game' && activeSubServiceId === 'rust';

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
              <button
                type="button"
                onClick={() => selectServiceCategory('game', 'minecraft')}
                className="group w-full p-6 h-full text-left flex flex-col justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0B] dark:focus-visible:ring-white rounded-[22px]"
              >
                <div>
                  <div className="w-11 h-11 rounded-2xl bg-[#111114] flex items-center justify-center shadow-[0_12px_24px_rgba(10,10,14,0.28)] border border-white/10 dark:border-white/15 transition-transform duration-300 group-hover:scale-105">
                    <Server className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="mt-5 text-base font-bold text-[#0A0A0B] dark:text-[#F4F4F5]">Minecraft Hosting</h3>
                </div>
                <p className="mt-2.5 text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  Paper, Purpur, Forge, and Velocity proxy nodes tuned for stable 20.0 TPS under load.
                </p>
              </button>
            </Surface3D>
            <Surface3D intensity={12} delay={0.05}>
              <button
                type="button"
                onClick={() => selectServiceCategory('vps')}
                className="group w-full p-6 h-full text-left flex flex-col justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0B] dark:focus-visible:ring-white rounded-[22px]"
              >
                <div>
                  <div className="w-11 h-11 rounded-2xl bg-[#111114] flex items-center justify-center shadow-[0_12px_24px_rgba(10,10,14,0.28)] border border-white/10 dark:border-white/15 transition-transform duration-300 group-hover:scale-105">
                    <Cloud className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="mt-5 text-base font-bold text-[#0A0A0B] dark:text-[#F4F4F5]">Proxmox LXC &amp; VPS</h3>
                </div>
                <p className="mt-2.5 text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  Root SSH Debian &amp; Ubuntu containers backed by ECC DDR5 and mirrored ZFS NVMe pools.
                </p>
              </button>
            </Surface3D>
            <Surface3D intensity={12} delay={0.1}>
              <button
                type="button"
                onClick={() => selectServiceCategory('managed')}
                className="group w-full p-6 h-full text-left flex flex-col justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0B] dark:focus-visible:ring-white rounded-[22px]"
              >
                <div>
                  <div className="w-11 h-11 rounded-2xl bg-[#111114] flex items-center justify-center shadow-[0_12px_24px_rgba(10,10,14,0.28)] border border-white/10 dark:border-white/15 transition-transform duration-300 group-hover:scale-105">
                    <Shield className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="mt-5 text-base font-bold text-[#0A0A0B] dark:text-[#F4F4F5]">Server Management</h3>
                </div>
                <p className="mt-2.5 text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  Automated snapshot scheduling, firewall hardening, and 24/7 engineering escalation.
                </p>
              </button>
            </Surface3D>
            <Surface3D intensity={12} delay={0.15}>
              <button
                type="button"
                onClick={() => selectServiceCategory('all')}
                className="group w-full p-6 h-full text-left flex flex-col justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0B] dark:focus-visible:ring-white rounded-[22px]"
              >
                <div>
                  <div className="w-11 h-11 rounded-2xl bg-[#111114] flex items-center justify-center shadow-[0_12px_24px_rgba(10,10,14,0.28)] border border-white/10 dark:border-white/15 transition-transform duration-300 group-hover:scale-105">
                    <Globe className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="mt-5 text-base font-bold text-[#0A0A0B] dark:text-[#F4F4F5]">Global Server Locations</h3>
                </div>
                <p className="mt-2.5 text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  Singapore (sn1.helzerx.cyou), Frankfurt EU, and US-East anycast routing.
                </p>
              </button>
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
                    <article
                      key={category.key}
                      role="button"
                      tabIndex={0}
                      onClick={() => selectServiceCategory(category.key)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          selectServiceCategory(category.key);
                        }
                      }}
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
                        className="absolute inset-0 bg-gradient-to-t from-[#08080A]/95 via-[#09090C]/65 to-[#09090C]/55 transition-opacity duration-500 group-hover:opacity-95"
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
                          <div className="text-xs font-medium text-neutral-100 tabular-nums text-right drop-shadow-sm">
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
                                      From {formatPrice(lowestPrice)}/mo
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

                          <div className="mt-4 pt-3.5 border-t border-white/15 flex items-center justify-between gap-3">
                            <span className="text-xs text-neutral-300 font-medium truncate">
                              {category.specLine}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                selectServiceCategory(category.key);
                              }}
                              className="helzerx-btn-3d-light mb-0.5 px-3.5 py-1.5 rounded-lg inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-wide whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <span>Explore Plans</span>
                              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          ) : activeCategoryMeta && activeSubServiceId === null ? (
            <div>
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-10">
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
                      {activeCategoryMeta.title}
                    </span>
                  </div>

                  <h2 className="mt-1 text-[clamp(1.85rem,3.5vw,2.75rem)] font-extrabold tracking-tight text-[#0A0A0B] dark:text-[#F4F4F5]">
                    {activeCategoryMeta.subServicesHeading}
                  </h2>
                  <p className="mt-2 max-w-[60ch] text-sm text-neutral-600 dark:text-neutral-400">
                    {activeCategoryMeta.subServicesSubtitle}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => selectSubService('all')}
                  className="inline-flex items-center gap-2 self-start lg:self-auto px-4 py-2.5 text-xs font-semibold text-[#0A0A0B] dark:text-[#F4F4F5] bg-white dark:bg-[#141418] border border-black/[0.1] dark:border-white/[0.12] rounded-xl hover:border-black/30 dark:hover:border-white/30 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>View All {activeCategoryMeta.title} Plans</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div
                className={`grid grid-cols-1 gap-6 ${
                  activeCategoryMeta.subServices.length === 2
                    ? 'md:grid-cols-2'
                    : 'md:grid-cols-2 lg:grid-cols-3'
                }`}
              >
                {activeCategoryMeta.subServices.map((sub, idx) => {
                  const matching = plans.filter((p) => sub.matchesPlan(p));
                  const paidPlans = matching.filter((p) => p.price_monthly_usd > 0);
                  const lowestPrice =
                    paidPlans.length > 0
                      ? Math.min(...paidPlans.map((p) => p.price_monthly_usd))
                      : null;

                  if (sub.imageSrc) {
                    return (
                      <article
                        key={sub.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => selectSubService(sub.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            selectSubService(sub.id);
                          }
                        }}
                        className="group relative aspect-[4/3] min-h-[290px] w-full rounded-[22px] overflow-hidden text-left bg-[#111114] border border-black/[0.1] dark:border-white/[0.12] shadow-[0_20px_48px_-18px_rgba(10,10,14,0.34)] dark:shadow-[0_24px_56px_-16px_rgba(0,0,0,0.8)] transition-[transform,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-black/30 dark:hover:border-white/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0B] dark:focus-visible:ring-white cursor-pointer"
                      >
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-br from-[#18181D] via-[#111114] to-[#0A0A0C]"
                        />
                        <img
                          src={sub.imageSrc}
                          alt={sub.imageAlt || `${sub.title} server hosting banner`}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className={`absolute inset-0 w-full h-full object-cover ${sub.imagePosition || 'object-center'} transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06] will-change-transform`}
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-[#08080A]/95 via-[#09090C]/65 to-[#09090C]/45 transition-opacity duration-500 group-hover:opacity-95"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 rounded-[22px] ring-1 ring-inset ring-white/15"
                        />

                        <div className="relative z-10 h-full p-6 md:p-7 flex flex-col justify-between">
                          <div className="flex items-center justify-between gap-3">
                            <div className="w-10 h-10 rounded-xl bg-black/55 backdrop-blur-md border border-white/15 flex items-center justify-center text-white shadow-sm">
                              {sub.icon}
                            </div>
                            <div className="text-xs font-medium text-neutral-100 tabular-nums text-right drop-shadow-sm">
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
                                        From {formatPrice(lowestPrice)}/mo
                                      </span>
                                    </>
                                  )}
                                </>
                              ) : (
                                <span>{sub.specLine}</span>
                              )}
                            </div>
                          </div>

                          <div>
                            <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-neutral-300">
                              {sub.subtitle}
                            </div>
                            <h3 className="mt-1 text-xl md:text-2xl font-extrabold tracking-tight text-white">
                              {sub.title}
                            </h3>
                            <p className="mt-2 text-xs md:text-[13px] text-neutral-200/90 leading-relaxed line-clamp-2">
                              {sub.description}
                            </p>

                            <div className="mt-4 pt-3.5 border-t border-white/15 flex items-center justify-between gap-3">
                              <span className="text-xs text-neutral-300 font-medium truncate">
                                {sub.specLine}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  selectSubService(sub.id);
                                }}
                                className="helzerx-btn-3d-light mb-0.5 px-3.5 py-1.5 rounded-lg inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-wide whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                <span>View Plans</span>
                                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  }

                  return (
                    <Surface3D key={sub.id} intensity={14} delay={idx * 0.05}>
                      <article
                        role="button"
                        tabIndex={0}
                        onClick={() => selectSubService(sub.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            selectSubService(sub.id);
                          }
                        }}
                        className="group w-full h-full p-7 text-left flex flex-col justify-between cursor-pointer focus-visible:outline-none"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-3">
                            <div className="w-11 h-11 rounded-2xl bg-[#111114] dark:bg-white text-white dark:text-[#0A0A0B] flex items-center justify-center shadow-[0_12px_24px_rgba(10,10,14,0.22)] border border-white/10">
                              {sub.icon}
                            </div>
                            <div className="text-xs font-medium text-neutral-500 dark:text-neutral-400 tabular-nums text-right">
                              {matching.length > 0 ? (
                                <>
                                  <span>
                                    {matching.length} {matching.length === 1 ? 'Plan' : 'Plans'}
                                  </span>
                                  {lowestPrice !== null && (
                                    <>
                                      <span aria-hidden="true" className="mx-1.5 text-neutral-400 dark:text-neutral-600">
                                        ·
                                      </span>
                                      <span className="font-semibold text-[#0A0A0B] dark:text-white">
                                        From {formatPrice(lowestPrice)}/mo
                                      </span>
                                    </>
                                  )}
                                </>
                              ) : (
                                <span>{sub.specLine}</span>
                              )}
                            </div>
                          </div>

                          <div className="mt-5 text-[11px] font-semibold uppercase tracking-[0.12em] text-neutral-500 dark:text-neutral-400">
                            {sub.subtitle}
                          </div>
                          <h3 className="mt-1 text-xl font-bold tracking-tight text-[#0A0A0B] dark:text-[#F4F4F5]">
                            {sub.title}
                          </h3>
                          <p className="mt-2.5 text-xs md:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                            {sub.description}
                          </p>
                        </div>

                        <div className="mt-6 pt-4 border-t border-black/[0.08] dark:border-white/[0.1] flex items-center justify-between gap-3">
                          <span className="text-xs text-neutral-500 dark:text-neutral-400 font-medium truncate">
                            {sub.specLine}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              selectSubService(sub.id);
                            }}
                            className="helzerx-btn-3d mb-0.5 px-3.5 py-1.5 rounded-lg inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-wide whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <span>View Plans</span>
                            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                          </button>
                        </div>
                      </article>
                    </Surface3D>
                  );
                })}
              </div>
            </div>
          ) : (
            <div>
              <div className="mb-8">
                <div className="flex flex-wrap items-center gap-4 mb-3">
                  {activeCategoryMeta ? (
                    <button
                      type="button"
                      onClick={() => selectSubService(null)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 dark:text-neutral-300 hover:text-[#0A0A0B] dark:hover:text-white cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Back to {activeCategoryMeta.title}</span>
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => selectServiceCategory(null)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 dark:text-neutral-400 hover:text-[#0A0A0B] dark:hover:text-white cursor-pointer"
                  >
                    {!activeCategoryMeta && <ArrowLeft className="w-3.5 h-3.5" />}
                    <span>All Cloud Categories</span>
                  </button>
                </div>

                <div className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  <span>HelzerX Cloud</span>
                  <span aria-hidden="true" className="mx-2 text-neutral-400 dark:text-neutral-600">/</span>
                  <span className="font-semibold text-[#0A0A0B] dark:text-white">
                    {activeCategoryMeta ? activeCategoryMeta.title : 'All Hosting Plans'}
                  </span>
                  {activeSubServiceMeta && (
                    <>
                      <span aria-hidden="true" className="mx-2 text-neutral-400 dark:text-neutral-600">/</span>
                      <span className="font-semibold text-[#0A0A0B] dark:text-white">
                        {activeSubServiceMeta.title}
                      </span>
                    </>
                  )}
                </div>

                <h2 className="mt-1 text-[clamp(1.85rem,3.5vw,2.75rem)] font-extrabold tracking-tight text-[#0A0A0B] dark:text-[#F4F4F5]">
                  {activeSubServiceMeta
                    ? `${activeSubServiceMeta.title} Plans`
                    : activeCategoryMeta
                      ? `${activeCategoryMeta.title} Plans`
                      : 'All Hosting Plans'}
                </h2>
                <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400 max-w-[60ch]">
                  {activeSubServiceMeta?.description ||
                    activeCategoryMeta?.description ||
                    'Select a tier from the live catalog to launch your cloud infrastructure.'}
                </p>
              </div>

              {loading ? (
                <div className="py-12 flex items-center justify-center gap-2 text-sm text-neutral-600 dark:text-neutral-400">
                  <Loader2 className="w-4 h-4 animate-spin text-[#0A0A0B] dark:text-white" />
                  <span>Loading compute tiers...</span>
                </div>
              ) : activeServiceCategory === 'game' ? (
                <GamePlansCarousel
                  key={activeSubServiceId || 'all'}
                  plans={visiblePlans}
                  planBanners={PLAN_BANNERS}
                  formatPrice={formatPrice}
                  theme={
                    GAME_SHOWCASE_THEMES[activeSubServiceId || 'all'] ||
                    GAME_SHOWCASE_THEMES.all
                  }
                  onBuyPlan={(planId) => {
                    setSelectedPlanId(planId);
                    onNavigate(user ? 'dashboard' : 'auth');
                  }}
                  onAskAdvice={() => onNavigate('contact')}
                  renderSaleTag={() => <HangingSaleTag />}
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {visiblePlans.map((plan, idx) => {
                    let features: string[] = [];
                    try {
                      features = JSON.parse(plan.features_json || '[]');
                    } catch {
                      features = [];
                    }
                    const isMinecraftPlan = plan.category === 'Minecraft';
                    const isRustPlan = plan.category === 'Rust';
                    const bannerSrc = PLAN_BANNERS[plan.id] || PLAN_BANNERS[plan.name];
                    const displayCategory = isMinecraftPlan
                      ? 'Game Servers · Minecraft'
                      : isRustPlan
                        ? 'Game Servers · Rust'
                        : plan.category;
                    return (
                      <div key={plan.id} className="relative group/mc-card h-full">
                        {isMinecraftPlan && <HangingSaleTag />}
                        <Surface3D
                          intensity={14}
                          delay={Math.min(idx, 6) * 0.04}
                          variant="light"
                          className="h-full"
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
                                  alt={`${plan.name} ${isRustPlan ? 'Rust' : 'Minecraft'} Server Hosting Banner`}
                                  loading="lazy"
                                  decoding="async"
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                                />
                                <div
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/35 to-transparent"
                                />
                              </div>
                            )}

                            <div className="flex-1 flex flex-col justify-between p-7">
                              <div>
                                <div className="flex items-center justify-between gap-2 text-xs">
                                  <span className="font-semibold text-neutral-600 dark:text-neutral-400">
                                    {displayCategory}
                                  </span>
                                  <span className="text-neutral-500 dark:text-neutral-400">
                                    {plan.location}
                                  </span>
                                </div>
                                <h3 className="mt-2 text-xl font-bold text-[#0A0A0B] dark:text-[#F4F4F5]">
                                  {plan.name}
                                </h3>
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
                                onClick={() => {
                                  setSelectedPlanId(plan.id);
                                  onNavigate(user ? 'dashboard' : 'auth');
                                }}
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

          {showRustSpecs && (
            <div className="mt-12 space-y-6">
              <Surface3D intensity={6}>
                <div className="p-6 md:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                      Included With Every Rust Plan
                    </div>
                    <p className="text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
                      Instant setup, high-speed NVMe storage, DDoS protection, Rust Dedicated Server
                      support, Oxide / uMod plugin support, automated backups, full server control,
                      and 24/7 monitoring &amp; support.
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
                        Reliable Rust Infrastructure
                      </h3>
                      <p className="mt-2 text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                        Built for Rust communities with high-performance infrastructure, optimized
                        server resources, and reliable network connectivity.
                      </p>
                      <ul className="mt-4 space-y-2 border-t border-black/[0.06] dark:border-white/[0.08] pt-4 text-xs text-neutral-700 dark:text-neutral-300">
                        {[
                          'High-Performance NVMe Storage',
                          'High-Frequency CPU Resources',
                          'Multiple Global Locations',
                          'Network Monitoring',
                          'Resource Isolation',
                          'Rust Server Optimization',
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
                        Choose the location closest to your players for better latency. Click a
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
                          Built for Rust Communities
                        </h3>
                        <p className="mt-2 text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                          HelzerX Cloud provides reliable Rust game server hosting for survival
                          communities, competitive players, and server owners.
                        </p>
                        <ul className="mt-4 space-y-2 border-t border-black/[0.06] dark:border-white/[0.08] pt-4 text-xs text-neutral-700 dark:text-neutral-300">
                          {[
                            'Vanilla & Modded Rust Servers',
                            'Custom Maps & World Sizes',
                            'Oxide / uMod Plugin Support',
                            'Flexible Server Configuration',
                            'Reliable Performance for Growing Communities',
                          ].map((item) => (
                            <li key={item} className="flex items-center gap-2">
                              <Check className="w-3.5 h-3.5 text-[#0A0A0B] dark:text-white shrink-0" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="border-t md:border-t-0 md:border-l border-black/[0.08] dark:border-white/[0.1] pt-4 md:pt-0 md:pl-6">
                        <h3 className="text-base font-bold text-[#0A0A0B] dark:text-[#F4F4F5]">
                          Important Information
                        </h3>
                        <p className="mt-2 text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                          Rust servers require significant CPU and memory resources. The 4GB plan
                          is intended for small or lightweight servers. For larger maps, more
                          players, or modded servers, we recommend 8GB RAM or higher.
                        </p>
                        <p className="mt-3 text-xs text-neutral-500 dark:text-neutral-400">
                          Before purchasing, please review our published service policies:
                        </p>
                        <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs font-semibold">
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

        </div>
      </section>
    </div>
  );
}
