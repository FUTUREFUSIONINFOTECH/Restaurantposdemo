import React, { useEffect, useState } from 'react';
import {
  Building2,
  ChefHat,
  ClipboardCheck,
  Crown,
  Eye,
  EyeOff,
  Globe,
  ShieldCheck,
  Smartphone,
  Truck,
  UserCheck,
  Utensils,
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDemoStore } from '../context/DemoStoreContext.tsx';
import type { DemoRole } from '../types/index.ts';

export type SignInPortal = 'HOTEL' | 'SUPER_ADMIN' | 'CUSTOMER';

interface AuthPageProps {
  defaultPortal?: SignInPortal;
}

const HOTEL_DEMO_ACCOUNTS: {
  role: DemoRole;
  title: string;
  email: string;
  password: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    role: 'ADMIN',
    title: 'Hotel Admin / Owner',
    email: 'admin@grandeur.com',
    password: 'admin123',
    description: 'Full analytics, menu, staff, settings & reports',
    icon: ShieldCheck,
  },
  {
    role: 'RECEPTION',
    title: 'Reception / Cashier',
    email: 'reception@grandeur.com',
    password: 'demo123',
    description: 'POS billing, ready alerts, tables & reservations',
    icon: ClipboardCheck,
  },
  {
    role: 'WAITER',
    title: 'Waiter',
    email: 'waiter@grandeur.com',
    password: 'demo123',
    description: 'Table selection, dine-in POS orders & serving',
    icon: Utensils,
  },
  {
    role: 'KITCHEN',
    title: 'Kitchen Staff',
    email: 'kitchen@grandeur.com',
    password: 'demo123',
    description: 'Real-time Kitchen Display System (KDS) & KOTs',
    icon: ChefHat,
  },
  {
    role: 'DELIVERY',
    title: 'Delivery Staff',
    email: 'delivery@grandeur.com',
    password: 'demo123',
    description: 'Assigned deliveries & pickup status updates',
    icon: Truck,
  },
];

