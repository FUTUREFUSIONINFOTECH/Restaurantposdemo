import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Crown,
  Globe,
  LogIn,
  Maximize2,
  Monitor,
  RotateCw,
  ShieldCheck,
  Smartphone,
  Tablet,
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

export type DeviceMode = 'monitor' | 'tablet' | 'mobile' | 'full';
export type DemoExperience = 'staff' | 'super-admin' | 'customer-web' | 'customer-app';
type TabletOrientation = 'portrait' | 'landscape';

interface DeviceShowcaseProps {
  children: React.ReactNode;
}

const DEVICE_DIMENSIONS: Record<
  Exclude<DeviceMode, 'full'>,
  { width: number; height: number }
> = {
  monitor: { width: 1280, height: 760 },
  tablet: { width: 820, height: 1080 },
  mobile: { width: 390, height: 800 },
};

const EXPERIENCE_CONFIG: Record<
  DemoExperience,
  { label: string; route: string; defaultDevice: DeviceMode }
> = {
  staff: { label: 'Staff & Admin', route: '/', defaultDevice: 'monitor' },
  'super-admin': { label: 'Super Admin', route: '/super-admin', defaultDevice: 'monitor' },
  'customer-web': { label: 'Customer Website', route: '/customer-web', defaultDevice: 'monitor' },
  'customer-app': { label: 'Customer App', route: '/customer-app', defaultDevice: 'mobile' },
};

function getInitialExperience(): DemoExperience {
  const params = new URLSearchParams(window.location.search);
  const view = params.get('view');
  if (
    view === 'staff' ||
    view === 'super-admin' ||
    view === 'customer-web' ||
    view === 'customer-app'
  ) {
    return view;
  }
  // Remove Vite's deployment base (for example /Restaurantposdemo/)
  // before matching application routes. This works both locally and on GitHub Pages.
  const basePath = import.meta.env.BASE_URL;
  const pathname = window.location.pathname;
  const path = pathname.startsWith(basePath)
    ? `/${pathname.slice(basePath.length)}`
    : pathname;
  if (path === '/customer-web') return 'customer-web';
  if (path === '/customer-app') return 'customer-app';
  if (path === '/super-admin') return 'super-admin';
  return 'staff';
}

function getInitialDeviceMode(initialExp: DemoExperience): DeviceMode {
  const params = new URLSearchParams(window.location.search);
  const paramDevice = params.get('device');
  if (
    paramDevice === 'monitor' ||
    paramDevice === 'tablet' ||
    paramDevice === 'mobile' ||
    paramDevice === 'full'
  ) {
    return paramDevice;
  }
  if (window.innerWidth < 768 && initialExp !== 'customer-app') {
    return 'full';
  }
  return EXPERIENCE_CONFIG[initialExp].defaultDevice;
}

