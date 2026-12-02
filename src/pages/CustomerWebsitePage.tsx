import React, { useEffect, useMemo, useState } from 'react';
import { getImageUrl } from '../utils/imageUtils';
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  LogIn,
  LogOut,
  MapPin,
  Minus,
  Phone,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  UserCheck,
  Utensils,
} from 'lucide-react';
import { CustomerSignInView } from '../components/CustomerSignInView.tsx';
import { InvoiceModal } from '../components/InvoiceModal.tsx';
import { useDemoStore } from '../context/DemoStoreContext.tsx';
import { FOOD_IMAGES } from '../demo/seedData.ts';
import type { DemoOrder, FoodType, OrderType, PaymentMethod } from '../types/index.ts';

interface CartItem {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  notes: string;
}

export function CustomerWebsitePage() {
  const { state, currentCustomer, customerLogout, createOrder, addReservation } = useDemoStore();
  const sym = state.settings.currencySymbol;

  const [guestMode, setGuestMode] = useState(false);
  const [showAuthScreen, setShowAuthScreen] = useState(false);

  const [activeSection, setActiveSection] = useState<'MENU' | 'RESERVE' | 'TRACK'>('MENU');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [foodTypeFilter, setFoodTypeFilter] = useState<'ALL' | FoodType>('ALL');
  const [search, setSearch] = useState('');

  // Order Cart & Checkout
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orderType, setOrderType] = useState<OrderType>('DELIVERY');
  const [tableId, setTableId] = useState<string>(state.tables[0]?.id || 'tbl_1');
  const [customerName, setCustomerName] = useState(currentCustomer?.name || '');
  const [customerMobile, setCustomerMobile] = useState(currentCustomer?.mobile || '');
  const [deliveryAddress, setDeliveryAddress] = useState(currentCustomer?.address || '');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [placedOrder, setPlacedOrder] = useState<DemoOrder | null>(null);
  const [invoiceOrder, setInvoiceOrder] = useState<DemoOrder | null>(null);
  const [orderError, setOrderError] = useState<string | null>(null);

  // Reservation Form
  const [resName, setResName] = useState(currentCustomer?.name || '');
  const [resMobile, setResMobile] = useState(currentCustomer?.mobile || '');
  const [resDate, setResDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [resTime, setResTime] = useState('19:30');
  const [resGuests, setResGuests] = useState('4');
  const [resTableId, setResTableId] = useState(state.tables[0]?.id || 'tbl_1');
  const [resNotes, setResNotes] = useState('');
  const [resConfirmed, setResConfirmed] = useState(false);

  useEffect(() => {
    if (currentCustomer) {
      setCustomerName((prev) => prev || currentCustomer.name);
      setCustomerMobile((prev) => prev || currentCustomer.mobile);
      setDeliveryAddress((prev) => prev || currentCustomer.address);
      setResName((prev) => prev || currentCustomer.name);
      setResMobile((prev) => prev || currentCustomer.mobile);
    }
  }, [currentCustomer]);

  const visibleMenu = useMemo(() => {
    return state.menuItems.filter((m) => {
      if (selectedCategory !== 'ALL' && m.categoryId !== selectedCategory) return false;
      if (foodTypeFilter !== 'ALL' && m.foodType !== foodTypeFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        if (!m.name.toLowerCase().includes(q) && !m.description.toLowerCase().includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [state.menuItems, selectedCategory, foodTypeFilter, search]);

  const addToCart = (menuItemId: string) => {
    const dish = state.menuItems.find((m) => m.id === menuItemId);
    if (!dish || !dish.isAvailable) return;
    setOrderError(null);
    setCart((prev) => {
      const existing = prev.find((c) => c.menuItemId === menuItemId);
      if (existing) {
        return prev.map((c) =>
          c.menuItemId === menuItemId ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [...prev, { menuItemId: dish.id, name: dish.name, price: dish.price, quantity: 1, notes: '' }];
    });
  };

  const updateQty = (menuItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.menuItemId === menuItemId ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0)
    );
  };

  const subtotal = cart.reduce((s, c) => s + c.price * c.quantity, 0);
  const taxAmount = Number(((subtotal * state.settings.taxRatePercent) / 100).toFixed(2));
  const deliveryFee = orderType === 'DELIVERY' && cart.length > 0 ? 40 : 0;
  const grandTotal = Math.round(subtotal + taxAmount + deliveryFee);
  const totalCartItems = cart.reduce((s, c) => s + c.quantity, 0);

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    setOrderError(null);
    if (cart.length === 0) {
      setOrderError('Please add at least one dish to your cart.');
      return;
    }
    if (!customerName.trim() || !customerMobile.trim()) {
      setOrderError('Please enter your name and mobile number.');
      return;
    }
    if (orderType === 'DELIVERY' && !deliveryAddress.trim()) {
      setOrderError('Please enter your delivery address.');
      return;
    }

    const created = createOrder({
      orderType,
      tableId: orderType === 'DINE_IN' ? tableId : null,
      customerName: customerName.trim(),
      customerMobile: customerMobile.trim(),
      deliveryAddress: deliveryAddress.trim(),
      deliveryCharge: deliveryFee,
      discount: 0,
      paymentMethod,
      payNow: orderType !== 'DINE_IN',
      items: cart.map((c) => ({ menuItemId: c.menuItemId, quantity: c.quantity, notes: c.notes })),
    });

    setPlacedOrder(created);
    setCart([]);
    setActiveSection('TRACK');
  };

  const handleReserve = (e: React.FormEvent) => {
    e.preventDefault();
    const tbl = state.tables.find((t) => t.id === resTableId);
    addReservation({
      customerName: resName.trim(),
      mobile: resMobile.trim(),
      date: resDate,
      time: resTime,
      guestCount: Math.max(1, Number(resGuests) || 2),
      tableId: resTableId,
      tableNumber: tbl?.tableNumber || 'T-01',
      status: 'CONFIRMED',
      specialRequest: resNotes.trim(),
    });
    setResConfirmed(true);
    setResName('');
    setResMobile('');
    setResNotes('');
  };

  const recentCustomerOrders = useMemo(() => state.orders.slice(0, 6), [state.orders]);

  if ((!currentCustomer && !guestMode) || showAuthScreen) {
    return (
      <CustomerSignInView
        variant="web"
        onSuccess={() => {
          setShowAuthScreen(false);
          setGuestMode(false);
        }}
        onContinueAsGuest={() => {
          setGuestMode(true);
          setShowAuthScreen(false);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Demo Storefront Banner */}
      <div className="border-b border-emerald-200 bg-emerald-50 px-4 py-1.5 text-center text-xs text-emerald-900">
        <span className="font-mono font-semibold uppercase">CUSTOMER WEBSITE DEMO</span>
        <span className="mx-2" aria-hidden="true">·</span>
        <span>Orders &amp; table bookings made here sync live to Kitchen KDS, Reception &amp; Admin</span>
      </div>

      {/* Top Storefront Bar (3-zone contract) */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveSection('MENU');
            }}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            {state.settings.hotelName}
          </a>

          <nav className="flex items-center gap-6 text-sm font-medium">
            <button
              type="button"
              onClick={() => setActiveSection('MENU')}
              className={`whitespace-nowrap shrink-0 transition-colors ${
                activeSection === 'MENU'
                  ? 'text-emerald-700 underline underline-offset-4'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Order Menu
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('RESERVE')}
              className={`whitespace-nowrap shrink-0 transition-colors ${
                activeSection === 'RESERVE'
                  ? 'text-emerald-700 underline underline-offset-4'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Book Table
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('TRACK')}
              className={`whitespace-nowrap shrink-0 transition-colors ${
                activeSection === 'TRACK'
                  ? 'text-emerald-700 underline underline-offset-4'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Track Orders
            </button>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            {currentCustomer ? (
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline-flex items-center gap-1 text-xs font-medium text-slate-700">
                  <UserCheck className="h-3.5 w-3.5 text-emerald-600" />
                  <span>{currentCustomer.name}</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    customerLogout();
                    setGuestMode(false);
                    setShowAuthScreen(true);
                  }}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowAuthScreen(true)}
                className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
              >
                <LogIn className="h-3.5 w-3.5 text-emerald-600" />
                <span>Sign In</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setActiveSection('MENU')}
              className="inline-flex items-center gap-2 rounded-md bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-700 whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Cart ({totalCartItems})</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Split */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl items-stretch gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="flex flex-col justify-center space-y-5 lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Authentic South &amp; North Indian Kitchen
            </p>
            <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl [text-wrap:balance]">
              Freshly Prepared Biriyani, Crisp Tiffin &amp; Tandoori Specialties
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-slate-600">
              Order directly for doorstep delivery, quick takeaway pickup, or scan-and-order right
              from your dining table. Every order routes straight to our kitchen counters.
            </p>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-emerald-700" />
                {state.settings.address}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-emerald-700" />
                {state.settings.phone}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-emerald-700" />
                Open Daily · 7:00 AM – 11:00 PM
              </span>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => setActiveSection('MENU')}
                className="rounded-md bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700"
              >
                Explore Menu &amp; Order
              </button>
              <button
                type="button"
                onClick={() => setActiveSection('RESERVE')}
                className="rounded-md border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50"
              >
                Reserve a Dining Table
              </button>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100 lg:col-span-5">
            <img
              src={FOOD_IMAGES.biriyani}
              alt="Grandeur Restaurant signature Chicken Biriyani"
              referrerPolicy="no-referrer"
              className="h-64 w-full object-cover lg:h-full"
            />
          </div>
        </div>
      </section>

      {/* Main Storefront Body */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {activeSection === 'MENU' && (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Menu Catalog */}
            <div className="space-y-5 lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3.5">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search dishes (e.g. Biriyani, Dosa, Paneer)..."
                    className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-1 rounded-md bg-slate-100 p-1">
                  {(['ALL', 'VEG', 'NON_VEG', 'EGG'] as const).map((ft) => (
                    <button
                      key={ft}
                      type="button"
                      onClick={() => setFoodTypeFilter(ft)}
                      className={`rounded px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                        foodTypeFilter === ft
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {ft === 'ALL'
                        ? 'All'
                        : ft === 'NON_VEG'
                        ? 'Non-Veg'
                        : ft === 'VEG'
                        ? 'Veg'
                        : 'Egg'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Category Filter Strip */}
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('ALL')}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                    selectedCategory === 'ALL'
                      ? 'bg-slate-900 text-white'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  All Categories
                </button>
                {state.categories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedCategory(c.id)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                      selectedCategory === c.id
                        ? 'bg-slate-900 text-white'
                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>

              {/* Food Grid */}
              <div className="grid gap-4 sm:grid-cols-2">
                {visibleMenu.map((item) => {
                  const qty = cart.find((c) => c.menuItemId === item.id)?.quantity || 0;
                  return (
                    <div
                      key={item.id}
                      className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white"
                    >
                      <div className="relative h-36 bg-slate-100">
                        {item.image ? (
                          <img
  src={getImageUrl(item.image)}
  alt={item.name}
  referrerPolicy="no-referrer"
  className="h-full w-full object-cover"
  onError={(e) => {
    e.currentTarget.style.display = 'none';
  }}
/>
                        ) : (
                          <div className="flex h-full items-center justify-center text-slate-400">
                            <Utensils className="h-7 w-7" />
                          </div>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col justify-between p-4">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-display text-base font-semibold text-slate-900">
                              {item.name}
                            </h3>
                            <span className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                              {sym}
                              {item.price}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs font-medium text-slate-500">
                            {item.foodType === 'NON_VEG'
                              ? 'Non-Veg'
                              : item.foodType === 'VEG'
                              ? 'Pure Veg'
                              : 'Egg'}{' '}
                            · {item.preparationTime} mins
                          </p>
                          <p className="mt-2 line-clamp-2 text-xs text-slate-600">
                            {item.description}
                          </p>
                        </div>

                        <div className="mt-4 flex items-center justify-end">
                          {!item.isAvailable ? (
                            <span className="text-xs font-medium text-red-600">
                              Currently Unavailable
                            </span>
                          ) : qty === 0 ? (
                            <button
                              type="button"
                              onClick={() => addToCart(item.id)}
                              className="rounded-md bg-emerald-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
                            >
                              + Add to Cart
                            </button>
                          ) : (
                            <div className="inline-flex items-center gap-2 rounded-md border border-emerald-600 bg-emerald-50 px-2 py-1">
                              <button
                                type="button"
                                onClick={() => updateQty(item.id, -1)}
                                className="rounded p-0.5 text-emerald-800 hover:bg-emerald-200"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="font-mono text-xs font-bold text-emerald-900 tabular-nums">
                                {qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQty(item.id, 1)}
                                className="rounded p-0.5 text-emerald-800 hover:bg-emerald-200"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Checkout Cart */}
            <form
              onSubmit={handleCheckout}
              className="h-fit space-y-4 rounded-lg border border-slate-200 bg-white p-5 lg:col-span-4 lg:sticky lg:top-20"
            >
              <h2 className="font-display text-lg font-semibold text-slate-900">Your Order</h2>

              <div className="grid grid-cols-3 gap-1 rounded-md bg-slate-100 p-1">
                {(
                  [
                    { id: 'DELIVERY', label: 'Delivery' },
                    { id: 'TAKEAWAY', label: 'Takeaway' },
                    { id: 'DINE_IN', label: 'Table QR' },
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setOrderType(mode.id)}
                    className={`rounded py-1.5 text-xs font-medium ${
                      orderType === mode.id
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>

              {cart.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-400">
                  Your cart is empty. Add items from the menu to order.
                </p>
              ) : (
                <div className="max-h-56 space-y-2 overflow-y-auto divide-y divide-slate-100">
                  {cart.map((line) => (
                    <div key={line.menuItemId} className="flex items-center justify-between pt-2">
                      <div className="min-w-0 pr-2">
                        <p className="truncate text-xs font-semibold text-slate-900">{line.name}</p>
                        <p className="font-mono text-[11px] text-slate-500 tabular-nums">
                          {sym}
                          {line.price} × {line.quantity}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => updateQty(line.menuItemId, -1)}
                          className="rounded border border-slate-200 p-1 text-slate-600 hover:bg-slate-100"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-5 text-center font-mono text-xs font-semibold">
                          {line.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(line.menuItemId, 1)}
                          className="rounded border border-slate-200 p-1 text-slate-600 hover:bg-slate-100"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setCart((prev) => prev.filter((x) => x.menuItemId !== line.menuItemId))
                          }
                          className="rounded p-1 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-2.5 border-t border-slate-100 pt-3">
                {orderType === 'DINE_IN' && (
                  <select
                    value={tableId}
                    onChange={(e) => setTableId(e.target.value)}
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs"
                  >
                    {state.tables.map((t) => (
                      <option key={t.id} value={t.id}>
                        Table {t.tableNumber} ({t.floorSection})
                      </option>
                    ))}
                  </select>
                )}

                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Your Name *"
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  type="tel"
                  required
                  value={customerMobile}
                  onChange={(e) => setCustomerMobile(e.target.value)}
                  placeholder="Mobile Number *"
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-xs"
                />
                {orderType === 'DELIVERY' && (
                  <textarea
                    rows={2}
                    required
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Full Delivery Address *"
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-xs"
                  />
                )}

                <div className="grid grid-cols-3 gap-1.5">
                  {(['UPI', 'CARD', 'CASH'] as PaymentMethod[]).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setPaymentMethod(m)}
                      className={`rounded border py-1.5 text-xs font-medium ${
                        paymentMethod === m
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-slate-300 bg-white text-slate-700'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1 border-t border-slate-100 pt-3 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums">
                    {sym}
                    {subtotal.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Sample GST ({state.settings.taxRatePercent}%)</span>
                  <span className="font-mono tabular-nums">
                    {sym}
                    {taxAmount.toFixed(2)}
                  </span>
                </div>
                {deliveryFee > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>Delivery Fee</span>
                    <span className="font-mono tabular-nums">
                      {sym}
                      {deliveryFee.toFixed(2)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between border-t border-slate-200 pt-2 font-display text-base font-bold text-slate-900">
                  <span>Total</span>
                  <span className="font-mono tabular-nums">
                    {sym}
                    {grandTotal.toFixed(2)}
                  </span>
                </div>
              </div>

              {orderError && <p className="text-xs font-medium text-red-700">{orderError}</p>}

              <button
                type="submit"
                className="w-full rounded-md bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700"
              >
                Place Online Order
              </button>
            </form>
          </div>
        )}

        {activeSection === 'RESERVE' && (
          <div className="mx-auto max-w-2xl rounded-lg border border-slate-200 bg-white p-6 sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <CalendarCheck className="h-6 w-6 text-emerald-700" />
              <div>
                <h2 className="font-display text-xl font-semibold text-slate-900">
                  Book a Dining Table
                </h2>
                <p className="text-xs text-slate-500">
                  Instant confirmation synced with Reception Desk
                </p>
              </div>
            </div>

            {resConfirmed && (
              <div className="mb-5 rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                Reservation confirmed! Our reception team has your table ready.
              </div>
            )}

            <form onSubmit={handleReserve} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Full Name</label>
                  <input
                    type="text"
                    required
                    value={resName}
                    onChange={(e) => setResName(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Mobile Number</label>
                  <input
                    type="tel"
                    required
                    value={resMobile}
                    onChange={(e) => setResMobile(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Date</label>
                  <input
                    type="date"
                    required
                    value={resDate}
                    onChange={(e) => setResDate(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Time</label>
                  <input
                    type="time"
                    required
                    value={resTime}
                    onChange={(e) => setResTime(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Guests</label>
                  <input
                    type="number"
                    min={1}
                    max={12}
                    required
                    value={resGuests}
                    onChange={(e) => setResGuests(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Preferred Table</label>
                <select
                  value={resTableId}
                  onChange={(e) => setResTableId(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {state.tables.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.tableNumber} · {t.floorSection} ({t.capacity} seats)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Special Requests
                </label>
                <input
                  type="text"
                  value={resNotes}
                  onChange={(e) => setResNotes(e.target.value)}
                  placeholder="Optional celebration or seating preference"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-md bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700"
              >
                Confirm Table Reservation
              </button>
            </form>
          </div>
        )}

        {activeSection === 'TRACK' && (
          <div className="space-y-5">
            {placedOrder && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-950">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-emerald-700" />
                  <div>
                    <p className="font-semibold">
                      Order {placedOrder.orderNumber} sent to {state.settings.hotelName} Kitchen!
                    </p>
                    <p className="text-xs text-emerald-800">
                      Open the Staff / Admin view to see it live in Kitchen Display (KDS) &amp;
                      Reception.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setInvoiceOrder(placedOrder)}
                  className="rounded-md bg-emerald-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-800"
                >
                  View Receipt
                </button>
              </div>
            )}

            <h2 className="font-display text-xl font-semibold text-slate-900">
              Live Order Tracking
            </h2>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {recentCustomerOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-5"
                >
                  <div>
                    <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                      <div>
                        <p className="font-mono text-sm font-bold text-slate-900">
                          {ord.orderNumber}
                        </p>
                        <p className="text-xs text-slate-500">
                          {ord.customerName} ·{' '}
                          {ord.orderType === 'DINE_IN' ? `Table ${ord.tableNumber}` : ord.orderType}
                        </p>
                      </div>
                      <span className="font-mono text-xs font-semibold text-emerald-700">
                        {ord.orderType === 'DELIVERY' ? ord.deliveryStatus : ord.orderStatus}
                      </span>
                    </div>

                    <div className="my-3 space-y-1 text-xs text-slate-700">
                      {ord.items.map((it) => (
                        <div key={it.id} className="flex justify-between">
                          <span>
                            {it.quantity}× {it.name}
                          </span>
                          <span className="font-mono tabular-nums">
                            {sym}
                            {it.price * it.quantity}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                      {sym}
                      {ord.grandTotal}
                    </span>
                    <button
                      type="button"
                      onClick={() => setInvoiceOrder(ord)}
                      className="rounded border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Receipt
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />
    </div>
  );
}
