import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Pencil, Plus, X } from 'lucide-react';
import { useDemoStore } from '../context/DemoStoreContext.tsx';
import type { DemoReservation, ReservationStatus } from '../types/index.ts';

const STATUS_FILTERS: ('ALL' | ReservationStatus)[] = [
  'ALL',
  'PENDING',
  'CONFIRMED',
  'SEATED',
  'COMPLETED',
  'CANCELLED',
];

export function ReservationsPage() {
  const { state, addReservation, updateReservation, updateReservationStatus } = useDemoStore();
  const [searchParams] = useSearchParams();

  const [filter, setFilter] = useState<'ALL' | ReservationStatus>('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<DemoReservation | null>(null);

  const [customerName, setCustomerName] = useState('');
  const [mobile, setMobile] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState('19:30');
  const [guestCount, setGuestCount] = useState('4');
  const [tableId, setTableId] = useState(state.tables[0]?.id || 'tbl_1');
  const [specialRequest, setSpecialRequest] = useState('');

  useEffect(() => {
    const paramTable = searchParams.get('tableId');
    if (paramTable && state.tables.some((t) => t.id === paramTable)) {
      setEditing(null);
      setCustomerName('');
      setMobile('');
      setTableId(paramTable);
      setModalOpen(true);
    }
  }, [searchParams, state.tables]);

  const visible = state.reservations.filter(
    (r) => filter === 'ALL' || r.status === filter
  );

  const openAdd = () => {
    setEditing(null);
    setCustomerName('');
    setMobile('');
    setDate(new Date().toISOString().slice(0, 10));
    setTime('19:30');
    setGuestCount('4');
    setTableId(state.tables[0]?.id || 'tbl_1');
    setSpecialRequest('');
    setModalOpen(true);
  };

  const openEdit = (r: DemoReservation) => {
    setEditing(r);
    setCustomerName(r.customerName);
    setMobile(r.mobile);
    setDate(r.date);
    setTime(r.time);
    setGuestCount(String(r.guestCount));
    setTableId(r.tableId);
    setSpecialRequest(r.specialRequest);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const tbl = state.tables.find((t) => t.id === tableId);
    const payload = {
      customerName: customerName.trim(),
      mobile: mobile.trim(),
      date,
      time,
      guestCount: Math.max(1, Number(guestCount) || 2),
      tableId,
      tableNumber: tbl?.tableNumber || 'T-01',
      specialRequest: specialRequest.trim(),
    };

    if (editing) {
      updateReservation(editing.id, payload);
    } else {
      addReservation({ ...payload, status: 'CONFIRMED' });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-slate-900">
            Table Reservations
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">
            Create bookings, confirm arrivals, seat guests directly to tables, or cancel reservations.
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          <span>Add Reservation</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-1 rounded-md bg-slate-200/70 p-1 w-fit">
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
            {st === 'ALL' ? 'All Bookings' : st}
          </button>
        ))}
      </div>

      <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
              <tr>
                <th className="px-6 py-3.5">Booking ID</th>
                <th className="px-6 py-3.5">Customer</th>
                <th className="px-6 py-3.5">Date &amp; Time</th>
                <th className="px-6 py-3.5">Guests / Table</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-sm text-slate-500">
                    No reservations match this status filter.
                  </td>
                </tr>
              ) : (
                visible.map((res) => (
                  <tr key={res.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5 font-mono text-xs font-semibold text-slate-900 whitespace-nowrap">
                      {res.reservationNumber}
                    </td>
                    <td className="px-6 py-3.5">
                      <p className="font-medium text-slate-900">{res.customerName}</p>
                      <p className="font-mono text-xs text-slate-500">{res.mobile}</p>
                    </td>
                    <td className="px-6 py-3.5 font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                      {res.date} · {res.time}
                    </td>
                    <td className="px-6 py-3.5 text-xs text-slate-700 whitespace-nowrap">
                      <span className="font-semibold">{res.tableNumber}</span> · {res.guestCount}{' '}
                      guests
                    </td>
                    <td className="px-6 py-3.5 text-xs font-semibold whitespace-nowrap">
                      <span
                        className={
                          res.status === 'CONFIRMED'
                            ? 'text-emerald-700'
                            : res.status === 'SEATED'
                            ? 'text-teal-700'
                            : res.status === 'CANCELLED'
                            ? 'text-red-700'
                            : res.status === 'PENDING'
                            ? 'text-amber-700'
                            : 'text-slate-600'
                        }
                      >
                        {res.status}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {res.status === 'PENDING' && (
                          <button
                            type="button"
                            onClick={() => updateReservationStatus(res.id, 'CONFIRMED')}
                            className="rounded bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-700"
                          >
                            Confirm
                          </button>
                        )}
                        {(res.status === 'CONFIRMED' || res.status === 'PENDING') && (
                          <button
                            type="button"
                            onClick={() => updateReservationStatus(res.id, 'SEATED')}
                            className="rounded bg-slate-900 px-2.5 py-1 text-xs font-medium text-white hover:bg-slate-800"
                          >
                            Seat Customer
                          </button>
                        )}
                        {res.status !== 'CANCELLED' && res.status !== 'COMPLETED' && (
                          <button
                            type="button"
                            onClick={() => updateReservationStatus(res.id, 'CANCELLED')}
                            className="rounded border border-slate-200 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                          >
                            Cancel
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openEdit(res)}
                          className="rounded border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                          title="Edit reservation"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-lg rounded-lg border border-slate-200 bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                {editing ? 'Edit Reservation' : 'New Table Reservation'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Customer Name</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Mobile Number</label>
                  <input
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Date</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Time</label>
                  <input
                    type="time"
                    required
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Guests</label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    required
                    value={guestCount}
                    onChange={(e) => setGuestCount(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Table</label>
                <select
                  value={tableId}
                  onChange={(e) => setTableId(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                >
                  {state.tables.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.tableNumber} ({t.floorSection} · {t.capacity} seats · {t.status})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Special Request
                </label>
                <input
                  type="text"
                  value={specialRequest}
                  onChange={(e) => setSpecialRequest(e.target.value)}
                  placeholder="Optional seating or occasion notes"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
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
                  {editing ? 'Update Booking' : 'Save Reservation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