export function AuthPage({ defaultPortal }: AuthPageProps) {
  const { login, customerLogin, customerRegister, state } = useDemoStore();
  const location = useLocation();
  const navigate = useNavigate();

  const initialPortal: SignInPortal =
    defaultPortal ||
    (location.pathname === '/super-admin' ? 'SUPER_ADMIN' : 'HOTEL');

  const [portal, setPortal] = useState<SignInPortal>(initialPortal);

  useEffect(() => {
    if (defaultPortal) {
      setPortal(defaultPortal);
    } else if (location.pathname === '/super-admin') {
      setPortal('SUPER_ADMIN');
    }
  }, [defaultPortal, location.pathname]);

  // Hotel / Super Admin credentials state
  const [email, setEmail] = useState(
    initialPortal === 'SUPER_ADMIN' ? 'superadmin@grandeur.com' : 'admin@grandeur.com'
  );
  const [password, setPassword] = useState(
    initialPortal === 'SUPER_ADMIN' ? 'super123' : 'admin123'
  );
  const [showPassword, setShowPassword] = useState(false);

  // Customer auth state
  const [custMode, setCustMode] = useState<'SIGNIN' | 'REGISTER'>('SIGNIN');
  const [custIdentifier, setCustIdentifier] = useState('customer@grandeur.com');
  const [custPassword, setCustPassword] = useState('cust123');
  const [custName, setCustName] = useState('');
  const [custMobile, setCustMobile] = useState('');
  const [custEmail, setCustEmail] = useState('');
  const [custAddress, setCustAddress] = useState('');
  const [custTarget, setCustTarget] = useState<'WEB' | 'APP'>('WEB');

  const [error, setError] = useState<string | null>(null);

  const handlePortalSwitch = (next: SignInPortal) => {
    setPortal(next);
    setError(null);
    if (next === 'SUPER_ADMIN') {
      setEmail('superadmin@grandeur.com');
      setPassword('super123');
    } else if (next === 'HOTEL') {
      setEmail('admin@grandeur.com');
      setPassword('admin123');
    }
  };

  const handleStaffOrSuperAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const result = login(email, password);
    if (!result.ok) {
      setError(result.error || 'Unable to sign in.');
      return;
    }
    if (portal === 'SUPER_ADMIN' || email.trim().toLowerCase() === 'superadmin@grandeur.com') {
      navigate('/super-admin');
    } else {
      navigate('/');
    }
  };

  const handleQuickDemoLogin = (demoEmail: string, demoPassword: string, targetRoute: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError(null);
    const result = login(demoEmail, demoPassword);
    if (!result.ok) {
      setError(result.error || 'Unable to sign in.');
      return;
    }
    navigate(targetRoute);
  };

  const handleCustomerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (custMode === 'SIGNIN') {
      const res = customerLogin(custIdentifier, custPassword);
      if (!res.ok) {
        setError(res.error || 'Invalid customer credentials.');
        return;
      }
    } else {
      const res = customerRegister({
        name: custName,
        email: custEmail,
        mobile: custMobile,
        password: custPassword,
        address: custAddress,
      });
      if (!res.ok) {
        setError(res.error || 'Unable to register account.');
        return;
      }
    }
    navigate(custTarget === 'APP' ? '/customer-app' : '/customer-web');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Demo Mode Top Banner */}
      <div className="border-b border-emerald-200 bg-emerald-50 px-4 py-2 text-center text-xs text-emerald-900">
        <span className="font-mono font-semibold uppercase tracking-wide">DEMO MODE</span>
        <span className="mx-2" aria-hidden="true">·</span>
        <span>
          Separate Sign-In Portals for Customer, Hotel Staff &amp; Super Admin · Powered by
          localStorage
        </span>
      </div>

      {/* Portal Switcher Bar */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-900 text-emerald-400">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-lg font-bold tracking-tight text-slate-900">
                Grandeur HMS
              </h1>
              <p className="text-xs text-slate-500">
                {state.settings.hotelName} · Unified Sign-In Portal
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handlePortalSwitch('HOTEL')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
                portal === 'HOTEL'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-700 hover:bg-white'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Hotel Staff Sign In</span>
            </button>
            <button
              type="button"
              onClick={() => handlePortalSwitch('SUPER_ADMIN')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
                portal === 'SUPER_ADMIN'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-700 hover:bg-white'
              }`}
            >
              <Crown className="h-3.5 w-3.5 text-emerald-500" />
              <span>Super Admin Sign In</span>
            </button>
            <button
              type="button"
              onClick={() => handlePortalSwitch('CUSTOMER')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
                portal === 'CUSTOMER'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-700 hover:bg-white'
              }`}
            >
              <UserCheck className="h-3.5 w-3.5" />
              <span>Customer Sign In</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:items-start lg:py-12">
        {/* Left Context & Quick Demo Cards */}
        <div className="space-y-6 lg:col-span-7">
          {portal === 'HOTEL' && (
            <>
              <div className="space-y-2">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-700">
                  HOTEL &amp; RESTAURANT OPERATIONS
                </p>
                <h2 className="font-display text-3xl font-semibold tracking-tight text-slate-900 [text-wrap:balance]">
                  Hotel Staff &amp; Owner Sign In
                </h2>
                <p className="max-w-xl text-sm leading-relaxed text-slate-600">
                  Sign in with any hotel role account below or enter demo credentials on the right
                  to manage POS billing, kitchen KOTs, tables, and daily revenue.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {HOTEL_DEMO_ACCOUNTS.map((acc) => {
                  const Icon = acc.icon;
                  const target =
                    acc.role === 'RECEPTION'
                      ? '/reception'
                      : acc.role === 'WAITER'
                      ? '/pos'
                      : acc.role === 'KITCHEN'
                      ? '/kds'
                      : acc.role === 'DELIVERY'
                      ? '/takeaway-delivery'
                      : '/';
                  return (
                    <button
                      key={acc.role}
                      type="button"
                      onClick={() => handleQuickDemoLogin(acc.email, acc.password, target)}
                      className="flex items-start gap-3 rounded-lg border border-slate-200 bg-white p-4 text-left transition-colors hover:border-emerald-500 hover:bg-emerald-50/40"
                    >
                      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-slate-900 text-emerald-400">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-sm font-semibold text-slate-900">
                            {acc.title}
                          </span>
                          <span className="text-xs font-medium text-emerald-700">Sign In</span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">{acc.description}</p>
                        <p className="mt-1.5 font-mono text-[11px] text-slate-600">
                          {acc.email} · {acc.password}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {portal === 'SUPER_ADMIN' && (
            <div className="space-y-5">
              <div className="space-y-2">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-700">
                  ENTERPRISE EXECUTIVE PORTAL
                </p>
                <h2 className="font-display text-3xl font-semibold tracking-tight text-slate-900 [text-wrap:balance]">
                  Super Admin Multi-Property Sign In
                </h2>
                <p className="max-w-xl text-sm leading-relaxed text-slate-600">
                  Restricted executive sign-in for controlling multiple hotel &amp; restaurant
                  branches, subscription plans, global GST policies, and customer channels.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-emerald-400">
                    <Crown className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-display text-base font-semibold text-slate-900">
                      Super Admin Demo Account
                    </h3>
                    <p className="mt-1 text-xs text-slate-600">
                      Manages {state.branches.length} restaurant branches, plans (Enterprise / Pro /
                      Starter), branch active/suspend toggles, and global tax settings.
                    </p>
                    <p className="mt-2 font-mono text-xs text-slate-800">
                      superadmin@grandeur.com · super123
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleQuickDemoLogin('superadmin@grandeur.com', 'super123', '/super-admin')
                  }
                  className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  <Crown className="h-4 w-4 text-emerald-400" />
                  <span>One-Click Super Admin Sign In</span>
                </button>
              </div>
            </div>
          )}

          {portal === 'CUSTOMER' && (
            <div className="space-y-5">
              <div className="space-y-2">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-700">
                  DINING, TAKEAWAY &amp; ONLINE DELIVERY
                </p>
                <h2 className="font-display text-3xl font-semibold tracking-tight text-slate-900 [text-wrap:balance]">
                  Customer Website &amp; Mobile App Sign In
                </h2>
                <p className="max-w-xl text-sm leading-relaxed text-slate-600">
                  Customers can sign in or create an account for faster checkout, saved delivery
                  addresses, table reservations, and real-time order tracking.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-slate-200 bg-white p-4">
                  <div className="flex items-center gap-2 text-slate-900">
                    <Globe className="h-4 w-4 text-emerald-600" />
                    <span className="font-display text-sm font-semibold">Customer Website</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Desktop/tablet storefront with full menu, cart checkout, table booking, and
                    live order tracker.
                  </p>
                  <Link
                    to="/customer-web"
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
                  >
                    <span>Go to Customer Website →</span>
                  </Link>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white p-4">
                  <div className="flex items-center gap-2 text-slate-900">
                    <Smartphone className="h-4 w-4 text-emerald-600" />
                    <span className="font-display text-sm font-semibold">Customer Mobile App</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Mobile-first app interface with bottom navigation tabs for ordering &amp; QR
                    dine-in.
                  </p>
                  <Link
                    to="/customer-app"
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
                  >
                    <span>Go to Customer App →</span>
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Sign-In Form Card */}
        <div className="lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
            {portal !== 'CUSTOMER' ? (
              <>
                <div className="mb-6">
                  <p className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-700">
                    {portal === 'SUPER_ADMIN' ? 'SUPER ADMIN AUTHENTICATION' : 'HOTEL STAFF LOGIN'}
                  </p>
                  <h3 className="mt-1 font-display text-xl font-semibold text-slate-900">
                    {portal === 'SUPER_ADMIN'
                      ? 'Sign in to Super Admin'
                      : 'Sign in to Hotel Workspace'}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {portal === 'SUPER_ADMIN'
                      ? 'Pre-filled with Super Admin executive demo credentials.'
                      : 'Pre-filled with Hotel Admin credentials or select a staff role.'}
                  </p>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="mb-4 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
                  >
                    {error}
                  </div>
                )}

                <form onSubmit={handleStaffOrSuperAdminSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="demoEmail" className="block text-sm font-medium text-slate-700">
                      Email Address
                    </label>
                    <input
                      id="demoEmail"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="demoPassword"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Password
                    </label>
                    <div className="relative mt-1.5">
                      <input
                        id="demoPassword"
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full rounded-md border border-slate-300 bg-white py-2 pl-3 pr-10 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className={`w-full rounded-md px-4 py-2.5 text-sm font-medium text-white transition-colors ${
                      portal === 'SUPER_ADMIN'
                        ? 'bg-slate-900 hover:bg-slate-800'
                        : 'bg-emerald-600 hover:bg-emerald-700'
                    }`}
                  >
                    {portal === 'SUPER_ADMIN' ? 'Sign In as Super Admin' : 'Sign In to Hotel HMS'}
                  </button>
                </form>
              </>
            ) : (
              <>
                <div className="mb-5">
                  <p className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-700">
                    CUSTOMER ACCOUNT PORTAL
                  </p>
                  <h3 className="mt-1 font-display text-xl font-semibold text-slate-900">
                    {custMode === 'SIGNIN' ? 'Customer Sign In' : 'Create Customer Account'}
                  </h3>
                  <div className="mt-3 flex gap-2 border-b border-slate-200 pb-2 text-xs font-medium">
                    <button
                      type="button"
                      onClick={() => {
                        setCustMode('SIGNIN');
                        setError(null);
                      }}
                      className={`rounded-md px-3 py-1.5 ${
                        custMode === 'SIGNIN'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCustMode('REGISTER');
                        setError(null);
                      }}
                      className={`rounded-md px-3 py-1.5 ${
                        custMode === 'REGISTER'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      Register New
                    </button>
                  </div>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="mb-4 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
                  >
                    {error}
                  </div>
                )}

                <form onSubmit={handleCustomerSubmit} className="space-y-3.5">
                  {custMode === 'SIGNIN' ? (
                    <>
                      <div>
                        <label
                          htmlFor="custIdInput"
                          className="block text-sm font-medium text-slate-700"
                        >
                          Email or Mobile Number
                        </label>
                        <input
                          id="custIdInput"
                          type="text"
                          required
                          value={custIdentifier}
                          onChange={(e) => setCustIdentifier(e.target.value)}
                          className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="custPassInput"
                          className="block text-sm font-medium text-slate-700"
                        >
                          Password
                        </label>
                        <input
                          id="custPassInput"
                          type="password"
                          required
                          value={custPassword}
                          onChange={(e) => setCustPassword(e.target.value)}
                          className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <label
                          htmlFor="regName"
                          className="block text-xs font-medium text-slate-700"
                        >
                          Full Name
                        </label>
                        <input
                          id="regName"
                          type="text"
                          required
                          value={custName}
                          onChange={(e) => setCustName(e.target.value)}
                          placeholder="e.g. Karthik Raja"
                          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label
                            htmlFor="regMobile"
                            className="block text-xs font-medium text-slate-700"
                          >
                            Mobile
                          </label>
                          <input
                            id="regMobile"
                            type="tel"
                            required
                            value={custMobile}
                            onChange={(e) => setCustMobile(e.target.value)}
                            placeholder="9845012345"
                            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="regEmail"
                            className="block text-xs font-medium text-slate-700"
                          >
                            Email
                          </label>
                          <input
                            id="regEmail"
                            type="email"
                            required
                            value={custEmail}
                            onChange={(e) => setCustEmail(e.target.value)}
                            placeholder="you@example.com"
                            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                          />
                        </div>
                      </div>
                      <div>
                        <label
                          htmlFor="regPassword"
                          className="block text-xs font-medium text-slate-700"
                        >
                          Password
                        </label>
                        <input
                          id="regPassword"
                          type="password"
                          required
                          value={custPassword}
                          onChange={(e) => setCustPassword(e.target.value)}
                          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="regAddr"
                          className="block text-xs font-medium text-slate-700"
                        >
                          Delivery Address (Optional)
                        </label>
                        <input
                          id="regAddr"
                          type="text"
                          value={custAddress}
                          onChange={(e) => setCustAddress(e.target.value)}
                          placeholder="Door No, Street, Area"
                          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                        />
                      </div>
                    </>
                  )}

                  <div>
                    <p className="mb-1.5 text-xs font-medium text-slate-700">Open After Sign In</p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setCustTarget('WEB')}
                        className={`flex items-center justify-center gap-1.5 rounded-md border py-2 text-xs font-medium ${
                          custTarget === 'WEB'
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                            : 'border-slate-200 text-slate-600'
                        }`}
                      >
                        <Globe className="h-3.5 w-3.5" />
                        <span>Customer Website</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setCustTarget('APP')}
                        className={`flex items-center justify-center gap-1.5 rounded-md border py-2 text-xs font-medium ${
                          custTarget === 'APP'
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                            : 'border-slate-200 text-slate-600'
                        }`}
                      >
                        <Smartphone className="h-3.5 w-3.5" />
                        <span>Mobile App</span>
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-md bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700"
                  >
                    {custMode === 'SIGNIN'
                      ? `Sign In & Open ${custTarget === 'APP' ? 'App' : 'Website'}`
                      : `Register & Open ${custTarget === 'APP' ? 'App' : 'Website'}`}
                  </button>
                </form>
              </>
            )}

            <div className="mt-6 border-t border-slate-100 pt-4 text-xs text-slate-500">
              Demo credentials: Customer (`customer@grandeur.com` / `cust123`) · Admin
              (`admin@grandeur.com` / `admin123`) · Super Admin (`superadmin@grandeur.com` /
              `super123`).
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
