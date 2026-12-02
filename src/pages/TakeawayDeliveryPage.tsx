import React, { useMemo, useState } from 'react';
import { FileText, Package, Truck } from 'lucide-react';
import { InvoiceModal } from '../components/InvoiceModal.tsx';
import { useDemoStore } from '../context/DemoStoreContext.tsx';
import type { DeliveryStatus, DemoOrder, PickupStatus } from '../types/index.ts';

const DELIVERY_STATUSES: DeliveryStatus[] = [
  'ORDER_RECEIVED',
  'PREPARING',
  'READY',
  'PICKED_UP',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
];

const PICKUP_STATUSES: PickupStatus[] = ['PREPARING', 'READY', 'PICKED_UP'];

export function TakeawayDeliveryPage() {
  const { state, updatePickupStatus, updateDeliveryStatus } = useDemoStore();
  const sym = state.settings.currencySymbol;

  const [view, setView] = useState<'TAKEAWAY' | 'DELIVERY'>('TAKEAWAY');
  const [invoiceOrder, setInvoiceOrder] = useState<DemoOrder | null>(null);

  const takeawayOrders = useMemo(
    () => state.orders.filter((o) => o.orderType === 'TAKEAWAY'),
    [state.orders]
  );

  const deliveryOrders = useMemo(
    () => state.orders.filter((o) => o.orderType === 'DELIVERY'),
    [state.orders]
  );

  const deliveryDrivers = useMemo(
    () => state.staff.filter((s) => s.role === 'DELIVERY' || s.role === 'WAITER'),
    [state.staff]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-slate-900">
            Takeaway &amp; Delivery Operations
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">
            Track parcel pickup readiness and assign delivery riders for doorstep orders.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-md bg-slate-200/70 p-1">
          <button
            type="button"
            onClick={() => setView('TAKEAWAY')}
            className={`inline-flex items-center gap-1.5 rounded px-3.5 py-1.5 text-xs font-medium transition-colors ${
              view === 'TAKEAWAY'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Package className="h-3.5 w-3.5" />
            <span>Takeaway ({takeawayOrders.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setView('DELIVERY')}
            className={`inline-flex items-center gap-1.5 rounded px-3.5 py-1.5 text-xs font-medium transition-colors ${
              view === 'DELIVERY'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Truck className="h-3.5 w-3.5" />
            <span>Delivery ({deliveryOrders.length})</span>
          </button>
        </div>
      </div>

      {view === 'TAKEAWAY' ? (
        <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                <tr>
                  <th className="px-6 py-3.5">Order</th>
                  <th className="px-6 py-3.5">Customer &amp; Mobile</th>
                  <th className="px-6 py-3.5">Items</th>
                  <th className="px-6 py-3.5">Amount</th>
                  <th className="px-6 py-3.5">Payment</th>
                  <th className="px-6 py-3.5">Pickup Status</th>
                  <th className="px-6 py-3.5 text-right">Invoice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {takeawayOrders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-10 text-center text-sm text-slate-500">
                      No takeaway orders found. Create one from POS Billing.
                    </td>
                  </tr>
                ) : (
                  takeawayOrders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-slate-50/70">
                      <td className="px-6 py-3.5 font-mono text-xs font-semibold text-slate-900 whitespace-nowrap">
                        {ord.orderNumber}
                      </td>
                      <td className="px-6 py-3.5">
                        <p className="font-medium text-slate-900">{ord.customerName}</p>
                        <p className="font-mono text-xs text-slate-500">{ord.customerMobile}</p>
                      </td>
                      <td className="px-6 py-3.5 text-xs text-slate-700">
                        {ord.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                      </td>
                      <td className="px-6 py-3.5 font-mono text-xs font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                        {sym}
                        {ord.grandTotal}
                      </td>
                      <td className="px-6 py-3.5 text-xs whitespace-nowrap">
                        <span
                          className={
                            ord.paymentStatus === 'PAID'
                              ? 'font-medium text-emerald-700'
                              : 'font-medium text-amber-700'
                          }
                        >
                          {ord.paymentStatus === 'PAID'
                            ? `${ord.paymentMethod} · Paid`
                            : 'Pending'}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 whitespace-nowrap">
                        <select
                          value={ord.pickupStatus}
                          onChange={(e) =>
                            updatePickupStatus(ord.id, e.target.value as PickupStatus)
                          }
                          className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 focus:border-emerald-600 focus:outline-none"
                        >
                          {PICKUP_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-6 py-3.5 text-right whitespace-nowrap">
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
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                <tr>
                  <th className="px-6 py-3.5">Order</th>
                  <th className="px-6 py-3.5">Customer &amp; Address</th>
                  <th className="px-6 py-3.5">Items</th>
                  <th className="px-6 py-3.5">Fee / Total</th>
                  <th className="px-6 py-3.5">Delivery Staff</th>
                  <th className="px-6 py-3.5">Delivery Status</th>
                  <th className="px-6 py-3.5 text-right">Invoice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {deliveryOrders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-10 text-center text-sm text-slate-500">
                      No delivery orders found. Create one from POS Billing.
                    </td>
                  </tr>
                ) : (
                  deliveryOrders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-slate-50/70">
                      <td className="px-6 py-3.5 font-mono text-xs font-semibold text-slate-900 whitespace-nowrap">
                        {ord.orderNumber}
                      </td>
                      <td className="px-6 py-3.5">
                        <p className="font-medium text-slate-900">
                          {ord.customerName} ·{' '}
                          <span className="font-mono text-xs text-slate-500">
                            {ord.customerMobile}
                          </span>
                        </p>
                        <p className="text-xs text-slate-600">{ord.deliveryAddress}</p>
                      </td>
                      <td className="px-6 py-3.5 text-xs text-slate-700">
                        {ord.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                      </td>
                      <td className="px-6 py-3.5 font-mono text-xs tabular-nums whitespace-nowrap">
                        <p className="font-semibold text-slate-900">
                          {sym}
                          {ord.grandTotal}
                        </p>
                        <p className="text-slate-500">
                          Fee: {sym}
                          {ord.deliveryCharge}
                        </p>
                      </td>
                      <td className="px-6 py-3.5 whitespace-nowrap">
                        <select
                          value={ord.assignedDeliveryStaff}
                          onChange={(e) =>
                            updateDeliveryStatus(ord.id, ord.deliveryStatus, e.target.value)
                          }
                          className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-800 focus:border-emerald-600 focus:outline-none"
                        >
                          <option value="">Unassigned</option>
                          {deliveryDrivers.map((d) => (
                            <option key={d.id} value={d.name}>
                              {d.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-6 py-3.5 whitespace-nowrap">
                        <select
                          value={ord.deliveryStatus}
                          onChange={(e) =>
                            updateDeliveryStatus(ord.id, e.target.value as DeliveryStatus)
                          }
                          className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 focus:border-emerald-600 focus:outline-none"
                        >
                          {DELIVERY_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-6 py-3.5 text-right whitespace-nowrap">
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
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />
    </div>
  );
}
