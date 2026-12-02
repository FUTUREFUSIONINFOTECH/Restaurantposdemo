import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarPlus, FileText, ShoppingBag, Users } from 'lucide-react';
import { InvoiceModal } from '../components/InvoiceModal.tsx';
import { useDemoStore } from '../context/DemoStoreContext.tsx';
import type { DemoOrder, TableStatus } from '../types/index.ts';

const STATUS_FILTERS: ('ALL' | TableStatus)[] = [
  'ALL',
  'AVAILABLE',
  'OCCUPIED',
  'RESERVED',
  'CLEANING',
];

const STATUS_STYLE: Record<TableStatus, string> = {
  AVAILABLE: 'border-emerald-200 bg-emerald-50/40',
  OCCUPIED: 'border-amber-300 bg-amber-50/40',
  RESERVED: 'border-sky-200 bg-sky-50/40',
  CLEANING: 'border-slate-300 bg-slate-100/70',
};

const STATUS_TEXT: Record<TableStatus, string> = {
  AVAILABLE: 'text-emerald-700',
  OCCUPIED: 'text-amber-700',
  RESERVED: 'text-sky-700',
  CLEANING: 'text-slate-600',
};

export function TablesPage() {
  const { state, updateTableStatus } = useDemoStore();
  const navigate = useNavigate();
  const sym = state.settings.currencySymbol;

  const [filter, setFilter] = useState<'ALL' | TableStatus>('ALL');
  const [selectedTableId, setSelectedTableId] = useState<string>(state.tables[0]?.id || 'tbl_1');
  const [invoiceOrder, setInvoiceOrder] = useState<DemoOrder | null>(null);

  const visibleTables = useMemo(
    () => state.tables.filter((t) => filter === 'ALL' || t.status === filter),
    [state.tables, filter]
  );

  const selectedTable =
    state.tables.find((t) => t.id === selectedTableId) || state.tables[0] || null;

  const tableOrders = useMemo(() => {
    if (!selectedTable) return [];
    return state.orders.filter((o) => o.tableId === selectedTable.id);
  }, [state.orders, selectedTable]);

  const activeOrder = selectedTable?.currentOrderId
    ? state.orders.find((o) => o.id === selectedTable.currentOrderId) || null
    : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-slate-900">
            Restaurant Floor & Tables ({state.tables.length} Tables)
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">
            Inspect table occupancy, switch status, launch POS orders, or view table order history.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-md bg-slate-200/70 p-1">
          {STATUS_FILTERS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                filter === st
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {st === 'ALL' ? 'All Tables' : st.charAt(0) + st.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* 12 Tables Grid */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 lg:col-span-7 content-start">
          {visibleTables.map((tbl) => {
            const isSelected = tbl.id === selectedTable?.id;
            const currentOrd = tbl.currentOrderId
              ? state.orders.find((o) => o.id === tbl.currentOrderId)
              : null;

            return (
              <button
                key={tbl.id}
                type="button"
                onClick={() => setSelectedTableId(tbl.id)}
                className={`rounded-lg border p-4 text-left transition-all ${
                  STATUS_STYLE[tbl.status]
                } ${isSelected ? 'ring-2 ring-emerald-600' : 'hover:border-slate-400'}`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-lg font-bold text-slate-900">
                    {tbl.tableNumber}
                  </span>
                  <span className={`text-xs font-semibold ${STATUS_TEXT[tbl.status]}`}>
                    {tbl.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  {tbl.floorSection} · <Users className="inline h-3 w-3" /> {tbl.capacity} Seats
                </p>
                {currentOrd ? (
                  <p className="mt-2 font-mono text-xs font-medium text-slate-800">
                    {currentOrd.orderNumber} · {sym}
                    {currentOrd.grandTotal}
                  </p>
                ) : (
                  <p className="mt-2 text-xs text-slate-400">No active order</p>
                )}
              </button>
            );
          })}
        </div>

        {/* Table Details & Order History Panel */}
        {selectedTable && (
          <div className="space-y-5 rounded-lg border border-slate-200 bg-white p-6 lg:col-span-5 h-fit">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Table {selectedTable.tableNumber}
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedTable.floorSection} · Capacity {selectedTable.capacity} guests
                </p>
              </div>
              <span className={`text-xs font-semibold ${STATUS_TEXT[selectedTable.status]}`}>
                {selectedTable.status}
              </span>
            </div>

            {/* Quick Table Actions */}
            <div className="grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => navigate(`/pos?tableId=${selectedTable.id}`)}
                className="inline-flex items-center justify-center gap-2 rounded-md bg-emerald-600 px-3 py-2 text-xs font-medium text-white hover:bg-emerald-700"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Create Table Order</span>
              </button>
              <button
                type="button"
                onClick={() => navigate(`/reservations?tableId=${selectedTable.id}`)}
                className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <CalendarPlus className="h-3.5 w-3.5" />
                <span>Reserve Table</span>
              </button>
            </div>

            {/* Status Switcher */}
            <div>
              <p className="mb-2 text-xs font-medium text-slate-600">Change Table Status</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {(['AVAILABLE', 'OCCUPIED', 'RESERVED', 'CLEANING'] as TableStatus[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => updateTableStatus(selectedTable.id, st)}
                    className={`rounded-md border px-2 py-1.5 text-[11px] font-medium transition-colors ${
                      selectedTable.status === st
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Active Order Details */}
            {activeOrder && (
              <div className="rounded-md border border-slate-200 bg-slate-50 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-slate-900">
                    Active: {activeOrder.orderNumber}
                  </span>
                  <span className="text-xs font-medium text-amber-700">
                    {activeOrder.orderStatus}
                  </span>
                </div>
                <div className="space-y-1 text-xs text-slate-600">
                  {activeOrder.items.map((it) => (
                    <div key={it.id} className="flex justify-between">
                      <span>
                        {it.quantity}x {it.name}
                      </span>
                      <span className="font-mono tabular-nums">
                        {sym}
                        {it.price * it.quantity}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between border-t border-slate-200 pt-2">
                  <span className="font-mono text-xs font-bold text-slate-900">
                    Total: {sym}
                    {activeOrder.grandTotal}
                  </span>
                  <button
                    type="button"
                    onClick={() => setInvoiceOrder(activeOrder)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>View / Settle Bill</span>
                  </button>
                </div>
              </div>
            )}

            {/* Table Order History */}
            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Table Order History ({tableOrders.length})
              </h4>
              {tableOrders.length === 0 ? (
                <p className="text-xs text-slate-500">No orders recorded for this table yet.</p>
              ) : (
                <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto">
                  {tableOrders.map((ord) => (
                    <div key={ord.id} className="flex items-center justify-between py-2.5 text-xs">
                      <div>
                        <p className="font-mono font-semibold text-slate-800">{ord.orderNumber}</p>
                        <p className="text-slate-500">
                          {new Date(ord.createdAt).toLocaleTimeString()} · {ord.orderStatus}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-semibold text-slate-900 tabular-nums">
                          {sym}
                          {ord.grandTotal}
                        </span>
                        <button
                          type="button"
                          onClick={() => setInvoiceOrder(ord)}
                          className="rounded border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
                        >
                          Invoice
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />
    </div>
  );
}
