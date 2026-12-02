import React, { useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { useDemoStore } from '../context/DemoStoreContext.tsx';

export function SettingsPage() {
  const { state, updateSettings, resetDemoData } = useDemoStore();

  const [hotelName, setHotelName] = useState(state.settings.hotelName);
  const [address, setAddress] = useState(state.settings.address);
  const [phone, setPhone] = useState(state.settings.phone);
  const [email, setEmail] = useState(state.settings.email);
  const [gstNumber, setGstNumber] = useState(state.settings.gstNumber);
  const [taxRatePercent, setTaxRatePercent] = useState(String(state.settings.taxRatePercent));
  const [receiptFooter, setReceiptFooter] = useState(state.settings.receiptFooter);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      hotelName: hotelName.trim(),
      address: address.trim(),
      phone: phone.trim(),
      email: email.trim(),
      gstNumber: gstNumber.trim(),
      taxRatePercent: Math.max(0, Math.min(50, Number(taxRatePercent) || 0)),
      receiptFooter: receiptFooter.trim(),
    });
    setSavedMsg('Demo restaurant & sample tax configuration updated.');
  };

  const handleConfirmReset = () => {
    resetDemoData();
    setConfirmReset(false);
    setSavedMsg('All demo data has been restored to initial seeded defaults.');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-semibold text-slate-900">
          Demo Restaurant Settings &amp; Data Reset
        </h2>
        <p className="mt-0.5 text-sm text-slate-600">
          Configure sample tax rates, restaurant invoice header, or reset all browser localStorage
          demo data.
        </p>
      </div>

      {savedMsg && (
        <div className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {savedMsg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-lg border border-slate-200 bg-white p-6 lg:col-span-8"
        >
          <div className="border-b border-slate-100 pb-3">
            <h3 className="font-display text-base font-semibold text-slate-900">
              Restaurant Profile &amp; Sample Tax Configuration
            </h3>
            <p className="text-xs text-slate-500">
              Sample configuration used for POS billing and printable invoices.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700">Restaurant Name</label>
              <input
                type="text"
                required
                value={hotelName}
                onChange={(e) => setHotelName(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Phone</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Address</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-sm font-medium text-slate-700">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Sample GSTIN</label>
              <input
                type="text"
                value={gstNumber}
                onChange={(e) => setGstNumber(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm focus:border-emerald-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Sample GST Rate (%)
              </label>
              <input
                type="number"
                step="0.5"
                min={0}
                max={50}
                value={taxRatePercent}
                onChange={(e) => setTaxRatePercent(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Receipt Footer</label>
            <input
              type="text"
              value={receiptFooter}
              onChange={(e) => setReceiptFooter(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
            >
              <Save className="h-4 w-4" />
              <span>Save Settings</span>
            </button>
          </div>
        </form>

        {/* Reset Demo Data Card */}
        <div className="h-fit space-y-4 rounded-lg border border-slate-200 bg-white p-6 lg:col-span-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="font-display text-base font-semibold text-slate-900">
              Reset Demo Data
            </h3>
            <p className="text-xs text-slate-500">
              Restore all 25 dishes, 12 tables, 10 orders, 5 reservations, and 5 staff accounts to
              their clean presentation defaults.
            </p>
          </div>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-red-300 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700 hover:bg-red-100"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Reset Demo Data</span>
            </button>
          ) : (
            <div className="space-y-3 rounded-md border border-red-200 bg-red-50 p-4">
              <p className="text-xs font-medium text-red-900">
                Confirm reset? Any custom orders, menu edits, or reservations created during this
                demo session will be cleared.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="flex-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmReset}
                  className="flex-1 rounded-md bg-red-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-800"
                >
                  Confirm Reset
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