export function DeviceShowcase({ children }: DeviceShowcaseProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(window.location.search);
  // Any app loaded inside the device preview iframe must render only its page content.
  // The frame check is a fallback in case a host or redirect drops the embedded query.
  const isEmbedded =
    params.get('embedded') === '1' ||
    (typeof window !== 'undefined' && window.self !== window.top);

  const [experience, setExperience] = useState<DemoExperience>(() => getInitialExperience());
  const [device, setDevice] = useState<DeviceMode>(() => getInitialDeviceMode(getInitialExperience()));
  const [tabletOrientation, setTabletOrientation] = useState<TabletOrientation>('landscape');
  const [copiedDevice, setCopiedDevice] = useState<string | null>(null);
  const [frameNonce, setFrameNonce] = useState<number>(0);
  const [iframeRoute, setIframeRoute] = useState<string>(() => {
    const initialExp = getInitialExperience();
    return EXPERIENCE_CONFIG[initialExp].route;
  });
  const [scale, setScale] = useState<number>(1);
  const stageRef = useRef<HTMLDivElement | null>(null);

  // If opened in Full Screen mode directly via ?view=..., navigate SPA router to match
  useEffect(() => {
    if (!isEmbedded && device === 'full' && experience !== 'staff') {
      const targetPath = EXPERIENCE_CONFIG[experience].route;
      if (location.pathname !== targetPath) {
        navigate(`${targetPath}${window.location.search}`, { replace: true });
      }
    }
  }, [isEmbedded, device, experience, location.pathname, navigate]);

  const activeDims =
    device === 'full'
      ? { width: 1280, height: 760 }
      : device === 'tablet' && tabletOrientation === 'landscape'
      ? { width: 1080, height: 740 }
      : DEVICE_DIMENSIONS[device];

  useEffect(() => {
    if (isEmbedded || device === 'full') {
      setScale(1);
      return;
    }

    const computeScale = () => {
      const container = stageRef.current;
      if (!container) return;
      const paddingX = device === 'monitor' ? 64 : 48;
      const paddingY = device === 'monitor' ? 120 : 64;
      const availW = Math.max(260, container.clientWidth - paddingX);
      const availH = Math.max(320, container.clientHeight - paddingY);
      const nextScale = Math.min(1, availW / activeDims.width, availH / activeDims.height);
      setScale(Number(nextScale.toFixed(3)));
    };

    computeScale();
    const observer = new ResizeObserver(computeScale);
    if (stageRef.current) observer.observe(stageRef.current);
    window.addEventListener('resize', computeScale);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', computeScale);
    };
  }, [isEmbedded, device, activeDims.width, activeDims.height]);

  const syncUrlParams = (nextExp: DemoExperience, nextDevice: DeviceMode) => {
    const url = new URL(window.location.href);
    url.searchParams.set('view', nextExp);
    url.searchParams.set('device', nextDevice);
    window.history.replaceState({}, '', url.toString());
  };

  const handleSelectDevice = (next: DeviceMode) => {
    setDevice(next);
    syncUrlParams(experience, next);
  };

  const handleSelectExperience = (nextExp: DemoExperience) => {
    const nextConfig = EXPERIENCE_CONFIG[nextExp];
    setExperience(nextExp);
    setIframeRoute(nextConfig.route);
    setDevice(nextConfig.defaultDevice);
    syncUrlParams(nextExp, nextConfig.defaultDevice);
  };

  const handleOpenSignInScreen = () => {
    try {
      if (experience === 'customer-web' || experience === 'customer-app') {
        localStorage.removeItem('grandeur_hms_demo_customer_id');
      } else {
        localStorage.removeItem('grandeur_hms_demo_user_id');
      }
    } catch {
      // ignore storage errors
    }
    setFrameNonce((n) => n + 1);
  };

  const handleCopyShareLink = async (targetDevice: DeviceMode) => {
    // Include the repository base path in shared GitHub Pages links.
    const url = new URL(import.meta.env.BASE_URL, window.location.origin);
    url.searchParams.set('view', experience);
    url.searchParams.set('device', targetDevice);
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopiedDevice(targetDevice);
      setTimeout(() => setCopiedDevice(null), 2000);
    } catch {
      setCopiedDevice(targetDevice);
      setTimeout(() => setCopiedDevice(null), 2000);
    }
  };

  if (isEmbedded || device === 'full') {
    return (
      <div className="relative min-h-screen">
        {!isEmbedded && (
          <div className="no-print fixed bottom-4 right-4 z-50">
            <button
              type="button"
              onClick={() => handleSelectDevice(EXPERIENCE_CONFIG[experience].defaultDevice === 'mobile' ? 'mobile' : 'monitor')}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-neutral-900 px-3.5 py-2 text-xs font-medium text-white shadow-lg hover:bg-neutral-800"
            >
              <Monitor className="h-3.5 w-3.5 text-emerald-400" />
              <span>Device Frames</span>
            </button>
          </div>
        )}
        {children}
      </div>
    );
  }

  // iframe routes must include Vite's base path. Without it, GitHub Pages
  // requests /customer-app instead of /Restaurantposdemo/customer-app (404).
  const normalizedIframeRoute = iframeRoute.replace(/^\/+/, '');
  const iframePath = `${import.meta.env.BASE_URL}${normalizedIframeRoute}`;
  const iframeUrl = new URL(iframePath, window.location.origin);
  iframeUrl.searchParams.set('embedded', '1');
  const iframeSrc = `${iframeUrl.pathname}${iframeUrl.search}${iframeUrl.hash}`;

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-slate-950 text-slate-100">
      {/* Presentation Control Bar */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-neutral-900 px-4 py-2.5 sm:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-display text-sm font-bold tracking-tight text-white whitespace-nowrap">
            Grandeur HMS
          </span>

          {/* Experience Selector */}
          <div className="flex items-center gap-1 rounded-lg bg-neutral-950 p-1 ring-1 ring-slate-800">
            <button
              type="button"
              onClick={() => handleSelectExperience('staff')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                experience === 'staff'
                  ? 'bg-slate-800 text-emerald-400'
                  : 'text-slate-300 hover:bg-neutral-800 hover:text-white'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Staff HMS</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectExperience('super-admin')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                experience === 'super-admin'
                  ? 'bg-slate-800 text-emerald-400'
                  : 'text-slate-300 hover:bg-neutral-800 hover:text-white'
              }`}
            >
              <Crown className="h-3.5 w-3.5" />
              <span>Super Admin</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectExperience('customer-web')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                experience === 'customer-web'
                  ? 'bg-slate-800 text-emerald-400'
                  : 'text-slate-300 hover:bg-neutral-800 hover:text-white'
              }`}
            >
              <Globe className="h-3.5 w-3.5" />
              <span>Customer Web</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectExperience('customer-app')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                experience === 'customer-app'
                  ? 'bg-slate-800 text-emerald-400'
                  : 'text-slate-300 hover:bg-neutral-800 hover:text-white'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              <span>Customer App</span>
            </button>
          </div>
        </div>

        {/* Device Selector */}
        <div className="flex items-center gap-1 rounded-lg bg-neutral-950 p-1 ring-1 ring-slate-800">
          <button
            type="button"
            onClick={() => handleSelectDevice('monitor')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              device === 'monitor'
                ? 'bg-emerald-600 text-white'
                : 'text-slate-300 hover:bg-neutral-800 hover:text-white'
            }`}
          >
            <Monitor className="h-3.5 w-3.5" />
            <span>Monitor</span>
          </button>
          <button
            type="button"
            onClick={() => handleSelectDevice('tablet')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              device === 'tablet'
                ? 'bg-emerald-600 text-white'
                : 'text-slate-300 hover:bg-neutral-800 hover:text-white'
            }`}
          >
            <Tablet className="h-3.5 w-3.5" />
            <span>Tablet</span>
          </button>
          <button
            type="button"
            onClick={() => handleSelectDevice('mobile')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              device === 'mobile'
                ? 'bg-emerald-600 text-white'
                : 'text-slate-300 hover:bg-neutral-800 hover:text-white'
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" />
            <span>Mobile</span>
          </button>
          <button
            type="button"
            onClick={() => handleSelectDevice('full')}
            className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-neutral-800 hover:text-white whitespace-nowrap"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Full Screen</span>
          </button>
        </div>

        {/* Orientation + Direct Link Share */}
        <div className="flex items-center gap-2">
          {device === 'tablet' && (
            <button
              type="button"
              onClick={() =>
                setTabletOrientation((prev) =>
                  prev === 'landscape' ? 'portrait' : 'landscape'
                )
              }
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-neutral-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-neutral-700 whitespace-nowrap"
            >
              <RotateCw className="h-3.5 w-3.5" />
              <span>{tabletOrientation === 'landscape' ? 'Landscape' : 'Portrait'}</span>
            </button>
          )}

          <select
            aria-label="Quick jump inside frame"
            value={iframeRoute}
            onChange={(e) => {
              const val = e.target.value;
              setIframeRoute(val);
              if (val === '/customer-web') setExperience('customer-web');
              else if (val === '/customer-app') setExperience('customer-app');
              else if (val === '/super-admin') setExperience('super-admin');
              else setExperience('staff');
            }}
            className="hidden rounded-md border border-slate-700 bg-neutral-800 px-2.5 py-1.5 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none xl:block"
          >
            <option value="/">Staff / Admin Dashboard</option>
            <option value="/super-admin">Super Admin Portal</option>
            <option value="/customer-web">Customer Website</option>
            <option value="/customer-app">Customer Mobile App</option>
            <option value="/pos">POS Billing</option>
            <option value="/tables">Tables</option>
            <option value="/kds">Kitchen Display (KDS)</option>
            <option value="/reception">Reception</option>
            <option value="/reservations">Reservations</option>
            <option value="/menu">Menu Management</option>
            <option value="/reports">Reports</option>
          </select>

          <button
            type="button"
            onClick={handleOpenSignInScreen}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-neutral-800 px-3 py-1.5 text-xs font-medium text-emerald-400 hover:bg-neutral-700 whitespace-nowrap"
            title="Show Sign-In Page for the selected portal"
          >
            <LogIn className="h-3.5 w-3.5" />
            <span>Sign-In Screen</span>
          </button>

          <button
            type="button"
            onClick={() => void handleCopyShareLink(device)}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-neutral-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-neutral-700 whitespace-nowrap"
          >
            {copiedDevice === device ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span>Link Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy {EXPERIENCE_CONFIG[experience].label} Link</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Hardware Frame Stage */}
      <div
        ref={stageRef}
        className="relative flex flex-1 items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_top,_#1e293b_0%,_#090d16_70%)] p-4"
      >
        {/* Scaled Hardware Chassis */}
        <div
          style={{
            transform: `scale(${scale})`,
            transformOrigin: 'center center',
          }}
          className="transition-transform duration-200"
        >
          {device === 'monitor' && (
            <div className="flex flex-col items-center">
              {/* Monitor Bezel */}
              <div className="rounded-2xl border border-slate-700 bg-neutral-900 p-3.5 shadow-[0_25px_70px_rgba(0,0,0,0.65)]">
                {/* Top Camera Dot */}
                <div className="mb-2 flex items-center justify-center">
                  <div className="h-1.5 w-1.5 rounded-full bg-slate-700" />
                </div>
                <div
                  style={{ width: activeDims.width, height: activeDims.height }}
                  className="overflow-hidden rounded-lg bg-white ring-1 ring-slate-800"
                >
                  <iframe
                    key={`monitor-${iframeRoute}-${frameNonce}`}
                    src={iframeSrc}
                    title={`Grandeur HMS — ${EXPERIENCE_CONFIG[experience].label} Desktop`}
                    className="h-full w-full border-0"
                  />
                </div>
                <div className="mt-2.5 flex items-center justify-center">
                  <span className="font-display text-[11px] font-medium tracking-wide text-slate-400 uppercase">
                    GRANDEUR HMS · {EXPERIENCE_CONFIG[experience].label} (DESKTOP)
                  </span>
                </div>
              </div>
              {/* Monitor Neck & Base Stand */}
              <div className="h-10 w-24 bg-gradient-to-b from-neutral-700 to-neutral-800 shadow-inner" />
              <div className="h-3 w-64 rounded-full bg-gradient-to-r from-neutral-800 via-neutral-600 to-neutral-800 shadow-lg" />
            </div>
          )}

          {device === 'tablet' && (
            <div className="rounded-[28px] border border-slate-700 bg-neutral-900 p-4 shadow-[0_25px_70px_rgba(0,0,0,0.65)]">
              <div className="mb-2 flex items-center justify-center gap-2">
                <div className="h-2 w-2 rounded-full bg-slate-700" />
                <span className="font-mono text-[10px] text-slate-500 uppercase">
                  {EXPERIENCE_CONFIG[experience].label} · TABLET ({tabletOrientation})
                </span>
              </div>
              <div
                style={{ width: activeDims.width, height: activeDims.height }}
                className="overflow-hidden rounded-[14px] bg-white ring-1 ring-slate-800"
              >
                <iframe
                  key={`tablet-${tabletOrientation}-${iframeRoute}-${frameNonce}`}
                  src={iframeSrc}
                  title={`Grandeur HMS — ${EXPERIENCE_CONFIG[experience].label} Tablet`}
                  className="h-full w-full border-0"
                />
              </div>
            </div>
          )}

          {device === 'mobile' && (
            <div className="relative rounded-[44px] border-2 border-slate-700 bg-neutral-900 p-3 shadow-[0_25px_70px_rgba(0,0,0,0.7)]">
              {/* Side Hardware Buttons */}
              <div className="absolute -left-1 top-28 h-10 w-1 rounded-l bg-slate-700" />
              <div className="absolute -left-1 top-42 h-12 w-1 rounded-l bg-slate-700" />
              <div className="absolute -right-1 top-32 h-14 w-1 rounded-r bg-slate-700" />

              {/* Top Dynamic Island */}
              <div className="mb-2 flex items-center justify-center">
                <div className="flex h-5 w-24 items-center justify-end rounded-full bg-black px-2">
                  <div className="h-2 w-2 rounded-full bg-slate-800" />
                </div>
              </div>

              <div
                style={{ width: activeDims.width, height: activeDims.height }}
                className="overflow-hidden rounded-[28px] bg-white ring-1 ring-slate-800"
              >
                <iframe
                  key={`mobile-${iframeRoute}-${frameNonce}`}
                  src={iframeSrc}
                  title={`Grandeur HMS — ${EXPERIENCE_CONFIG[experience].label} Mobile`}
                  className="h-full w-full border-0"
                />
              </div>

              {/* Bottom Home Indicator */}
              <div className="mt-2.5 flex justify-center">
                <div className="h-1 w-28 rounded-full bg-slate-600" />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
