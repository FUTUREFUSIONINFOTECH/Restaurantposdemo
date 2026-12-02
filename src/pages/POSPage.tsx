import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, FileText, Minus, Plus, Search, Trash2, Utensils } from 'lucide-react';
import { InvoiceModal } from '../components/InvoiceModal.tsx';
import { useDemoStore } from '../context/DemoStoreContext.tsx';
import type { DemoOrder, FoodType, OrderType, PaymentMethod } from '../types/index.ts';
import { getImageUrl } from '../utils/imageUtils';
interface CartLine {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  notes: string;
}

export function POSPage() {
  const { state, createOrder } = useDemoStore();
  const [searchParams] = useSearchParams();
  const sym = state.settings.currencySymbol;

  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [foodTypeFilter, setFoodTypeFilter] = useState<'ALL' | FoodType>('ALL');

  const [orderType, setOrderType] = useState<OrderType>('DINE_IN');
  const [tableId, setTableId] = useState<string>(state.tables[0]?.id || 'tbl_1');
  const [customerName, setCustomerName] = useState('');
  const [customerMobile, setCustomerMobile] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryCharge, setDeliveryCharge] = useState('40');
  const [discount, setDiscount] = useState('0');
  const [payNow, setPayNow] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');

  const [cart, setCart] = useState<CartLine[]>([]);
  const [lastCreatedOrder, setLastCreatedOrder] = useState<DemoOrder | null>(null);
  const [invoiceOrder, setInvoiceOrder] = useState<DemoOrder | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    const paramTable = searchParams.get('tableId');
    if (paramTable && state.tables.some((t) => t.id === paramTable)) {
      setOrderType('DINE_IN');
      setTableId(paramTable);
    }
  }, [searchParams, state.tables]);

  const visibleMenu = useMemo(() => {
    return state.menuItems.filter((item) => {
      if (selectedCategory !== 'ALL' && item.categoryId !== selectedCategory) return false;
      if (foodTypeFilter !== 'ALL' && item.foodType !== foodTypeFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        if (!item.name.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [state.menuItems, selectedCategory, foodTypeFilter, search]);

  const addToCart = (menuItemId: string) => {
    const dish = state.menuItems.find((m) => m.id === menuItemId);
    if (!dish || !dish.isAvailable) return;
    setFormError(null);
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

  const updateNotes = (menuItemId: string, notes: string) => {
    setCart((prev) =>
      prev.map((c) => (c.menuItemId === menuItemId ? { ...c, notes } : c))
    );
  };

  const removeLine = (menuItemId: string) => {
    setCart((prev) => prev.filter((c) => c.menuItemId !== menuItemId));
  };

  const subtotal = cart.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const discountAmount = Math.min(Math.max(0, Number(discount) || 0), subtotal);
  const taxable = Math.max(0, subtotal - discountAmount);
  const taxAmount = Number(((taxable * state.settings.taxRatePercent) / 100).toFixed(2));
  const extraDelivery = orderType === 'DELIVERY' ? Math.max(0, Number(deliveryCharge) || 0) : 0;
  const grandTotal = Math.round(taxable + taxAmount + extraDelivery);

  const handleSubmitOrder = () => {
    setFormError(null);
    if (cart.length === 0) {
      setFormError('Add at least one food item to submit the order.');
      return;
    }
    if (orderType === 'DINE_IN' && !tableId) {
      setFormError('Please select a dining table.');
      return;
    }
    if (orderType === 'DELIVERY' && !deliveryAddress.trim()) {
      setFormError('Please enter a delivery address.');
      return;
    }

    const created = createOrder({
      orderType,
      tableId: orderType === 'DINE_IN' ? tableId : null,
      customerName: customerName.trim(),
      customerMobile: customerMobile.trim(),
      deliveryAddress: deliveryAddress.trim(),
      deliveryCharge: extraDelivery,
      discount: discountAmount,
      paymentMethod: payNow ? paymentMethod : null,
      payNow,
      items: cart.map((c) => ({
        menuItemId: c.menuItemId,
        quantity: c.quantity,
        notes: c.notes,
      })),
    });

    setLastCreatedOrder(created);
    setCart([]);
    setDiscount('0');
    setCustomerName('');
    setCustomerMobile('');
    setDeliveryAddress('');
  };

  const generatedKotsForLast = lastCreatedOrder
    ? state.kots.filter((k) => k.orderId === lastCreatedOrder.id)
    : [];

  return (
    <div className="space-y-4">
      {/* Order Submission Confirmation Banner */}
      {lastCreatedOrder && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-sm text-emerald-900">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
            <div>
              <p className="font-semibold">
                Order {lastCreatedOrder.orderNumber} submitted &amp; routed to Kitchen Display
              </p>
              <p className="mt-0.5 text-xs text-emerald-800">
                Generated {generatedKotsForLast.length} KOT ticket(s):{' '}
                {generatedKotsForLast
                  .map((k) => `${k.kotNumber} (${k.departmentName})`)
                  .join(' · ')}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setInvoiceOrder(lastCreatedOrder)}
              className="inline-flex items-center gap-1.5 rounded-md bg-emerald-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-800"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>View / Print Bill</span>
            </button>
            <button
              type="button"
              onClick={() => setLastCreatedOrder(null)}
              className="rounded-md border border-emerald-300 px-3 py-1.5 text-xs font-medium text-emerald-800 hover:bg-emerald-100"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* 3-Pane POS Layout */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: Categories */}
        <div className="rounded-lg border border-slate-200 bg-white p-3 lg:col-span-2 lg:max-h-[calc(100vh-180px)] lg:overflow-y-auto">
          <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Categories
          </p>
          <div className="flex gap-1.5 overflow-x-auto lg:flex-col lg:overflow-x-visible">
            <button
              type="button"
              onClick={() => setSelectedCategory('ALL')}
              className={`rounded-md px-3 py-2 text-left text-xs font-medium transition-colors whitespace-nowrap ${
                selectedCategory === 'ALL'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              All Items ({state.menuItems.length})
            </button>
            {state.categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`rounded-md px-3 py-2 text-left text-xs font-medium transition-colors whitespace-nowrap ${
                  selectedCategory === cat.id
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Center: Food Menu */}
        <div className="space-y-4 lg:col-span-6">
          <div className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-white p-3">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search dishes..."
                className="w-full rounded-md border border-slate-300 py-1.5 pl-9 pr-3 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-1 rounded-md bg-slate-100 p-1">
              {(['ALL', 'VEG', 'NON_VEG', 'EGG'] as const).map((ft) => (
                <button
                  key={ft}
                  type="button"
                  onClick={() => setFoodTypeFilter(ft)}
                  className={`rounded px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                    foodTypeFilter === ft
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {ft === 'ALL' ? 'All' : ft === 'NON_VEG' ? 'Non-Veg' : ft === 'VEG' ? 'Veg' : 'Egg'}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {visibleMenu.map((item) => {
              const inCart = cart.find((c) => c.menuItemId === item.id);
              const dept = state.departments.find((d) => d.id === item.departmentId);

              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={!item.isAvailable}
                  onClick={() => addToCart(item.id)}
                  className={`flex flex-col overflow-hidden rounded-lg border text-left transition-all ${
                    item.isAvailable
                      ? 'border-slate-200 bg-white hover:border-emerald-500'
                      : 'border-slate-200 bg-slate-100 opacity-60 cursor-not-allowed'
                  }`}
                >
                  <div className="relative h-28 w-full bg-slate-100">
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
                        <Utensils className="h-6 w-6" />
                      </div>
                    )}
                    {inCart && (
                      <span className="absolute right-2 top-2 rounded bg-emerald-600 px-2 py-0.5 font-mono text-xs font-bold text-white">
                        {inCart.quantity} in cart
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-3">
                    <div>
                      <p className="font-display text-sm font-semibold text-slate-900">
                        {item.name}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {item.foodType === 'NON_VEG'
                          ? 'Non-Veg'
                          : item.foodType === 'VEG'
                          ? 'Veg'
                          : 'Egg'}{' '}
                        · {dept?.name}
                      </p>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                        {sym}
                        {item.price}
                      </span>
                      <span className="text-xs font-medium text-emerald-700">
                        {item.isAvailable ? '+ Add' : 'Unavailable'}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Cart & Billing */}
        <div className="flex flex-col rounded-lg border border-slate-200 bg-white p-4 lg:col-span-4 h-fit">
          <h3 className="font-display text-base font-semibold text-slate-900">
            Order Cart &amp; Billing
          </h3>

          {/* Order Type Selector */}
          <div className="mt-3 grid grid-cols-3 gap-1 rounded-md bg-slate-100 p-1">
            {(
              [
                { id: 'DINE_IN', label: 'Dine-In' },
                { id: 'TAKEAWAY', label: 'Takeaway' },
                { id: 'DELIVERY', label: 'Delivery' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setOrderType(t.id)}
                className={`rounded py-1.5 text-xs font-medium transition-colors ${
                  orderType === t.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Table / Customer Details */}
          <div className="mt-3 space-y-2.5 border-b border-slate-100 pb-3">
            {orderType === 'DINE_IN' && (
              <div>
                <label className="block text-xs font-medium text-slate-600">Select Table</label>
                <select
                  value={tableId}
                  onChange={(e) => setTableId(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm focus:border-emerald-600 focus:outline-none"
                >
                  {state.tables.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.tableNumber} ({t.floorSection} · {t.status})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Customer Name"
                className="rounded-md border border-slate-300 px-2.5 py-1.5 text-xs focus:border-emerald-600 focus:outline-none"
              />
              <input
                type="tel"
                value={customerMobile}
                onChange={(e) => setCustomerMobile(e.target.value)}
                placeholder="Mobile Number"
                className="rounded-md border border-slate-300 px-2.5 py-1.5 text-xs focus:border-emerald-600 focus:outline-none"
              />
            </div>

            {orderType === 'DELIVERY' && (
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Delivery Address *"
                  className="col-span-2 rounded-md border border-slate-300 px-2.5 py-1.5 text-xs focus:border-emerald-600 focus:outline-none"
                />
                <input
                  type="number"
                  min={0}
                  value={deliveryCharge}
                  onChange={(e) => setDeliveryCharge(e.target.value)}
                  placeholder="Fee ₹"
                  className="rounded-md border border-slate-300 px-2.5 py-1.5 font-mono text-xs focus:border-emerald-600 focus:outline-none"
                />
              </div>
            )}
          </div>

          {/* Cart Items */}
          <div className="my-3 max-h-64 space-y-2.5 overflow-y-auto pr-1">
            {cart.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-400">
                Tap dishes from the menu to build an order.
              </p>
            ) : (
              cart.map((line) => (
                <div
                  key={line.menuItemId}
                  className="rounded-md border border-slate-200 p-2.5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-900">{line.name}</p>
                      <p className="font-mono text-[11px] text-slate-500 tabular-nums">
                        {sym}
                        {line.price} × {line.quantity} = {sym}
                        {line.price * line.quantity}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateQty(line.menuItemId, -1)}
                        className="rounded border border-slate-200 p-1 text-slate-600 hover:bg-slate-100"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-6 text-center font-mono text-xs font-semibold tabular-nums">
                        {line.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQty(line.menuItemId, 1)}
                        className="rounded border border-slate-200 p-1 text-slate-600 hover:bg-slate-100"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeLine(line.menuItemId)}
                        className="ml-1 rounded p-1 text-red-600 hover:bg-red-50"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={line.notes}
                    onChange={(e) => updateNotes(line.menuItemId, e.target.value)}
                    placeholder="Kitchen note (e.g. less spicy, no ice)"
                    className="w-full rounded border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-slate-700 focus:border-emerald-600 focus:bg-white focus:outline-none"
                  />
                </div>
              ))
            )}
          </div>

          {/* Discount & Totals */}
          <div className="space-y-2 border-t border-slate-200 pt-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Subtotal</span>
              <span className="font-mono font-medium tabular-nums">
                {sym}
                {subtotal.toFixed(2)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <label htmlFor="posDiscount" className="text-slate-600">
                Discount ({sym})
              </label>
              <input
                id="posDiscount"
                type="number"
                min={0}
                max={subtotal}
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                className="w-24 rounded border border-slate-300 px-2 py-1 text-right font-mono text-xs tabular-nums focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between text-slate-600">
              <span>Sample Tax Config (GST {state.settings.taxRatePercent}%)</span>
              <span className="font-mono tabular-nums">
                {sym}
                {taxAmount.toFixed(2)}
              </span>
            </div>

            {orderType === 'DELIVERY' && (
              <div className="flex items-center justify-between text-slate-600">
                <span>Delivery Charge</span>
                <span className="font-mono tabular-nums">
                  {sym}
                  {extraDelivery.toFixed(2)}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between border-t border-slate-200 pt-2 font-display text-base font-bold text-slate-900">
              <span>Grand Total</span>
              <span className="font-mono tabular-nums">
                {sym}
                {grandTotal.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Payment Settlement Option */}
          <div className="mt-3 space-y-2 rounded-md border border-slate-200 bg-slate-50 p-3">
            <label className="flex items-center gap-2 text-xs font-medium text-slate-800">
              <input
                type="checkbox"
                checked={payNow}
                onChange={(e) => setPayNow(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-slate-300 text-emerald-600"
              />
              <span>Collect Payment Now</span>
            </label>
            {payNow && (
              <div className="grid grid-cols-3 gap-1.5 pt-1">
                {(['CASH', 'UPI', 'CARD'] as PaymentMethod[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPaymentMethod(m)}
                    className={`rounded border py-1 text-xs font-medium ${
                      paymentMethod === m
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-300 bg-white text-slate-700'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            )}
          </div>

          {formError && (
            <p className="mt-2 text-xs font-medium text-red-700">{formError}</p>
          )}

          <button
            type="button"
            onClick={handleSubmitOrder}
            className="mt-4 w-full rounded-md bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
          >
            Submit Order &amp; Generate KOT
          </button>
        </div>
      </div>

      <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />
    </div>
  );
}
