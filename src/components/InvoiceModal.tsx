import React, { useState } from 'react';
import { CheckCircle2, Printer, X } from 'lucide-react';
import { useDemoStore } from '../context/DemoStoreContext.tsx';
import type { DemoOrder, PaymentMethod } from '../types/index.ts';

interface InvoiceModalProps {
  order: DemoOrder | null;
  onClose: () => void;
}

export function InvoiceModal({ order, onClose }: InvoiceModalProps) {
  const { state, collectPayment } = useDemoStore();
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>(
    order?.paymentMethod || 'UPI'
  );

  if (!order) return null;

  const liveOrder = state.orders.find((o) => o.id === order.id) || order;
  const { settings } = state;

  const handlePayAndSettle = () => {
    collectPayment(liveOrder.id, selectedMethod);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 overflow-y-auto">
      <div className="w-full max-w-lg rounded-lg border border-slate-200 bg-white shadow-xl">
        {/* Modal Actions Header (not printed) */}
        <div className="no-print flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              Customer Invoice & Bill
            </h3>
            <p className="text-xs text-slate-500">
              {liveOrder.invoiceNumber} · {liveOrder.orderNumber}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close invoice"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Printable Invoice Area */}
        <div id="printable-invoice-area" className="p-6 text-slate-900">
          <div className="border-b border-dashed border-slate-300 pb-4 text-center">
            <h2 className="font-display text-lg font-bold tracking-tight text-slate-900">
              {settings.hotelName}
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">{settings.address}</p>
            <p className="text-xs text-slate-600">
              Tel: {settings.phone} · GSTIN: {settings.gstNumber}
            </p>
            <p className="mt-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
              DEMO MODE · SAMPLE TAX INVOICE
            </p>
          </div>

          <div className="grid grid-cols-2 gap-y-1.5 border-b border-dashed border-slate-300 py-3 text-xs">
            <div>
              <span className="text-slate-500">Invoice No: </span>
              <span className="font-mono font-medium">{liveOrder.invoiceNumber}</span>
            </div>
            <div className="text-right">
              <span className="text-slate-500">Order No: </span>
              <span className="font-mono font-medium">{liveOrder.orderNumber}</span>
            </div>
            <div>
              <span className="text-slate-500">Date: </span>
              <span className="font-mono tabular-nums">
                {new Date(liveOrder.createdAt).toLocaleString()}
              </span>
            </div>
            <div className="text-right">
              <span className="text-slate-500">Type: </span>
              <span className="font-medium">
                {liveOrder.orderType === 'DINE_IN'
                  ? `Dine-In (${liveOrder.tableNumber || 'Table'})`
                  : liveOrder.orderType}
              </span>
            </div>
            <div>
              <span className="text-slate-500">Customer: </span>
              <span className="font-medium">{liveOrder.customerName}</span>
            </div>
            <div className="text-right">
              <span className="text-slate-500">Payment: </span>
              <span className="font-medium">
                {liveOrder.paymentStatus === 'PAID'
                  ? `${liveOrder.paymentMethod} (Paid)`
                  : 'Pending'}
              </span>
            </div>
          </div>

          {/* Items Table */}
          <table className="w-full py-3 text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 text-left font-medium">Item</th>
                <th className="py-2 text-center font-medium">Qty</th>
                <th className="py-2 text-right font-medium">Rate</th>
                <th className="py-2 text-right font-medium">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {liveOrder.items.map((item) => (
                <tr key={item.id}>
                  <td className="py-2 pr-2 font-medium text-slate-800">{item.name}</td>
                  <td className="py-2 text-center font-mono tabular-nums">{item.quantity}</td>
                  <td className="py-2 text-right font-mono tabular-nums">
                    {settings.currencySymbol}
                    {item.price.toFixed(2)}
                  </td>
                  <td className="py-2 text-right font-mono tabular-nums">
                    {settings.currencySymbol}
                    {(item.price * item.quantity).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totals */}
          <div className="space-y-1.5 border-t border-dashed border-slate-300 pt-3 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="font-mono tabular-nums">
                {settings.currencySymbol}
                {liveOrder.subtotal.toFixed(2)}
              </span>
            </div>
            {liveOrder.discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount</span>
                <span className="font-mono tabular-nums">
                  -{settings.currencySymbol}
                  {liveOrder.discount.toFixed(2)}
                </span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>Sample GST ({liveOrder.taxRatePercent}%)</span>
              <span className="font-mono tabular-nums">
                {settings.currencySymbol}
                {liveOrder.taxAmount.toFixed(2)}
              </span>
            </div>
            {liveOrder.deliveryCharge > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>Delivery Charge</span>
                <span className="font-mono tabular-nums">
                  {settings.currencySymbol}
                  {liveOrder.deliveryCharge.toFixed(2)}
                </span>
              </div>
            )}
            <div className="flex justify-between border-t border-slate-200 pt-2 font-display text-base font-bold text-slate-900">
              <span>Grand Total</span>
              <span className="font-mono tabular-nums">
                {settings.currencySymbol}
                {liveOrder.grandTotal.toFixed(2)}
              </span>
            </div>
          </div>

          <p className="mt-4 border-t border-dashed border-slate-300 pt-3 text-center text-[11px] text-slate-500">
            {settings.receiptFooter}
          </p>
        </div>

        {/* Interactive Payment Settlement & Print Controls */}
        <div className="no-print space-y-3 border-t border-slate-200 bg-slate-50 px-5 py-4 rounded-b-lg">
          {liveOrder.paymentStatus === 'PENDING' && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5">
                {(['CASH', 'UPI', 'CARD'] as PaymentMethod[]).map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setSelectedMethod(method)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium border transition-colors ${
                      selectedMethod === method
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {method}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handlePayAndSettle}
                className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-700"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Mark Paid ({selectedMethod})</span>
              </button>
            </div>
          )}

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              Close
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800"
            >
              <Printer className="h-4 w-4" />
              <span>Print Bill</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
