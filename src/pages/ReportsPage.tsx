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
import { Download, Plus, Printer } from 'lucide-react';
import { useDemoStore } from '../context/DemoStoreContext.tsx';
import type { DemoExpense, PaymentMethod } from '../types/index.ts';

type PeriodTab = 'DAILY' | 'WEEKLY' | 'MONTHLY';

const EXPENSE_CATEGORIES: DemoExpense['category'][] = [
  'Raw Materials',
  'Electricity',
  'Water',
  'Staff Salary',
  'Maintenance',
  'Rent',
  'Transportation',
  'Other Expenses',
];

export function ReportsPage() {
  const { state, addExpense } = useDemoStore();
  const sym = state.settings.currencySymbol;

  const [period, setPeriod] = useState<PeriodTab>('DAILY');
  const [dateFilter, setDateFilter] = useState(() => new Date().toISOString().slice(0, 10));

  // New Expense Form
  const [expCategory, setExpCategory] = useState<DemoExpense['category']>('Raw Materials');
  const [expDesc, setExpDesc] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [expMethod, setExpMethod] = useState<PaymentMethod>('UPI');

  const analytics = useMemo(() => {
    const validOrders = state.orders.filter((o) => o.orderStatus !== 'CANCELLED');
    const paidOrders = validOrders.filter((o) => o.paymentStatus === 'PAID');

    const grossSales = paidOrders.reduce((s, o) => s + o.grandTotal, 0);
    const totalTax = paidOrders.reduce((s, o) => s + o.taxAmount, 0);
    const totalExpenses = state.expenses.reduce((s, e) => s + e.amount, 0);
    const operatingBalance = grossSales - totalTax - totalExpenses;

    const byPayment = [
      {
        method: 'UPI',
        amount: paidOrders.filter((o) => o.paymentMethod === 'UPI').reduce((s, o) => s + o.grandTotal, 0),
      },
      {
        method: 'CARD',
        amount: paidOrders.filter((o) => o.paymentMethod === 'CARD').reduce((s, o) => s + o.grandTotal, 0),
      },
      {
        method: 'CASH',
        amount: paidOrders.filter((o) => o.paymentMethod === 'CASH').reduce((s, o) => s + o.grandTotal, 0),
      },
    ];

    const byOrderType = [
      {
        type: 'Dine-In',
        orders: validOrders.filter((o) => o.orderType === 'DINE_IN').length,
        amount: validOrders.filter((o) => o.orderType === 'DINE_IN').reduce((s, o) => s + o.grandTotal, 0),
      },
      {
        type: 'Takeaway',
        orders: validOrders.filter((o) => o.orderType === 'TAKEAWAY').length,
        amount: validOrders.filter((o) => o.orderType === 'TAKEAWAY').reduce((s, o) => s + o.grandTotal, 0),
      },
      {
        type: 'Delivery',
        orders: validOrders.filter((o) => o.orderType === 'DELIVERY').length,
        amount: validOrders.filter((o) => o.orderType === 'DELIVERY').reduce((s, o) => s + o.grandTotal, 0),
      },
    ];

    const itemSalesMap = new Map<string, { name: string; qty: number; revenue: number }>();
    const categoryMap = new Map<string, number>();

    for (const o of validOrders) {
      for (const it of o.items) {
        const cur = itemSalesMap.get(it.name) || { name: it.name, qty: 0, revenue: 0 };
        cur.qty += it.quantity;
        cur.revenue += it.price * it.quantity;
        itemSalesMap.set(it.name, cur);

        const menu = state.menuItems.find((m) => m.id === it.menuItemId);
        const cat = state.categories.find((c) => c.id === menu?.categoryId)?.name || 'Other';
        categoryMap.set(cat, (categoryMap.get(cat) || 0) + it.price * it.quantity);
      }
    }

    // Period multiplier only for sample Weekly/Monthly comparative illustration
    const periodFactor = period === 'DAILY' ? 1 : period === 'WEEKLY' ? 7 : 30;
    const trendData =
      period === 'DAILY'
        ? [
            { label: '09:00', sales: 420 },
            { label: '12:00', sales: 1480 },
            { label: '15:00', sales: 960 },
            { label: '19:00', sales: 1840 },
            { label: '21:00', sales: grossSales },
          ]
        : period === 'WEEKLY'
        ? [
            { label: 'Mon', sales: Math.round(grossSales * 0.85) },
            { label: 'Tue', sales: Math.round(grossSales * 0.9) },
            { label: 'Wed', sales: Math.round(grossSales * 0.95) },
            { label: 'Thu', sales: Math.round(grossSales * 1.05) },
            { label: 'Fri', sales: Math.round(grossSales * 1.25) },
            { label: 'Sat', sales: Math.round(grossSales * 1.45) },
            { label: 'Today', sales: grossSales },
          ]
        : [
            { label: 'Week 1', sales: grossSales * 6 },
            { label: 'Week 2', sales: grossSales * 7 },
            { label: 'Week 3', sales: Math.round(grossSales * 6.5) },
            { label: 'Week 4', sales: grossSales * 7 },
          ];

    return {
      grossSales,
      totalTax,
      totalExpenses,
      operatingBalance,
      totalOrders: validOrders.length,
      byPayment,
      byOrderType,
      bestItems: Array.from(itemSalesMap.values()).sort((a, b) => b.revenue - a.revenue),
      categorySales: Array.from(categoryMap.entries())
        .map(([category, revenue]) => ({ category, revenue }))
        .sort((a, b) => b.revenue - a.revenue),
      trendData,
      periodFactor,
    };
  }, [state.orders, state.expenses, state.menuItems, state.categories, period]);

  const handleExportCsv = () => {
    const headers = ['Order Number', 'Type', 'Customer', 'Status', 'Payment', 'Subtotal', 'GST', 'Grand Total'];
    const rows = state.orders.map((o) => [
      o.orderNumber,
      o.orderType,
      `"${o.customerName.replace(/"/g, '""')}"`,
      o.orderStatus,
      o.paymentStatus === 'PAID' ? o.paymentMethod : 'PENDING',
      o.subtotal.toFixed(2),
      o.taxAmount.toFixed(2),
      o.grandTotal.toFixed(2),
    ]);
    const csv = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `grandeur-demo-sales-report-${dateFilter}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(expAmount);
    if (!expDesc.trim() || !amt || amt <= 0) return;
    addExpense({
      category: expCategory,
      description: expDesc.trim(),
      amount: amt,
      paymentMethod: expMethod,
      date: dateFilter,
    });
    setExpDesc('');
    setExpAmount('');
  };

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-slate-900">
            Sample Sales, Expense &amp; Tax Reports
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Sample demo figures derived from current orders and expenses in localStorage.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-700"
          />
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Excel (CSV)</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print / PDF</span>
          </button>
        </div>
      </div>

      {/* Period Switcher */}
      <div className="no-print flex items-center gap-1 rounded-md bg-slate-200/70 p-1 w-fit">
        {(['DAILY', 'WEEKLY', 'MONTHLY'] as PeriodTab[]).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPeriod(p)}
            className={`rounded px-3.5 py-1.5 text-xs font-medium transition-colors ${
              period === p
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {p === 'DAILY' ? 'Daily Sales' : p === 'WEEKLY' ? 'Weekly Trend' : 'Monthly Trend'}
          </button>
        ))}
      </div>

      {/* Summary Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Sample Paid Sales</p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {sym}
            {analytics.grossSales.toLocaleString('en-IN')}
          </p>
          <p className="mt-1 text-xs text-slate-500">{analytics.totalOrders} total orders</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Sample Tax Collected</p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {sym}
            {analytics.totalTax.toFixed(2)}
          </p>
          <p className="mt-1 text-xs text-slate-500">{state.settings.taxRatePercent}% sample GST</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Sample Expenses</p>
          <p className="mt-2 font-mono text-2xl font-bold text-red-700 tabular-nums">
            {sym}
            {analytics.totalExpenses.toLocaleString('en-IN')}
          </p>
          <p className="mt-1 text-xs text-slate-500">{state.expenses.length} recorded entries</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Net Sample Balance</p>
          <p className="mt-2 font-mono text-2xl font-bold text-emerald-700 tabular-nums">
            {sym}
            {Math.round(analytics.operatingBalance).toLocaleString('en-IN')}
          </p>
          <p className="mt-1 text-xs text-slate-500">Sales minus Tax &amp; Expenses</p>
        </div>
      </div>

      {/* Chart + Payment / Order Type Breakdown */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-lg border border-slate-200 bg-white p-6 lg:col-span-7">
          <h3 className="font-display text-base font-semibold text-slate-900">
            {period === 'DAILY'
              ? 'Intraday Sample Sales Curve'
              : period === 'WEEKLY'
              ? '7-Day Sample Sales Projection'
              : 'Monthly Sample Sales Projection'}
          </h3>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.trendData} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#475569', fontSize: 12 }} />
                <YAxis tick={{ fill: '#475569', fontSize: 12 }} />
                <Tooltip
                  formatter={(val: unknown) => [`${sym}${Number(val).toLocaleString('en-IN')}`, 'Sample Sales']}
                />
                <Bar dataKey="sales" fill="#059669" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <h3 className="font-display text-sm font-semibold text-slate-900">
              Payment Method Report
            </h3>
            <div className="mt-3 divide-y divide-slate-100 text-sm">
              {analytics.byPayment.map((p) => (
                <div key={p.method} className="flex justify-between py-2">
                  <span className="font-medium text-slate-700">{p.method}</span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {sym}
                    {p.amount.toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <h3 className="font-display text-sm font-semibold text-slate-900">
              Order Type Report
            </h3>
            <div className="mt-3 divide-y divide-slate-100 text-sm">
              {analytics.byOrderType.map((t) => (
                <div key={t.type} className="flex justify-between py-2">
                  <span className="text-slate-700">
                    {t.type} ({t.orders})
                  </span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {sym}
                    {t.amount.toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Item-wise & Expense Reports */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-lg border border-slate-200 bg-white p-6 lg:col-span-6">
          <h3 className="mb-3 font-display text-base font-semibold text-slate-900">
            Item-wise &amp; Category Sales
          </h3>
          <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 text-sm">
            {analytics.bestItems.map((it) => (
              <div key={it.name} className="flex items-center justify-between py-2.5">
                <div>
                  <p className="font-medium text-slate-900">{it.name}</p>
                  <p className="text-xs text-slate-500">{it.qty} sold</p>
                </div>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {sym}
                  {it.revenue.toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-6 lg:col-span-6 space-y-4">
          <h3 className="font-display text-base font-semibold text-slate-900">
            Expense Report &amp; Entry
          </h3>

          <form onSubmit={handleAddExpense} className="no-print grid gap-2 sm:grid-cols-12">
            <select
              value={expCategory}
              onChange={(e) => setExpCategory(e.target.value as DemoExpense['category'])}
              className="sm:col-span-4 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
            >
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              value={expDesc}
              onChange={(e) => setExpDesc(e.target.value)}
              placeholder="Expense description"
              className="sm:col-span-4 rounded border border-slate-300 px-2.5 py-1.5 text-xs"
            />
            <input
              type="number"
              required
              min={1}
              value={expAmount}
              onChange={(e) => setExpAmount(e.target.value)}
              placeholder={`Amount ${sym}`}
              className="sm:col-span-2 rounded border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
            />
            <button
              type="submit"
              className="sm:col-span-2 inline-flex items-center justify-center gap-1 rounded bg-emerald-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add</span>
            </button>
          </form>

          <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 text-xs">
            {state.expenses.map((exp) => (
              <div key={exp.id} className="flex items-center justify-between py-2.5">
                <div>
                  <p className="font-medium text-slate-900">
                    {exp.category} · {exp.expenseNumber}
                  </p>
                  <p className="text-slate-500">{exp.description}</p>
                </div>
                <span className="font-mono font-semibold text-red-700 tabular-nums whitespace-nowrap">
                  {sym}
                  {exp.amount.toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
