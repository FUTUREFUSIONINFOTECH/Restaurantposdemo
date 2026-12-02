import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Building2, ExternalLink, Plus, ShieldCheck, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDemoStore } from '../context/DemoStoreContext.tsx';
import type { DemoBranch } from '../types/index.ts';

export function SuperAdminPage() {
  const { state, addBranch, toggleBranchStatus, updateBranchPlan, updateSettings } =
    useDemoStore();
  const sym = state.settings.currencySymbol;

  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [city, setCity] = useState('Bengaluru');
  const [managerName, setManagerName] = useState('');
  const [phone, setPhone] = useState('');
  const [plan, setPlan] = useState<DemoBranch['plan']>('PRO');

  const livePaidRevenue = useMemo(
    () =>
      state.orders
        .filter((o) => o.orderStatus !== 'CANCELLED' && o.paymentStatus === 'PAID')
        .reduce((sum, o) => sum + o.grandTotal, 0),
    [state.orders]
  );

  const summary = useMemo(() => {
    const activeBranches = state.branches.filter((b) => b.status === 'ACTIVE').length;
    const totalMonthlyRevenue = state.branches.reduce((s, b) => s + b.monthlyRevenue, 0);
    const totalTables = state.branches.reduce(
      (s, b) => s + (b.isPrimary ? state.tables.length : b.tablesCount),
      0
    );
    const totalStaff = state.branches.reduce(
      (s, b) => s + (b.isPrimary ? state.staff.length : b.staffCount),
      0
    );
    return {
      totalBranches: state.branches.length,
      activeBranches,
      totalMonthlyRevenue,
      totalTables,
      totalStaff,
    };
  }, [state.branches, state.tables.length, state.staff.length]);

  const branchChartData = state.branches.map((b) => ({
    branch: b.name.split('—')[1]?.trim() || b.name.slice(0, 14),
    revenue: b.isPrimary ? b.monthlyRevenue + livePaidRevenue : b.monthlyRevenue,
  }));

  const handleAddBranch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !managerName.trim()) return;
    addBranch({
      name: name.trim(),
      city: city.trim() || 'Bengaluru',
      managerName: managerName.trim(),
      phone: phone.trim() || '+91 80 4000 1000',
      plan,
      status: 'ACTIVE',
      tablesCount: 10,
      staffCount: 8,
      monthlyRevenue: 180000,
    });
    setName('');
    setManagerName('');
    setPhone('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-emerald-400">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-900">
              Super Admin — Multi-Property Command Center
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              Manage hotel &amp; restaurant properties, subscription plans, global tax rules, and
              customer ordering channels.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          <span>Add Property / Branch</span>
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Registered Properties</p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {summary.totalBranches}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {summary.activeBranches} active · {summary.totalBranches - summary.activeBranches}{' '}
            suspended
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Group Monthly Sample Revenue</p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {sym}
            {(summary.totalMonthlyRevenue + livePaidRevenue).toLocaleString('en-IN')}
          </p>
          <p className="mt-1 text-xs text-slate-500">Across all connected outlets</p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Total Capacity &amp; Staff</p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {summary.totalTables} Tables
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {summary.totalStaff} licensed staff accounts
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Global Sample Tax Policy</p>
          <div className="mt-2 flex items-center gap-2">
            <span className="font-mono text-2xl font-bold text-emerald-700 tabular-nums">
              {state.settings.taxRatePercent}%
            </span>
            <select
              aria-label="Global GST Rate"
              value={state.settings.taxRatePercent}
              onChange={(e) => updateSettings({ taxRatePercent: Number(e.target.value) })}
              className="rounded border border-slate-300 bg-slate-50 px-2 py-1 font-mono text-xs text-slate-800"
            >
              <option value={0}>0% Exempt</option>
              <option value={5}>5% Standard</option>
              <option value={12}>12% Luxury</option>
              <option value={18}>18% AC Lounge</option>
            </select>
          </div>
          <p className="mt-1 text-xs text-slate-500">Synced to POS &amp; Customer channels</p>
        </div>
      </div>

      {/* Revenue Comparison Chart + Channel Access */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-lg border border-slate-200 bg-white p-6 lg:col-span-7">
          <h3 className="font-display text-base font-semibold text-slate-900">
            Branch Revenue Comparison (Sample {sym})
          </h3>
          <p className="text-xs text-slate-500">
            Live Indiranagar demo orders reflect directly in the primary branch bar
          </p>
          <div className="mt-4 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={branchChartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="branch" tick={{ fill: '#475569', fontSize: 12 }} />
                <YAxis tick={{ fill: '#475569', fontSize: 11 }} />
                <Tooltip
                  formatter={(v: unknown) => [
                    `${sym}${Number(v).toLocaleString('en-IN')}`,
                    'Sample Revenue',
                  ]}
                />
                <Bar dataKey="revenue" fill="#059669" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-4 rounded-lg border border-slate-200 bg-white p-6 lg:col-span-5">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              Connected Digital Channels
            </h3>
            <p className="text-xs text-slate-500">
              Launch customer-facing ordering &amp; reservation portals synced to this HMS
            </p>
          </div>

          <div className="space-y-3">
            <Link
              to="/customer-web"
              className="flex items-center justify-between rounded-lg border border-slate-200 p-4 hover:border-emerald-500 hover:bg-emerald-50/40"
            >
              <div>
                <p className="font-display text-sm font-semibold text-slate-900">
                  Customer Website
                </p>
                <p className="text-xs text-slate-500">
                  Online food ordering, QR dine-in &amp; table reservations
                </p>
              </div>
              <ExternalLink className="h-4 w-4 text-emerald-700" />
            </Link>

            <Link
              to="/customer-app"
              className="flex items-center justify-between rounded-lg border border-slate-200 p-4 hover:border-emerald-500 hover:bg-emerald-50/40"
            >
              <div>
                <p className="font-display text-sm font-semibold text-slate-900">
                  Customer Mobile App
                </p>
                <p className="text-xs text-slate-500">
                  Smartphone app UI for guests with live order tracking
                </p>
              </div>
              <ExternalLink className="h-4 w-4 text-emerald-700" />
            </Link>

            <Link
              to="/"
              className="flex items-center justify-between rounded-lg border border-slate-200 p-4 hover:border-emerald-500 hover:bg-emerald-50/40"
            >
              <div>
                <p className="font-display text-sm font-semibold text-slate-900">
                  Primary Outlet Admin Dashboard
                </p>
                <p className="text-xs text-slate-500">
                  Inspect today&apos;s live POS orders, KOTs, and analytics
                </p>
              </div>
              <ExternalLink className="h-4 w-4 text-emerald-700" />
            </Link>
          </div>
        </div>
      </div>

      {/* Branches Table */}
      <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-200 px-6 py-4">
          <h3 className="font-display text-base font-semibold text-slate-900">
            Hotel &amp; Restaurant Branches
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
              <tr>
                <th className="px-6 py-3.5">Property Name</th>
                <th className="px-6 py-3.5">Manager &amp; Contact</th>
                <th className="px-6 py-3.5">Subscription Plan</th>
                <th className="px-6 py-3.5">Capacity</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.branches.map((branch) => (
                <tr key={branch.id} className="hover:bg-slate-50/70">
                  <td className="px-6 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <Building2 className="h-4 w-4 text-slate-400 shrink-0" />
                      <div>
                        <p className="font-medium text-slate-900">
                          {branch.name}
                          {branch.isPrimary && (
                            <span className="ml-2 text-xs font-semibold text-emerald-700">
                              · Live Demo Branch
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-slate-500">{branch.city}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-3.5">
                    <p className="font-medium text-slate-800">{branch.managerName}</p>
                    <p className="font-mono text-xs text-slate-500">{branch.phone}</p>
                  </td>
                  <td className="px-6 py-3.5">
                    <select
                      value={branch.plan}
                      onChange={(e) =>
                        updateBranchPlan(branch.id, e.target.value as DemoBranch['plan'])
                      }
                      className="rounded border border-slate-300 bg-white px-2.5 py-1 font-mono text-xs font-medium text-slate-800"
                    >
                      <option value="STARTER">STARTER</option>
                      <option value="PRO">PRO</option>
                      <option value="ENTERPRISE">ENTERPRISE</option>
                    </select>
                  </td>
                  <td className="px-6 py-3.5 font-mono text-xs text-slate-700 tabular-nums">
                    {branch.isPrimary ? state.tables.length : branch.tablesCount} tables ·{' '}
                    {branch.isPrimary ? state.staff.length : branch.staffCount} staff
                  </td>
                  <td className="px-6 py-3.5 text-xs font-semibold">
                    <span
                      className={
                        branch.status === 'ACTIVE' ? 'text-emerald-700' : 'text-red-700'
                      }
                    >
                      {branch.status}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      disabled={branch.isPrimary}
                      onClick={() => toggleBranchStatus(branch.id)}
                      className="rounded border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                    >
                      {branch.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Branch Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Add New Property / Branch
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAddBranch} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700">Property Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Grandeur Bistro — Jayanagar"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700">City</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Plan Tier</label>
                  <select
                    value={plan}
                    onChange={(e) => setPlan(e.target.value as DemoBranch['plan'])}
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="STARTER">STARTER</option>
                    <option value="PRO">PRO</option>
                    <option value="ENTERPRISE">ENTERPRISE</option>
                  </select>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Manager Name</label>
                  <input
                    type="text"
                    required
                    value={managerName}
                    onChange={(e) => setManagerName(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Phone</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 80 4100 5000"
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-md border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
                >
                  Create Property
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
