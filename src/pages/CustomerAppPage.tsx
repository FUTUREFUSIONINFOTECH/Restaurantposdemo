import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Home,
  LogIn,
  LogOut,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Utensils,
} from 'lucide-react';
import { CustomerSignInView } from '../components/CustomerSignInView.tsx';
import { InvoiceModal } from '../components/InvoiceModal.tsx';
import { useDemoStore } from '../context/DemoStoreContext.tsx';
import { FOOD_IMAGES } from '../demo/seedData.ts';
import type { DemoOrder, FoodType, OrderType, PaymentMethod } from '../types/index.ts';

type AppTab = 'HOME' | 'MENU' | 'CART' | 'ORDERS' | 'RESERVE';

interface AppCartItem {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
}

export function CustomerAppPage() {
  const { state, currentCustomer, customerLogout, createOrder, addReservation } = useDemoStore();
  const sym = state.settings.currencySymbol;

  const [guestMode, setGuestMode] = useState(false);
  const [showAuthScreen, setShowAuthScreen] = useState(false);

  const [tab, setTab] = useState<AppTab>('HOME');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [foodType, setFoodType] = useState<'ALL' | FoodType>('ALL');
  const [search, setSearch] = useState('');

  const [cart, setCart] = useState<AppCartItem[]>([]);
  const [orderType, setOrderType] = useState<OrderType>('DELIVERY');
  const [tableId, setTableId] = useState(state.tables[0]?.id || 'tbl_1');
  const [customerName, setCustomerName] = useState(currentCustomer?.name || 'Aarav Sharma');
  const [customerMobile, setCustomerMobile] = useState(currentCustomer?.mobile || '9845099887');
  const [deliveryAddress, setDeliveryAddress] = useState(
    currentCustomer?.address || '12th Main, Indiranagar, Bengaluru'
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [lastOrder, setLastOrder] = useState<DemoOrder | null>(null);
  const [invoiceOrder, setInvoiceOrder] = useState<DemoOrder | null>(null);

  // Mobile Reservation
  const [resDate, setResDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [resTime, setResTime] = useState('20:00');
  const [resGuests, setResGuests] = useState('4');
  const [resTableId, setResTableId] = useState(state.tables[0]?.id || 'tbl_1');
  const [resSaved, setResSaved] = useState(false);

  useEffect(() => {
    if (currentCustomer) {
      setCustomerName(currentCustomer.name);
      setCustomerMobile(currentCustomer.mobile);
      setDeliveryAddress(currentCustomer.address || '12th Main, Indiranagar, Bengaluru');
    }
  }, [currentCustomer]);

  const visibleMenu = useMemo(() => {
    return state.menuItems.filter((item) => {
      if (selectedCategory !== 'ALL' && item.categoryId !== selectedCategory) return false;
      if (foodType !== 'ALL' && item.foodType !== foodType) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        if (!item.name.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [state.menuItems, selectedCategory, foodType, search]);

  const addItem = (id: string) => {
    const dish = state.menuItems.find((m) => m.id === id);
    if (!dish || !dish.isAvailable) return;
    setCart((prev) => {
      const existing = prev.find((c) => c.menuItemId === id);
      if (existing) {
        return prev.map((c) => (c.menuItemId === id ? { ...c, quantity: c.quantity + 1 } : c));
      }
      return [...prev, { menuItemId: dish.id, name: dish.name, price: dish.price, quantity: 1 }];
    });
  };

  const updateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.menuItemId === id ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0)
    );
  };

  const cartCount = cart.reduce((s, c) => s + c.quantity, 0);
  const subtotal = cart.reduce((s, c) => s + c.price * c.quantity, 0);
  const taxAmount = Number(((subtotal * state.settings.taxRatePercent) / 100).toFixed(2));
  const deliveryFee = orderType === 'DELIVERY' && cart.length > 0 ? 40 : 0;
  const grandTotal = Math.round(subtotal + taxAmount + deliveryFee);

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    const created = createOrder({
      orderType,
      tableId: orderType === 'DINE_IN' ? tableId : null,
      customerName: customerName.trim() || 'App Guest',
      customerMobile: customerMobile.trim() || '9845099887',
      deliveryAddress: deliveryAddress.trim(),
      deliveryCharge: deliveryFee,
      discount: 0,
      paymentMethod,
      payNow: orderType !== 'DINE_IN',
      items: cart.map((c) => ({ menuItemId: c.menuItemId, quantity: c.quantity, notes: '' })),
    });
    setLastOrder(created);
    setCart([]);
    setTab('ORDERS');
  };

  const handleBookTable = (e: React.FormEvent) => {
    e.preventDefault();
    const tbl = state.tables.find((t) => t.id === resTableId);
    addReservation({
      customerName: customerName.trim() || 'App Guest',
      mobile: customerMobile.trim() || '9845099887',
      date: resDate,
      time: resTime,
      guestCount: Math.max(1, Number(resGuests) || 2),
      tableId: resTableId,
      tableNumber: tbl?.tableNumber || 'T-01',
      status: 'CONFIRMED',
      specialRequest: 'Booked via Customer Mobile App',
    });
    setResSaved(true);
  };

  if ((!currentCustomer && !guestMode) || showAuthScreen) {
    return (
      <CustomerSignInView
        variant="app"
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
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-slate-50 text-slate-900">
      {/* Mobile App Top Bar */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate font-display text-base font-bold text-slate-900">
              {state.settings.hotelName}
            </p>
            <p className="truncate text-[11px] font-medium text-emerald-700">
              {currentCustomer ? `Hi, ${currentCustomer.name}` : 'Guest Mode · Customer App'}
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {currentCustomer ? (
              <button
                type="button"
                onClick={() => {
                  customerLogout();
                  setGuestMode(false);
                  setShowAuthScreen(true);
                }}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-[11px] font-medium text-slate-700"
                aria-label="Sign Out"
              >
                <LogOut className="h-3 w-3" />
                <span>Sign Out</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowAuthScreen(true)}
                className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1.5 text-[11px] font-medium text-slate-800"
              >
                <LogIn className="h-3 w-3 text-emerald-600" />
                <span>Sign In</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setTab('CART')}
              className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span className="font-mono">{cartCount}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Scrollable Mobile Body */}
      <main className="flex-1 space-y-4 p-4 pb-24">
        {tab === 'HOME' && (
          <div className="space-y-4">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <img
                src={FOOD_IMAGES.biriyani}
                alt="Grandeur Biriyani Special"
                referrerPolicy="no-referrer"
                className="h-40 w-full object-cover"
              />
              <div className="p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                  Chef&apos;s Signature
                </p>
                <h1 className="mt-0.5 font-display text-lg font-bold text-slate-900">
                  Order Fresh From Grandeur Kitchen
                </h1>
                <p className="mt-1 text-xs text-slate-600">
                  Choose Delivery, Takeaway Pickup, or Dine-In Table QR ordering.
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setTab('MENU')}
                    className="rounded-md bg-emerald-600 py-2 text-xs font-medium text-white"
                  >
                    Order Food
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('RESERVE')}
                    className="rounded-md border border-slate-300 bg-white py-2 text-xs font-medium text-slate-800"
                  >
                    Book Table
                  </button>
                </div>
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <h2 className="font-display text-sm font-semibold text-slate-900">
                  Popular Dishes
                </h2>
                <button
                  type="button"
                  onClick={() => setTab('MENU')}
                  className="text-xs font-medium text-emerald-700"
                >
                  See All
                </button>
              </div>
              <div className="space-y-2.5">
                {state.menuItems.slice(0, 5).map((item) => {
                  const qty = cart.find((c) => c.menuItemId === item.id)?.quantity || 0;
                  return (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-2.5"
                    >
                      <img
                        src={item.image || FOOD_IMAGES.dosa}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="h-16 w-16 shrink-0 rounded-md object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-display text-sm font-semibold text-slate-900">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {item.foodType === 'NON_VEG' ? 'Non-Veg' : 'Veg'} · {sym}
                          {item.price}
                        </p>
                      </div>
                      {qty === 0 ? (
                        <button
                          type="button"
                          onClick={() => addItem(item.id)}
                          className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white"
                        >
                          + Add
                        </button>
                      ) : (
                        <div className="flex items-center gap-1.5 rounded border border-emerald-600 bg-emerald-50 px-1.5 py-1">
                          <button type="button" onClick={() => updateQty(item.id, -1)}>
                            <Minus className="h-3.5 w-3.5 text-emerald-800" />
                          </button>
                          <span className="font-mono text-xs font-bold">{qty}</span>
                          <button type="button" onClick={() => updateQty(item.id, 1)}>
                            <Plus className="h-3.5 w-3.5 text-emerald-800" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {tab === 'MENU' && (
          <div className="space-y-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search dishes..."
                className="w-full rounded-md border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs"
              />
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {(['ALL', 'VEG', 'NON_VEG', 'EGG'] as const).map((ft) => (
                <button
                  key={ft}
                  type="button"
                  onClick={() => setFoodType(ft)}
                  className={`rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap ${
                    foodType === ft
                      ? 'bg-emerald-600 text-white'
                      : 'border border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  {ft === 'ALL' ? 'All' : ft === 'NON_VEG' ? 'Non-Veg' : ft}
                </button>
              ))}
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setSelectedCategory('ALL')}
                className={`rounded-md px-2.5 py-1 text-[11px] font-medium whitespace-nowrap ${
                  selectedCategory === 'ALL'
                    ? 'bg-slate-900 text-white'
                    : 'bg-white border border-slate-200 text-slate-600'
                }`}
              >
                All
              </button>
              {state.categories.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedCategory(c.id)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium whitespace-nowrap ${
                    selectedCategory === c.id
                      ? 'bg-slate-900 text-white'
                      : 'bg-white border border-slate-200 text-slate-600'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>

            <div className="space-y-2.5">
              {visibleMenu.map((item) => {
                const qty = cart.find((c) => c.menuItemId === item.id)?.quantity || 0;
                return (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-3"
                  >
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-md bg-slate-100">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-slate-400">
                          <Utensils className="h-5 w-5" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-sm font-semibold text-slate-900">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {item.foodType === 'NON_VEG' ? 'Non-Veg' : item.foodType} ·{' '}
                        {item.preparationTime}m
                      </p>
                      <p className="mt-1 font-mono text-xs font-bold text-slate-900 tabular-nums">
                        {sym}
                        {item.price}
                      </p>
                    </div>
                    {!item.isAvailable ? (
                      <span className="text-[11px] font-medium text-red-600">Sold Out</span>
                    ) : qty === 0 ? (
                      <button
                        type="button"
                        onClick={() => addItem(item.id)}
                        className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white"
                      >
                        Add
                      </button>
                    ) : (
                      <div className="flex items-center gap-1.5 rounded border border-emerald-600 bg-emerald-50 px-1.5 py-1">
                        <button type="button" onClick={() => updateQty(item.id, -1)}>
                          <Minus className="h-3.5 w-3.5 text-emerald-800" />
                        </button>
                        <span className="font-mono text-xs font-bold">{qty}</span>
                        <button type="button" onClick={() => updateQty(item.id, 1)}>
                          <Plus className="h-3.5 w-3.5 text-emerald-800" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'CART' && (
          <form onSubmit={handlePlaceOrder} className="space-y-4">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Checkout &amp; Order Mode
            </h2>

            <div className="grid grid-cols-3 gap-1 rounded-md bg-slate-200 p-1">
              {(
                [
                  { id: 'DELIVERY', label: 'Delivery' },
                  { id: 'TAKEAWAY', label: 'Pickup' },
                  { id: 'DINE_IN', label: 'Table QR' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setOrderType(m.id)}
                  className={`rounded py-1.5 text-xs font-medium ${
                    orderType === m.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {cart.length === 0 ? (
              <div className="rounded-lg border border-slate-200 bg-white p-8 text-center">
                <p className="text-xs text-slate-500">Your mobile cart is empty.</p>
                <button
                  type="button"
                  onClick={() => setTab('MENU')}
                  className="mt-3 rounded-md bg-emerald-600 px-4 py-2 text-xs font-medium text-white"
                >
                  Browse Menu
                </button>
              </div>
            ) : (
              <>
                <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-3">
                  {cart.map((line) => (
                    <div key={line.menuItemId} className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-900">
                        {line.quantity}× {line.name}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono tabular-nums">
                          {sym}
                          {line.price * line.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(line.menuItemId, -1)}
                          className="rounded border border-slate-200 px-1.5 py-0.5"
                        >
                          -
                        </button>
                        <button
                          type="button"
                          onClick={() => updateQty(line.menuItemId, 1)}
                          className="rounded border border-slate-200 px-1.5 py-0.5"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-2.5 rounded-lg border border-slate-200 bg-white p-3.5 text-xs">
                  {orderType === 'DINE_IN' && (
                    <select
                      value={tableId}
                      onChange={(e) => setTableId(e.target.value)}
                      className="w-full rounded border border-slate-300 bg-white px-2.5 py-2"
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
                    placeholder="Name"
                    className="w-full rounded border border-slate-300 px-2.5 py-2"
                  />
                  <input
                    type="tel"
                    required
                    value={customerMobile}
                    onChange={(e) => setCustomerMobile(e.target.value)}
                    placeholder="Mobile"
                    className="w-full rounded border border-slate-300 px-2.5 py-2"
                  />
                  {orderType === 'DELIVERY' && (
                    <input
                      type="text"
                      required
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="Delivery Address"
                      className="w-full rounded border border-slate-300 px-2.5 py-2"
                    />
                  )}
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['UPI', 'CARD', 'CASH'] as PaymentMethod[]).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setPaymentMethod(m)}
                        className={`rounded border py-1.5 font-medium ${
                          paymentMethod === m
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-slate-300'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1 rounded-lg border border-slate-200 bg-white p-3.5 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal</span>
                    <span className="font-mono">
                      {sym}
                      {subtotal.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Sample GST ({state.settings.taxRatePercent}%)</span>
                    <span className="font-mono">
                      {sym}
                      {taxAmount.toFixed(2)}
                    </span>
                  </div>
                  {deliveryFee > 0 && (
                    <div className="flex justify-between text-slate-600">
                      <span>Delivery Fee</span>
                      <span className="font-mono">
                        {sym}
                        {deliveryFee.toFixed(2)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-slate-100 pt-2 text-sm font-bold text-slate-900">
                    <span>Payable Total</span>
                    <span className="font-mono">
                      {sym}
                      {grandTotal}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-md bg-emerald-600 py-3 text-sm font-medium text-white"
                >
                  Place Order ({sym}
                  {grandTotal})
                </button>
              </>
            )}
          </form>
        )}

        {tab === 'ORDERS' && (
          <div className="space-y-3">
            {lastOrder && (
              <div className="flex items-start gap-2.5 rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-xs text-emerald-950">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                <div>
                  <p className="font-semibold">Order {lastOrder.orderNumber} Placed!</p>
                  <p>Kitchen Display &amp; Reception updated in real time.</p>
                </div>
              </div>
            )}

            <h2 className="font-display text-base font-semibold text-slate-900">Recent Orders</h2>
            {state.orders.slice(0, 6).map((ord) => (
              <div key={ord.id} className="rounded-lg border border-slate-200 bg-white p-3.5 text-xs">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="font-mono font-bold text-slate-900">{ord.orderNumber}</span>
                  <span className="font-semibold text-emerald-700">
                    {ord.orderType === 'DELIVERY' ? ord.deliveryStatus : ord.orderStatus}
                  </span>
                </div>
                <p className="mt-2 text-slate-600">
                  {ord.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                </p>
                <div className="mt-2.5 flex items-center justify-between">
                  <span className="font-mono font-bold text-slate-900">
                    {sym}
                    {ord.grandTotal}
                  </span>
                  <button
                    type="button"
                    onClick={() => setInvoiceOrder(ord)}
                    className="rounded border border-slate-200 px-2.5 py-1 font-medium text-slate-700"
                  >
                    Receipt
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'RESERVE' && (
          <form onSubmit={handleBookTable} className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Book a Table
            </h2>
            {resSaved && (
              <div className="rounded bg-emerald-50 p-2.5 text-xs font-medium text-emerald-800">
                Table booked &amp; synced with Reception!
              </div>
            )}
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Guest Name"
              className="w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
            <input
              type="tel"
              required
              value={customerMobile}
              onChange={(e) => setCustomerMobile(e.target.value)}
              placeholder="Mobile Number"
              className="w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                required
                value={resDate}
                onChange={(e) => setResDate(e.target.value)}
                className="rounded border border-slate-300 px-2.5 py-2 text-xs"
              />
              <input
                type="time"
                required
                value={resTime}
                onChange={(e) => setResTime(e.target.value)}
                className="rounded border border-slate-300 px-2.5 py-2 text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min={1}
                max={12}
                value={resGuests}
                onChange={(e) => setResGuests(e.target.value)}
                placeholder="Guests"
                className="rounded border border-slate-300 px-2.5 py-2 text-xs"
              />
              <select
                value={resTableId}
                onChange={(e) => setResTableId(e.target.value)}
                className="rounded border border-slate-300 bg-white px-2.5 py-2 text-xs"
              >
                {state.tables.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.tableNumber} ({t.capacity} seats)
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="w-full rounded-md bg-emerald-600 py-2.5 text-xs font-medium text-white"
            >
              Confirm Booking
            </button>
          </form>
        )}
      </main>

      {/* Bottom Native Mobile Tab Bar */}
      <nav
        aria-label="Customer App Tabs"
        className="fixed bottom-0 left-1/2 z-30 flex w-full max-w-md -translate-x-1/2 items-center justify-around border-t border-slate-200 bg-white py-2"
      >
        {(
          [
            { id: 'HOME', label: 'Home', icon: Home },
            { id: 'MENU', label: 'Menu', icon: Utensils },
            { id: 'CART', label: `Cart${cartCount ? ` (${cartCount})` : ''}`, icon: ShoppingBag },
            { id: 'ORDERS', label: 'Orders', icon: ClipboardList },
            { id: 'RESERVE', label: 'Book', icon: CalendarClock },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-medium ${
                active ? 'text-emerald-700' : 'text-slate-500'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />
    </div>
  );
}
