import React, { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Building2,
  CalendarClock,
  ChefHat,
  ClipboardCheck,
  Crown,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShoppingBag,
  Smartphone,
  Users,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useDemoStore } from '../context/DemoStoreContext.tsx';
import type { DemoRole } from '../types/index.ts';

const NAV_LINKS: {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
}[] = [
  { to: '/super-admin', label: 'Super Admin', icon: Crown },
  { to: '/', label: 'Admin Dashboard', icon: LayoutDashboard, exact: true },
  { to: '/pos', label: 'POS Billing', icon: ShoppingBag },
  { to: '/tables', label: 'Tables', icon: UtensilsCrossed },
  { to: '/kds', label: 'Kitchen Display', icon: ChefHat },
  { to: '/reception', label: 'Reception', icon: ClipboardCheck },
  { to: '/reservations', label: 'Reservations', icon: CalendarClock },
  { to: '/takeaway-delivery', label: 'Takeaway & Delivery', icon: Package },
  { to: '/menu', label: 'Menu Management', icon: UtensilsCrossed },
  { to: '/reports', label: 'Reports & Analytics', icon: BarChart3 },
  { to: '/staff', label: 'Staff Management', icon: Users },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const ROUTE_TITLES: Record<string, string> = {
  '/super-admin': 'Super Admin — Multi-Property Console',
  '/': 'Admin Dashboard',
  '/pos': 'POS Billing System',
  '/tables': 'Table Management',
  '/kds': 'Kitchen Display System (KDS)',
  '/reception': 'Reception & Cashier Dashboard',
  '/reservations': 'Reservation Management',
  '/takeaway-delivery': 'Takeaway & Delivery Orders',
  '/menu': 'Menu Management',
  '/reports': 'Reports & Analytics',
  '/staff': 'Staff Management',
  '/settings': 'Restaurant Settings',
};

const ROLE_DEFAULT_ROUTE: Record<DemoRole, string> = {
  SUPER_ADMIN: '/super-admin',
  ADMIN: '/',
  RECEPTION: '/reception',
  WAITER: '/pos',
  KITCHEN: '/kds',
  DELIVERY: '/takeaway-delivery',
};

const ROLE_LABELS: Record<DemoRole, string> = {
  SUPER_ADMIN: 'Super Admin',
  ADMIN: 'Admin',
  RECEPTION: 'Reception',
  WAITER: 'Waiter',
  KITCHEN: 'Kitchen',
  DELIVERY: 'Delivery',
};

export function AdminLayout() {
  const { state, currentUser, switchRole, logout } = useDemoStore();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const pageTitle = ROUTE_TITLES[location.pathname] || 'Grandeur HMS';
  const unacknowledgedAlerts = state.alerts.filter((a) => !a.acknowledged).length;

  const handleRoleSwitch = (nextRole: DemoRole) => {
    switchRole(nextRole);
    navigate(ROLE_DEFAULT_ROUTE[nextRole]);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-neutral-900 text-neutral-200">
      <div className="flex h-16 items-center justify-between border-b border-neutral-800 px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-emerald-500 text-neutral-950">
            <Building2 className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <span className="block font-display text-sm font-bold tracking-tight text-white whitespace-nowrap">
              Grandeur HMS
            </span>
            <span className="block truncate text-[11px] text-neutral-400">
              {state.settings.hotelName}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          className="rounded-md p-1.5 text-neutral-400 hover:bg-neutral-800 hover:text-white lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4" aria-label="Primary navigation">
        {NAV_LINKS.map((item) => {
          const Icon = item.icon;
          const isReceptionLink = item.to === '/reception';
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.exact}
              onClick={() => setDrawerOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-emerald-600 text-white'
                    : 'text-neutral-300 hover:bg-neutral-800 hover:text-white'
                }`
              }
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {isReceptionLink && unacknowledgedAlerts > 0 && (
                <span className="font-mono text-xs font-semibold text-emerald-300 tabular-nums">
                  {unacknowledgedAlerts}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-neutral-800 px-3 py-3 space-y-1">
        <p className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
          Customer Channels
        </p>
        <NavLink
          to="/customer-web"
          onClick={() => setDrawerOpen(false)}
          className="flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-neutral-300 transition-colors hover:bg-neutral-800 hover:text-white"
        >
          <Globe className="h-3.5 w-3.5 text-emerald-400" />
          <span>Customer Website</span>
        </NavLink>
        <NavLink
          to="/customer-app"
          onClick={() => setDrawerOpen(false)}
          className="flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-neutral-300 transition-colors hover:bg-neutral-800 hover:text-white"
        >
          <Smartphone className="h-3.5 w-3.5 text-emerald-400" />
          <span>Customer Mobile App</span>
        </NavLink>
      </div>

      <div className="border-t border-neutral-800 px-4 py-3 text-xs text-neutral-400">
        <p className="font-medium text-neutral-200">{currentUser?.name}</p>
        <p className="mt-0.5 text-[11px] text-neutral-400">
          {currentUser ? ROLE_LABELS[currentUser.role] : 'Staff'} · LocalStorage Demo
        </p>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Desktop Dark Charcoal Sidebar */}
      <aside className="no-print hidden w-64 shrink-0 border-r border-neutral-800 lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-neutral-950/60"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-64 max-w-[82vw]">{sidebarContent}</div>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Demo Notice Strip */}
        <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-emerald-200 bg-emerald-50 px-4 py-1.5 text-xs text-emerald-900 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold uppercase tracking-wide text-emerald-800">
              DEMO MODE
            </span>
            <span aria-hidden="true">·</span>
            <span>
              This application is running with sample data. Real database integration will be
              enabled after demo approval.
            </span>
          </div>
          {unacknowledgedAlerts > 0 && (
            <button
              type="button"
              onClick={() => navigate('/reception')}
              className="inline-flex items-center gap-1.5 font-medium text-emerald-800 underline hover:text-emerald-950 whitespace-nowrap shrink-0"
            >
              <Bell className="h-3.5 w-3.5" />
              <span>{unacknowledgedAlerts} kitchen ready alert(s)</span>
            </button>
          )}
        </div>

        {/* Top Bar */}
        <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="rounded-md border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="hidden text-slate-400 sm:inline whitespace-nowrap">
                Grandeur HMS
              </span>
              <span className="hidden text-slate-300 sm:inline" aria-hidden="true">
                /
              </span>
              <h1 className="truncate font-display text-base font-semibold text-slate-900">
                {pageTitle}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            {/* Role Presentation Switcher */}
            <div className="flex items-center gap-1.5">
              <label htmlFor="roleSwitcher" className="hidden text-xs text-slate-500 md:inline">
                View As:
              </label>
              <select
                id="roleSwitcher"
                value={currentUser?.role || 'ADMIN'}
                onChange={(e) => handleRoleSwitch(e.target.value as DemoRole)}
                className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-emerald-600 focus:outline-none"
              >
                <option value="SUPER_ADMIN">Super Admin</option>
                <option value="ADMIN">Admin</option>
                <option value="RECEPTION">Reception</option>
                <option value="WAITER">Waiter</option>
                <option value="KITCHEN">Kitchen</option>
                <option value="DELIVERY">Delivery</option>
              </select>
            </div>

            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
