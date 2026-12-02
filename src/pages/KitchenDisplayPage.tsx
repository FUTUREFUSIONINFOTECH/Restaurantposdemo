import React, { useMemo, useState } from 'react';
import { Check, ChefHat, Clock, Maximize2, Minimize2 } from 'lucide-react';
import { useDemoStore } from '../context/DemoStoreContext.tsx';
import type { KOTStatus } from '../types/index.ts';

const STATUS_TABS: ('ACTIVE' | KOTStatus)[] = [
  'ACTIVE',
  'NEW',
  'ACCEPTED',
  'PREPARING',
  'READY',
  'COMPLETED',
];

export function KitchenDisplayPage() {
  const {
    state,
    acceptKot,
    startPreparingKot,
    toggleKotItemReady,
    markKotReady,
    completeKot,
  } = useDemoStore();

  const [deptFilter, setDeptFilter] = useState<string>('ALL');
  const [statusTab, setStatusTab] = useState<'ACTIVE' | KOTStatus>('ACTIVE');
  const [fullScreenMode, setFullScreenMode] = useState(false);

  const visibleKots = useMemo(() => {
    return state.kots.filter((kot) => {
      if (deptFilter !== 'ALL' && kot.departmentId !== deptFilter) return false;
      if (statusTab === 'ACTIVE') {
        return kot.status !== 'COMPLETED';
      }
      return kot.status === statusTab;
    });
  }, [state.kots, deptFilter, statusTab]);

  const wrapperClass = fullScreenMode
    ? 'fixed inset-0 z-50 overflow-y-auto bg-neutral-950 p-6 text-neutral-100'
    : 'space-y-6';

  return (
    <div className={wrapperClass}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-emerald-600 text-white">
            <ChefHat className="h-5 w-5" />
          </div>
          <div>
            <h2
              className={`font-display text-xl font-semibold ${
                fullScreenMode ? 'text-white' : 'text-slate-900'
              }`}
            >
              Kitchen Display System (KDS)
            </h2>
            <p className={`text-xs ${fullScreenMode ? 'text-neutral-400' : 'text-slate-500'}`}>
              Department-separated KOT tickets synced live with POS &amp; Reception
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setFullScreenMode((prev) => !prev)}
          className={`inline-flex items-center gap-2 rounded-md border px-3.5 py-2 text-xs font-medium whitespace-nowrap ${
            fullScreenMode
              ? 'border-neutral-700 bg-neutral-900 text-neutral-200 hover:bg-neutral-800'
              : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          {fullScreenMode ? (
            <>
              <Minimize2 className="h-3.5 w-3.5" />
              <span>Exit Full Screen</span>
            </>
          ) : (
            <>
              <Maximize2 className="h-3.5 w-3.5" />
              <span>Full-Screen Kitchen View</span>
            </>
          )}
        </button>
      </div>

      {/* Filters */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3 ${
          fullScreenMode
            ? 'mt-6 border-neutral-800 bg-neutral-900'
            : 'border-slate-200 bg-white'
        }`}
      >
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setDeptFilter('ALL')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              deptFilter === 'ALL'
                ? 'bg-emerald-600 text-white'
                : fullScreenMode
                ? 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            All Counters
          </button>
          {state.departments.map((dept) => (
            <button
              key={dept.id}
              type="button"
              onClick={() => setDeptFilter(dept.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                deptFilter === dept.id
                  ? 'bg-emerald-600 text-white'
                  : fullScreenMode
                  ? 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {dept.name}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-md bg-slate-100/90 p-1 text-slate-900">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusTab(tab)}
              className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                statusTab === tab
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab === 'ACTIVE' ? 'Active Queue' : tab}
            </button>
          ))}
        </div>
      </div>

      {/* KOT Cards Grid */}
      {visibleKots.length === 0 ? (
        <div
          className={`rounded-lg border p-12 text-center text-sm ${
            fullScreenMode
              ? 'mt-6 border-neutral-800 bg-neutral-900 text-neutral-400'
              : 'border-slate-200 bg-white text-slate-500'
          }`}
        >
          No KOT tickets in this queue. Submit a new order in POS to see live kitchen tickets.
        </div>
      ) : (
        <div className={`grid gap-4 sm:grid-cols-2 xl:grid-cols-3 ${fullScreenMode ? 'mt-6' : ''}`}>
          {visibleKots.map((kot) => {
            const elapsedMins = Math.max(
              1,
              Math.floor((Date.now() - new Date(kot.createdAt).getTime()) / 60000)
            );
            const statusColor =
              kot.status === 'NEW'
                ? 'text-amber-600'
                : kot.status === 'ACCEPTED'
                ? 'text-sky-600'
                : kot.status === 'PREPARING'
                ? 'text-indigo-600'
                : kot.status === 'READY'
                ? 'text-emerald-600'
                : 'text-slate-500';

            return (
              <div
                key={kot.id}
                className={`flex flex-col justify-between rounded-lg border p-5 ${
                  fullScreenMode
                    ? 'border-neutral-800 bg-neutral-900 text-neutral-100'
                    : 'border-slate-200 bg-white text-slate-900'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 border-b border-slate-200/20 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-base font-bold">{kot.kotNumber}</span>
                        <span className="font-mono text-xs opacity-70">· {kot.orderNumber}</span>
                      </div>
                      <p className="mt-0.5 text-xs font-medium opacity-80">
                        {kot.departmentName} ·{' '}
                        {kot.tableNumber ? `Table ${kot.tableNumber}` : kot.orderType}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className={`text-xs font-bold ${statusColor}`}>{kot.status}</span>
                      <p className="mt-0.5 flex items-center justify-end gap-1 font-mono text-[11px] opacity-70 tabular-nums">
                        <Clock className="h-3 w-3" />
                        <span>{elapsedMins}m</span>
                      </p>
                    </div>
                  </div>

                  {/* Items */}
                  <div className="my-4 space-y-2.5">
                    {kot.items.map((item) => (
                      <div
                        key={item.id}
                        className={`flex items-start justify-between gap-2 rounded-md border p-2.5 ${
                          fullScreenMode
                            ? 'border-neutral-800 bg-neutral-950/60'
                            : 'border-slate-100 bg-slate-50'
                        }`}
                      >
                        <div>
                          <p
                            className={`text-sm font-medium ${
                              item.isReady ? 'line-through opacity-60' : ''
                            }`}
                          >
                            <span className="font-mono font-bold">{item.quantity}×</span> {item.name}
                          </p>
                          {item.notes && (
                            <p className="mt-0.5 text-xs text-amber-600">Note: {item.notes}</p>
                          )}
                        </div>
                        {kot.status !== 'COMPLETED' && (
                          <button
                            type="button"
                            onClick={() => toggleKotItemReady(kot.id, item.id)}
                            className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium shrink-0 ${
                              item.isReady
                                ? 'bg-emerald-600 text-white'
                                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            <Check className="h-3 w-3" />
                            <span>{item.isReady ? 'Ready' : 'Mark Item Ready'}</span>
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Card Controls */}
                <div className="flex flex-wrap items-center gap-2 border-t border-slate-200/20 pt-3">
                  {kot.status === 'NEW' && (
                    <button
                      type="button"
                      onClick={() => acceptKot(kot.id)}
                      className="flex-1 rounded-md bg-sky-600 px-3 py-2 text-xs font-medium text-white hover:bg-sky-700"
                    >
                      Accept
                    </button>
                  )}
                  {(kot.status === 'NEW' || kot.status === 'ACCEPTED') && (
                    <button
                      type="button"
                      onClick={() => startPreparingKot(kot.id)}
                      className="flex-1 rounded-md bg-amber-600 px-3 py-2 text-xs font-medium text-white hover:bg-amber-700"
                    >
                      Start Preparing
                    </button>
                  )}
                  {kot.status !== 'READY' && kot.status !== 'COMPLETED' && (
                    <button
                      type="button"
                      onClick={() => markKotReady(kot.id)}
                      className="flex-1 rounded-md bg-emerald-600 px-3 py-2 text-xs font-medium text-white hover:bg-emerald-700"
                    >
                      Mark KOT Ready
                    </button>
                  )}
                  {kot.status === 'READY' && (
                    <button
                      type="button"
                      onClick={() => completeKot(kot.id)}
                      className="flex-1 rounded-md bg-slate-800 px-3 py-2 text-xs font-medium text-white hover:bg-slate-700"
                    >
                      Complete Ticket
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
