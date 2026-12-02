import React, { useMemo, useState } from 'react';
import {
  Bell,
  Check,
  Eye,
  FileText,
  Printer,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { InvoiceModal } from '../components/InvoiceModal.tsx';
import { useDemoStore } from '../context/DemoStoreContext.tsx';
import type { DemoOrder, OrderStatus } from '../types/index.ts';

type ReceptionTab = 'ALL_ACTIVE' | 'NEW' | 'PREPARING' | 'READY' | 'SERVED' | 'TAKEAWAY' | 'DELIVERY';

export function ReceptionPage() {
  const {
    state,
    assignWaiter,
    markOrderServed,
    acknowledgeAlert,
    updateSettings,
  } = useDemoStore();
  const sym = state.settings.currencySymbol;

  const [tab, setTab] = useState<ReceptionTab>('ALL_ACTIVE');
  const [inspectOrder, setInspectOrder] = useState<DemoOrder | null>(null);
  const [invoiceOrder, setInvoiceOrder] = useState<DemoOrder | null>(null);

  const waiters = useMemo(
    () => state.staff.filter((s) => s.role === 'WAITER' || s.role === 'RECEPTION'),
    [state.staff]
  );

  const activeAlerts = state.alerts.filter((a) => !a.acknowledged);

  const filteredOrders = useMemo(() => {
    return state.orders.filter((o) => {
      if (o.orderStatus === 'CANCELLED') return false;
      if (tab === 'ALL_ACTIVE') return o.orderStatus !== 'COMPLETED';
      if (tab === 'TAKEAWAY') return o.orderType === 'TAKEAWAY';
      if (tab === 'DELIVERY') return o.orderType === 'DELIVERY';
      return o.orderStatus === (tab as OrderStatus);
    });
  }, [state.orders, tab]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-slate-900">
            Reception &amp; Cashier Desk
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">
            Monitor live kitchen status, receive ready notifications, assign waiters, and settle bills.
          </p>
        </div>

        <button
          type="button"
          onClick={() => updateSettings({ soundEnabled: !state.settings.soundEnabled })}
          className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          {state.settings.soundEnabled ? (
            <>
              <Volume2 className="h-4 w-4 text-emerald-700" />
              <span>Ready Chime On</span>
            </>
          ) : (
            <>
              <VolumeX className="h-4 w-4 text-slate-400" />
              <span>Ready Chime Off</span>
            </>
          )}
        </button>
      </div>

      {/* Live Kitchen Ready Alerts */}
      {activeAlerts.length > 0 && (
        <div className="space-y-2">
          {activeAlerts.map((alert) => (
            <div
              key={alert.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-950"
            >
              <div className="flex items-start gap-3">
                <Bell className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                <div>
                  <p className="font-semibold">
                    Order Ready: {alert.orderNumber}
                    {alert.tableNumber ? ` · Table ${alert.tableNumber}` : ` · ${alert.orderType}`}
                  </p>
                  <p className="text-xs text-emerald-800">
                    {alert.departmentName}: {alert.itemsSummary}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => acknowledgeAlert(alert.id)}
                className="inline-flex items-center gap-1 rounded-md bg-emerald-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-800"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Acknowledge</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Queue Tabs */}
      <div className="flex flex-wrap items-center gap-1 rounded-md bg-slate-200/70 p-1 w-fit">
        {(
          [
            { id: 'ALL_ACTIVE', label: 'All Active' },
            { id: 'NEW', label: 'New Orders' },
            { id: 'PREPARING', label: 'Preparing' },
            { id: 'READY', label: 'Ready' },
            { id: 'SERVED', label: 'Served' },
            { id: 'TAKEAWAY', label: 'Takeaway' },
            { id: 'DELIVERY', label: 'Delivery' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              tab === t.id
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Orders Grid */}
      {filteredOrders.length === 0 ? (
        <div className="rounded-lg border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          No orders in this section.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredOrders.map((ord) => (
            <div
              key={ord.id}
              className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-5"
            >
              <div>
                <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                  <div>
                    <p className="font-mono text-base font-bold text-slate-900">
                      {ord.orderNumber}
                    </p>
                    <p className="text-xs text-slate-500">
                      {ord.orderType === 'DINE_IN'
                        ? `Table ${ord.tableNumber || '-'}`
                        : ord.orderType}{' '}
                      · {ord.customerName}
                    </p>
                  </div>
                  <div className="text-right">
                    <span
                      className={`text-xs font-bold ${
                        ord.orderStatus === 'READY'
                          ? 'text-emerald-700'
                          : ord.orderStatus === 'SERVED'
                          ? 'text-teal-700'
                          : ord.orderStatus === 'COMPLETED'
                          ? 'text-slate-600'
                          : 'text-amber-700'
                      }`}
                    >
                      {ord.orderStatus}
                    </span>
                    <p className="mt-0.5 font-mono text-xs font-semibold text-slate-900 tabular-nums">
                      {sym}
                      {ord.grandTotal} · {ord.paymentStatus}
                    </p>
                  </div>
                </div>

                <div className="my-3 space-y-1 text-xs text-slate-700">
                  {ord.items.map((it) => (
                    <div key={it.id} className="flex justify-between">
                      <span>
                        {it.quantity}× {it.name}
                      </span>
                      <span className="font-mono text-slate-500 tabular-nums">
                        {sym}
                        {it.price * it.quantity}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Waiter Assignment */}
                {ord.orderType === 'DINE_IN' && (
                  <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-500">Waiter:</span>
                    <select
                      value={ord.assignedWaiterName}
                      onChange={(e) => assignWaiter(ord.id, e.target.value)}
                      className="rounded border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-800 focus:border-emerald-600 focus:outline-none"
                    >
                      <option value="">Unassigned</option>
                      {waiters.map((w) => (
                        <option key={w.id} value={w.name}>
                          {w.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setInspectOrder(ord)}
                  className="inline-flex items-center gap-1 rounded border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>View Order</span>
                </button>

                {ord.orderStatus !== 'SERVED' && ord.orderStatus !== 'COMPLETED' && (
                  <button
                    type="button"
                    onClick={() => markOrderServed(ord.id)}
                    className="rounded bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
                  >
                    Mark Served
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setInvoiceOrder(ord)}
                  className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
                >
                  {ord.paymentStatus === 'PAID' ? (
                    <>
                      <Printer className="h-3.5 w-3.5" />
                      <span>Print Receipt</span>
                    </>
                  ) : (
                    <>
                      <FileText className="h-3.5 w-3.5" />
                      <span>Generate Bill</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Inspect Order Details Modal */}
      {inspectOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Order {inspectOrder.orderNumber}
                </h3>
                <p className="text-xs text-slate-500">
                  {inspectOrder.orderType} · Created by {inspectOrder.createdBy}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectOrder(null)}
                className="rounded p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs text-slate-700 border-b border-slate-100 pb-3">
              <p>
                <span className="text-slate-500">Customer:</span> {inspectOrder.customerName} (
                {inspectOrder.customerMobile})
              </p>
              {inspectOrder.tableNumber && (
                <p>
                  <span className="text-slate-500">Table:</span> {inspectOrder.tableNumber}
                </p>
              )}
              {inspectOrder.deliveryAddress && (
                <p>
                  <span className="text-slate-500">Address:</span> {inspectOrder.deliveryAddress}
                </p>
              )}
            </div>

            <div className="my-4 space-y-2">
              {inspectOrder.items.map((it) => (
                <div key={it.id} className="flex justify-between text-sm">
                  <span>
                    {it.quantity}× {it.name}
                    {it.notes ? <span className="block text-xs text-amber-700">{it.notes}</span> : null}
                  </span>
                  <span className="font-mono tabular-nums">
                    {sym}
                    {it.price * it.quantity}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 pt-3">
              <span className="font-mono text-sm font-bold text-slate-900">
                Total: {sym}
                {inspectOrder.grandTotal}
              </span>
              <button
                type="button"
                onClick={() => {
                  const target = inspectOrder;
                  setInspectOrder(null);
                  setInvoiceOrder(target);
                }}
                className="rounded-md bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-700"
              >
                Open Invoice &amp; Payment
              </button>
            </div>
          </div>
        </div>
      )}

      <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />
    </div>
  );
}
