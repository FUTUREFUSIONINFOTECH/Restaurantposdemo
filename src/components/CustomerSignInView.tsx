import React, { useState } from 'react';
import { Building2, Eye, EyeOff, LogIn, UserPlus, UtensilsCrossed } from 'lucide-react';
import { useDemoStore } from '../context/DemoStoreContext.tsx';

interface CustomerSignInViewProps {
  variant: 'web' | 'app';
  onSuccess: () => void;
  onContinueAsGuest: () => void;
}

export function CustomerSignInView({
  variant,
  onSuccess,
  onContinueAsGuest,
}: CustomerSignInViewProps) {
  const { state, customerLogin, customerRegister } = useDemoStore();
  const [mode, setMode] = useState<'SIGNIN' | 'REGISTER'>('SIGNIN');
  const [identifier, setIdentifier] = useState('customer@grandeur.com');
  const [password, setPassword] = useState('cust123');
  const [showPassword, setShowPassword] = useState(false);

  const [regName, setRegName] = useState('');
  const [regMobile, setRegMobile] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regAddress, setRegAddress] = useState('');
  const [regPassword, setRegPassword] = useState('cust123');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (mode === 'SIGNIN') {
      const res = customerLogin(identifier, password);
      if (!res.ok) {
        setError(res.error || 'Unable to sign in.');
        return;
      }
      onSuccess();
    } else {
      const res = customerRegister({
        name: regName,
        email: regEmail,
        mobile: regMobile,
        password: regPassword,
        address: regAddress,
      });
      if (!res.ok) {
        setError(res.error || 'Unable to create account.');
        return;
      }
      onSuccess();
    }
  };

  const handleQuickDemo = () => {
    setError(null);
    const res = customerLogin('customer@grandeur.com', 'cust123');
    if (res.ok) {
      onSuccess();
    }
  };

  const isApp = variant === 'app';

  return (
    <div
      className={
        isApp
          ? 'mx-auto flex min-h-screen max-w-md flex-col justify-between bg-slate-50 p-4 text-slate-900'
          : 'min-h-screen bg-slate-50 text-slate-900'
      }
    >
      {!isApp && (
        <div className="border-b border-emerald-200 bg-emerald-50 px-4 py-2 text-center text-xs text-emerald-900">
          <span className="font-mono font-semibold uppercase tracking-wide">
            CUSTOMER WEBSITE SIGN IN
          </span>
          <span className="mx-2" aria-hidden="true">·</span>
          <span>Sign in to order food, book dining tables &amp; track live kitchen status</span>
        </div>
      )}

      <div
        className={
          isApp
            ? 'my-auto space-y-5'
            : 'mx-auto grid max-w-5xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:items-center'
        }
      >
        {/* Brand Header / Intro */}
        <div className={isApp ? 'text-center space-y-2' : 'space-y-5 lg:col-span-6'}>
          <div
            className={`inline-flex items-center gap-2.5 ${
              isApp ? 'justify-center' : ''
            }`}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-900 text-emerald-400">
              <UtensilsCrossed className="h-5 w-5" />
            </div>
            <div className="text-left">
              <h1 className="font-display text-lg font-bold text-slate-900">
                {state.settings.hotelName}
              </h1>
              <p className="text-xs text-emerald-700 font-medium">
                {isApp ? 'Customer Mobile App' : 'Online Ordering & Table Booking'}
              </p>
            </div>
          </div>

          {!isApp && (
            <div className="space-y-3">
              <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
                Welcome Back to Grandeur Dining
              </h2>
              <p className="text-sm leading-relaxed text-slate-600">
                Sign in with your customer account to auto-fill your delivery address, reserve
                tables in seconds, and view real-time kitchen &amp; rider updates.
              </p>
              <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Demo Customer Account
                </p>
                <p className="font-mono text-xs text-slate-800">
                  customer@grandeur.com · cust123 (Aarav Sharma)
                </p>
                <button
                  type="button"
                  onClick={handleQuickDemo}
                  className="inline-flex items-center gap-1.5 rounded-md bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>One-Click Demo Customer Sign In</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Auth Form Card */}
        <div
          className={`${
            isApp ? '' : 'lg:col-span-6'
          } rounded-xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm`}
        >
          <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setMode('SIGNIN');
                  setError(null);
                }}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold ${
                  mode === 'SIGNIN'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Sign In</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('REGISTER');
                  setError(null);
                }}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold ${
                  mode === 'REGISTER'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>Create Account</span>
              </button>
            </div>
            {isApp && (
              <Building2 className="h-4 w-4 text-slate-400" />
            )}
          </div>

          {error && (
            <div
              role="alert"
              className="mb-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'SIGNIN' ? (
              <>
                <div>
                  <label htmlFor="custLoginId" className="block text-xs font-medium text-slate-700">
                    Email or Mobile Number
                  </label>
                  <input
                    id="custLoginId"
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="customer@grandeur.com or 9845099887"
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="custLoginPwd" className="block text-xs font-medium text-slate-700">
                    Password
                  </label>
                  <div className="relative mt-1">
                    <input
                      id="custLoginPwd"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-md border border-slate-300 py-2 pl-3 pr-10 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div>
                  <label htmlFor="custRegName" className="block text-xs font-medium text-slate-700">
                    Full Name
                  </label>
                  <input
                    id="custRegName"
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="e.g. Karthik Raja"
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label
                      htmlFor="custRegMobile"
                      className="block text-xs font-medium text-slate-700"
                    >
                      Mobile
                    </label>
                    <input
                      id="custRegMobile"
                      type="tel"
                      required
                      value={regMobile}
                      onChange={(e) => setRegMobile(e.target.value)}
                      placeholder="9845012345"
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="custRegEmail"
                      className="block text-xs font-medium text-slate-700"
                    >
                      Email
                    </label>
                    <input
                      id="custRegEmail"
                      type="email"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="custRegPwd" className="block text-xs font-medium text-slate-700">
                    Create Password
                  </label>
                  <input
                    id="custRegPwd"
                    type="password"
                    required
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="custRegAddr" className="block text-xs font-medium text-slate-700">
                    Delivery Address (Optional)
                  </label>
                  <input
                    id="custRegAddr"
                    type="text"
                    value={regAddress}
                    onChange={(e) => setRegAddress(e.target.value)}
                    placeholder="Door No, Street, Area"
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              className="w-full rounded-md bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700"
            >
              {mode === 'SIGNIN' ? 'Sign In to Order' : 'Register & Continue'}
            </button>
          </form>

          {isApp && (
            <button
              type="button"
              onClick={handleQuickDemo}
              className="mt-2.5 w-full rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
            >
              One-Click Demo Sign In (Aarav Sharma)
            </button>
          )}

          <div className="mt-4 border-t border-slate-100 pt-3 text-center">
            <button
              type="button"
              onClick={onContinueAsGuest}
              className="text-xs font-semibold text-slate-600 underline hover:text-slate-900"
            >
              Browse Menu as Guest without Signing In
            </button>
          </div>
        </div>
      </div>

      {isApp && (
        <p className="pb-2 text-center font-mono text-[11px] text-slate-400">
          Demo: customer@grandeur.com · cust123
        </p>
      )}
    </div>
  );
}
