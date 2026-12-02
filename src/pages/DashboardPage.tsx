import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, FileText } from 'lucide-react';
import { InvoiceModal } from '../components/InvoiceModal.tsx';
import { useDemoStore } from '../context/DemoStoreContext.tsx';
import type { DemoOrder } from '../types/index.ts';

export function DashboardPage() {
  const { state } = useDemoStore();
  const [invoiceOrder, setInvoiceOrder] = useState<DemoOrder | null>(null);
  const sym = state.settings.currencySymbol;

  const metrics = useMemo(() => {
    const activeOrders = state.orders.filter((o) => o.orderStatus !== 'CANCELLED');
    const paidOrders = activeOrders.filter((o) => o.paymentStatus === 'PAID');
    const pendingOrders = activeOrders.filter((o) => o.orderStatus !== 'COMPLETED');
    const completedOrders = activeOrders.filter((o) => o.orderStatus === 'COMPLETED');

    const totalSales = paidOrders.reduce((sum, o) => sum + o.grandTotal, 0);
    const dineInCount = activeOrders.filter((o) => o.orderType === 'DINE_IN').length;
    const takeawayCount = activeOrders.filter((o) => o.orderType === 'TAKEAWAY').length;
    const deliveryCount = activeOrders.filter((o) => o.orderType === 'DELIVERY').length;

    const cashTotal = paidOrders
      .filter((o) => o.paymentMethod === 'CASH')
      .reduce((sum, o) => sum + o.grandTotal, 0);
    const upiTotal = paidOrders
      .filter((o) => o.paymentMethod === 'UPI')
      .reduce((sum, o) => sum + o.grandTotal, 0);
    const cardTotal = paidOrders
      .filter((o) => o.paymentMethod === 'CARD')
      .reduce((sum, o) => sum + o.grandTotal, 0);

    // Best selling items & category-wise sales
    const itemMap = new Map<string, { name: string; qty: number; revenue: number }>();
    const catMap = new Map<string, number>();

    for (const order of activeOrders) {
      for (const item of order.items) {
        const existing = itemMap.get(item.name) || { name: item.name, qty: 0, revenue: 0 };
        existing.qty += item.quantity;
        existing.revenue += item.price * item.quantity;
        itemMap.set(item.name, existing);

        const menu = state.menuItems.find((m) => m.id === item.menuItemId);
        const cat = state.categories.find((c) => c.id === menu?.categoryId);
        const catName = cat ? cat.name : 'Other';
        catMap.set(catName, (catMap.get(catName) || 0) + item.price * item.quantity);
      }
    }

    const bestSelling = Array.from(itemMap.values())
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 6);

    const categorySales = Array.from(catMap.entries())
      .map(([category, revenue]) => ({ category, revenue }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 8);

    const channelBreakdown = [
      { channel: 'Dine-In', count: dineInCount, sales: activeOrders.filter((o) => o.orderType === 'DINE_IN' && o.paymentStatus === 'PAID').reduce((s, o) => s + o.grandTotal, 0) },
      { channel: 'Takeaway', count: takeawayCount, sales: activeOrders.filter((o) => o.orderType === 'TAKEAWAY' && o.paymentStatus === 'PAID').reduce((s, o) => s + o.grandTotal, 0) },
      { channel: 'Delivery', count: deliveryCount, sales: activeOrders.filter((o) => o.orderType === 'DELIVERY' && o.paymentStatus === 'PAID').reduce((s, o) => s + o.grandTotal, 0) },
    ];

    return {
      totalSales,
      totalOrders: activeOrders.length,
      pendingCount: pendingOrders.length,
      completedCount: completedOrders.length,
      dineInCount,
      takeawayCount,
      deliveryCount,
      cashTotal,
      upiTotal,
      cardTotal,
      bestSelling,
      categorySales,
      channelBreakdown,
    };
  }, [state.orders, state.menuItems, state.categories]);

  const formatMoney = (n: number) =>
    `${sym}${n.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-slate-900">
            {state.settings.hotelName} · Sample Operations Overview
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Demo telemetry updates live when POS orders, kitchen tickets, or payments change.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/pos"
            className="rounded-md bg-emerald-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-emerald-700 whitespace-nowrap"
          >
            New POS Order
          </Link>
          <Link
            to="/reports"
            className="rounded-md border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            Full Reports
          </Link>
        </div>
      </div>

      {/* Primary KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Today&apos;s Sample Sales (Paid)</p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {formatMoney(metrics.totalSales)}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            Sample GST rate {state.settings.taxRatePercent}% applied
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Sample Orders</p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {metrics.totalOrders}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {metrics.pendingCount} active · {metrics.completedCount} completed
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Order Channels</p>
          <p className="mt-2 font-mono text-lg font-semibold text-slate-900 tabular-nums">
            {metrics.dineInCount} Dine-In · {metrics.takeawayCount} Takeaway
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {metrics.deliveryCount} Delivery orders
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Payment Split (Sample)</p>
          <p className="mt-2 font-mono text-sm font-semibold text-slate-900 tabular-nums">
            UPI {formatMoney(metrics.upiTotal)} · Card {formatMoney(metrics.cardTotal)}
          </p>
          <p className="mt-1 font-mono text-xs text-slate-500 tabular-nums">
            Cash {formatMoney(metrics.cashTotal)}
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-lg border border-slate-200 bg-white p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                Category-wise Sample Sales ({sym})
              </h3>
              <p className="text-xs text-slate-500">Revenue contribution across food categories</p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.categorySales} margin={{ top: 8, right: 12, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="category"
                  tick={{ fill: '#475569', fontSize: 11 }}
                  axisLine={{ stroke: '#CBD5E1' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#475569', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value: unknown) => [`${sym}${Number(value).toLocaleString('en-IN')}`, 'Sample Sales']}
                  contentStyle={{ borderRadius: '6px', border: '1px solid #E2E8F0', fontSize: '12px' }}
                />
                <Bar dataKey="revenue" fill="#059669" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                Best Selling Sample Items
              </h3>
              <p className="text-xs text-slate-500">Top dishes by ordered quantity</p>
            </div>
            <Link
              to="/menu"
              className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:text-emerald-800"
            >
              <span>Menu</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {metrics.bestSelling.map((item) => (
              <div key={item.name} className="flex items-center justify-between py-2.5 text-sm">
                <div>
                  <p className="font-medium text-slate-900">{item.name}</p>
                  <p className="text-xs text-slate-500 tabular-nums">{item.qty} portions sold</p>
                </div>
                <span className="font-mono text-sm font-semibold text-slate-800 tabular-nums">
                  {formatMoney(item.revenue)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders Table */}
      <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              Recent Sample Orders
            </h3>
            <p className="text-xs text-slate-500">
              Live feed across Dine-In, Takeaway, and Delivery
            </p>
          </div>
          <Link
            to="/reception"
            className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:text-emerald-800"
          >
            <span>Open Reception</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
              <tr>
                <th className="px-6 py-3">Order</th>
                <th className="px-6 py-3">Channel / Table</th>
                <th className="px-6 py-3">Customer</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Payment</th>
                <th className="px-6 py-3 text-right">Total</th>
                <th className="px-6 py-3 text-right">Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.orders.slice(0, 8).map((ord) => (
                <tr key={ord.id} className="hover:bg-slate-50/70">
                  <td className="px-6 py-3 font-mono text-xs font-semibold text-slate-900 whitespace-nowrap">
                    {ord.orderNumber}
                  </td>
                  <td className="px-6 py-3 text-xs text-slate-700 whitespace-nowrap">
                    {ord.orderType === 'DINE_IN'
                      ? `Dine-In · ${ord.tableNumber || 'Table'}`
                      : ord.orderType}
                  </td>
                  <td className="px-6 py-3 text-slate-800">{ord.customerName}</td>
                  <td className="px-6 py-3 text-xs font-medium whitespace-nowrap">
                    <span
                      className={
                        ord.orderStatus === 'COMPLETED'
                          ? 'text-emerald-700'
                          : ord.orderStatus === 'READY'
                          ? 'text-teal-700'
                          : ord.orderStatus === 'CANCELLED'
                          ? 'text-red-700'
                          : 'text-amber-700'
                      }
                    >
                      {ord.orderStatus}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-xs whitespace-nowrap">
                    {ord.paymentStatus === 'PAID'
                      ? `${ord.paymentMethod} · Paid`
                      : 'Pending'}
                  </td>
                  <td className="px-6 py-3 text-right font-mono text-xs font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                    {formatMoney(ord.grandTotal)}
                  </td>
                  <td className="px-6 py-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setInvoiceOrder(ord)}
                      className="inline-flex items-center gap-1 rounded border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>Bill</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />
    </div>
  );
}
