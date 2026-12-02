import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  createInitialDemoState,
  INITIAL_BRANCHES,
  INITIAL_CUSTOMERS,
  SUPER_ADMIN_DEMO_USER,
} from '../demo/seedData.ts';
import type {
  DeliveryStatus,
  DemoBranch,
  DemoCustomer,
  DemoDatabaseState,
  DemoExpense,
  DemoKOT,
  DemoMenuItem,
  DemoOrder,
  DemoOrderItem,
  DemoReservation,
  DemoRole,
  DemoSettings,
  DemoStaff,
  DemoTable,
  OrderType,
  PaymentMethod,
  PickupStatus,
  ReservationStatus,
  TableStatus,
} from '../types/index.ts';

const STORAGE_KEY = 'grandeur_hms_demo_v1';
const SESSION_KEY = 'grandeur_hms_demo_user_id';
const CUSTOMER_SESSION_KEY = 'grandeur_hms_demo_customer_id';

function loadStateFromStorage(): DemoDatabaseState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = createInitialDemoState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as DemoDatabaseState;
    let needsSave = false;
    if (!Array.isArray(parsed.branches) || parsed.branches.length === 0) {
      parsed.branches = INITIAL_BRANCHES;
      needsSave = true;
    }
    if (!Array.isArray(parsed.customers) || parsed.customers.length === 0) {
      parsed.customers = INITIAL_CUSTOMERS;
      needsSave = true;
    }
    if (!parsed.staff.some((s) => s.role === 'SUPER_ADMIN')) {
      parsed.staff = [SUPER_ADMIN_DEMO_USER, ...parsed.staff];
      needsSave = true;
    }
    if (needsSave) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
    }
    return parsed;
  } catch {
    const seeded = createInitialDemoState();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  }
}

function playReadyChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.11);
      gain.gain.setValueAtTime(0.08, now + idx * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.11 + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.11);
      osc.stop(now + idx * 0.11 + 0.32);
    });
  } catch {
    // Audio playback blocked by browser policy; safe to ignore
  }
}

export interface CreateOrderInput {
  orderType: OrderType;
  tableId: string | null;
  customerName: string;
  customerMobile: string;
  deliveryAddress?: string;
  deliveryCharge?: number;
  discount?: number;
  paymentMethod: PaymentMethod | null;
  payNow: boolean;
  items: {
    menuItemId: string;
    quantity: number;
    notes: string;
  }[];
}

interface DemoStoreContextValue {
  state: DemoDatabaseState;
  currentUser: DemoStaff | null;
  currentCustomer: DemoCustomer | null;
  login: (email: string, password: string) => { ok: boolean; error?: string };
  switchRole: (role: DemoRole) => void;
  logout: () => void;
  customerLogin: (identifier: string, password: string) => { ok: boolean; error?: string };
  customerRegister: (input: {
    name: string;
    email: string;
    mobile: string;
    password: string;
    address: string;
  }) => { ok: boolean; error?: string };
  customerLogout: () => void;
  resetDemoData: () => void;
  // Menu
  addMenuItem: (item: Omit<DemoMenuItem, 'id'>) => void;
  updateMenuItem: (id: string, patch: Partial<DemoMenuItem>) => void;
  deleteMenuItem: (id: string) => void;
  // Tables
  updateTableStatus: (tableId: string, status: TableStatus) => void;
  // Orders & POS
  createOrder: (input: CreateOrderInput) => DemoOrder;
  assignWaiter: (orderId: string, waiterName: string) => void;
  markOrderServed: (orderId: string) => void;
  collectPayment: (orderId: string, method: PaymentMethod) => void;
  cancelOrder: (orderId: string) => void;
  updatePickupStatus: (orderId: string, status: PickupStatus) => void;
  updateDeliveryStatus: (orderId: string, status: DeliveryStatus, staffName?: string) => void;
  // KOT & KDS
  acceptKot: (kotId: string) => void;
  startPreparingKot: (kotId: string) => void;
  toggleKotItemReady: (kotId: string, itemId: string) => void;
  markKotReady: (kotId: string) => void;
  completeKot: (kotId: string) => void;
  acknowledgeAlert: (alertId: string) => void;
  // Reservations
  addReservation: (res: Omit<DemoReservation, 'id' | 'reservationNumber' | 'createdAt'>) => void;
  updateReservation: (id: string, patch: Partial<DemoReservation>) => void;
  updateReservationStatus: (id: string, status: ReservationStatus) => void;
  // Staff
  addStaff: (staff: Omit<DemoStaff, 'id' | 'createdAt'>) => void;
  updateStaff: (id: string, patch: Partial<DemoStaff>) => void;
  toggleStaffActive: (id: string) => void;
  // Expenses & Settings
  addExpense: (exp: Omit<DemoExpense, 'id' | 'expenseNumber'>) => void;
  updateSettings: (patch: Partial<DemoSettings>) => void;
  // Super Admin Multi-Branch
  addBranch: (branch: Omit<DemoBranch, 'id' | 'isPrimary'>) => void;
  toggleBranchStatus: (branchId: string) => void;
  updateBranchPlan: (branchId: string, plan: DemoBranch['plan']) => void;
}

const DemoStoreContext = createContext<DemoStoreContextValue | null>(null);

export function DemoStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DemoDatabaseState>(() => loadStateFromStorage());
  const [currentUserId, setCurrentUserId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(SESSION_KEY);
    } catch {
      return null;
    }
  });
  const [currentCustomerId, setCurrentCustomerId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(CUSTOMER_SESSION_KEY);
    } catch {
      return null;
    }
  });

  const updateState = useCallback((updater: (prev: DemoDatabaseState) => DemoDatabaseState) => {
    setState((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          setState(JSON.parse(e.newValue) as DemoDatabaseState);
        } catch {
          // ignore malformed storage sync
        }
      }
      if (e.key === SESSION_KEY) {
        setCurrentUserId(e.newValue);
      }
      if (e.key === CUSTOMER_SESSION_KEY) {
        setCurrentCustomerId(e.newValue);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const currentUser = state.staff.find((s) => s.id === currentUserId && s.isActive) || null;
  const currentCustomer =
    (state.customers || []).find((c) => c.id === currentCustomerId) || null;

  const login = useCallback(
    (email: string, password: string) => {
      const normalized = email.trim().toLowerCase();
      const found = state.staff.find((s) => s.email.toLowerCase() === normalized);
      if (!found || found.password !== password) {
        return { ok: false, error: 'Invalid demo email or password.' };
      }
      if (!found.isActive) {
        return { ok: false, error: 'This demo staff account is disabled.' };
      }
      setCurrentUserId(found.id);
      localStorage.setItem(SESSION_KEY, found.id);
      return { ok: true };
    },
    [state.staff]
  );

  const switchRole = useCallback(
    (role: DemoRole) => {
      const target = state.staff.find((s) => s.role === role && s.isActive);
      if (target) {
        setCurrentUserId(target.id);
        localStorage.setItem(SESSION_KEY, target.id);
      }
    },
    [state.staff]
  );

  const logout = useCallback(() => {
    setCurrentUserId(null);
    localStorage.removeItem(SESSION_KEY);
  }, []);

  const customerLogin = useCallback(
    (identifier: string, password: string) => {
      const norm = identifier.trim().toLowerCase();
      const digits = identifier.replace(/\D/g, '');
      const found = (state.customers || []).find(
        (c) =>
          c.email.toLowerCase() === norm ||
          (digits.length >= 6 && c.mobile.replace(/\D/g, '').endsWith(digits))
      );
      if (!found || found.password !== password) {
        return { ok: false, error: 'Invalid customer email/mobile or password.' };
      }
      setCurrentCustomerId(found.id);
      localStorage.setItem(CUSTOMER_SESSION_KEY, found.id);
      return { ok: true };
    },
    [state.customers]
  );

  const customerRegister = useCallback(
    (input: {
      name: string;
      email: string;
      mobile: string;
      password: string;
      address: string;
    }) => {
      const normEmail = input.email.trim().toLowerCase();
      if (!input.name.trim() || !normEmail || !input.mobile.trim() || !input.password) {
        return { ok: false, error: 'Please complete all required fields.' };
      }
      if ((state.customers || []).some((c) => c.email.toLowerCase() === normEmail)) {
        return { ok: false, error: 'An account with this email already exists.' };
      }
      const created: DemoCustomer = {
        id: `cust_${Date.now()}`,
        name: input.name.trim(),
        email: normEmail,
        mobile: input.mobile.trim(),
        password: input.password,
        address: input.address.trim(),
        createdAt: new Date().toISOString(),
      };
      updateState((prev) => ({
        ...prev,
        customers: [created, ...(prev.customers || [])],
      }));
      setCurrentCustomerId(created.id);
      localStorage.setItem(CUSTOMER_SESSION_KEY, created.id);
      return { ok: true };
    },
    [state.customers, updateState]
  );

  const customerLogout = useCallback(() => {
    setCurrentCustomerId(null);
    localStorage.removeItem(CUSTOMER_SESSION_KEY);
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = createInitialDemoState();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    setState(fresh);
    const admin = fresh.staff.find((s) => s.role === 'ADMIN');
    if (admin) {
      setCurrentUserId(admin.id);
      localStorage.setItem(SESSION_KEY, admin.id);
    }
    setCurrentCustomerId(null);
    localStorage.removeItem(CUSTOMER_SESSION_KEY);
  }, []);

  // Menu Actions
  const addMenuItem = useCallback(
    (item: Omit<DemoMenuItem, 'id'>) => {
      updateState((prev) => ({
        ...prev,
        menuItems: [{ ...item, id: `item_${Date.now()}` }, ...prev.menuItems],
      }));
    },
    [updateState]
  );

  const updateMenuItem = useCallback(
    (id: string, patch: Partial<DemoMenuItem>) => {
      updateState((prev) => ({
        ...prev,
        menuItems: prev.menuItems.map((m) => (m.id === id ? { ...m, ...patch } : m)),
      }));
    },
    [updateState]
  );

  const deleteMenuItem = useCallback(
    (id: string) => {
      updateState((prev) => ({
        ...prev,
        menuItems: prev.menuItems.filter((m) => m.id !== id),
      }));
    },
    [updateState]
  );

  // Table Actions
  const updateTableStatus = useCallback(
    (tableId: string, status: TableStatus) => {
      updateState((prev) => ({
        ...prev,
        tables: prev.tables.map((t) =>
          t.id === tableId
            ? { ...t, status, currentOrderId: status === 'AVAILABLE' ? null : t.currentOrderId }
            : t
        ),
      }));
    },
    [updateState]
  );

  // Order & KOT Creation
  const createOrder = useCallback(
    (input: CreateOrderInput): DemoOrder => {
      const orderSeq = state.counters.orderSeq;
      const invoiceSeq = state.counters.invoiceSeq;
      let kotSeq = state.counters.kotSeq;

      const orderId = `ord_${orderSeq}`;
      const orderNumber = `ORD-${orderSeq}`;
      const invoiceNumber = `INV-${invoiceSeq}`;
      const now = new Date().toISOString();

      const table = input.tableId ? state.tables.find((t) => t.id === input.tableId) || null : null;

      const orderItems: DemoOrderItem[] = input.items
        .map((line, idx) => {
          const menu = state.menuItems.find((m) => m.id === line.menuItemId);
          if (!menu) return null;
          return {
            id: `oi_${Date.now()}_${idx}`,
            menuItemId: menu.id,
            name: menu.name,
            foodType: menu.foodType,
            price: menu.price,
            quantity: line.quantity,
            departmentId: menu.departmentId,
            notes: line.notes.trim(),
            isReady: false,
          };
        })
        .filter((x): x is DemoOrderItem => x !== null);

      const subtotal = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
      const discount = Math.min(Math.max(0, input.discount || 0), subtotal);
      const taxable = Math.max(0, subtotal - discount);
      const taxRatePercent = state.settings.taxRatePercent;
      const taxAmount = Number(((taxable * taxRatePercent) / 100).toFixed(2));
      const deliveryCharge = input.orderType === 'DELIVERY' ? input.deliveryCharge || 40 : 0;
      const grandTotal = Math.round(taxable + taxAmount + deliveryCharge);

      const newOrder: DemoOrder = {
        id: orderId,
        orderNumber,
        invoiceNumber,
        orderType: input.orderType,
        tableId: table ? table.id : null,
        tableNumber: table ? table.tableNumber : null,
        customerName:
          input.customerName.trim() ||
          (input.orderType === 'DINE_IN' ? 'Walk-in Guest' : 'Takeaway Customer'),
        customerMobile: input.customerMobile.trim() || '9845000000',
        deliveryAddress: input.deliveryAddress?.trim() || '',
        deliveryCharge,
        assignedWaiterName:
          input.orderType === 'DINE_IN'
            ? currentUser?.role === 'WAITER'
              ? currentUser.name
              : 'Karthik Menon'
            : '',
        assignedDeliveryStaff: input.orderType === 'DELIVERY' ? 'Arjun Kumar' : '',
        deliveryStatus: 'ORDER_RECEIVED',
        pickupStatus: 'PREPARING',
        items: orderItems,
        subtotal,
        discount,
        taxRatePercent,
        taxAmount,
        grandTotal,
        orderStatus: 'NEW',
        paymentStatus: input.payNow ? 'PAID' : 'PENDING',
        paymentMethod: input.payNow ? input.paymentMethod || 'CASH' : null,
        createdBy: currentUser?.name || 'Staff',
        createdAt: now,
        updatedAt: now,
      };

      // Group items by Kitchen Department -> separate KOT per department!
      const deptGroups = new Map<string, DemoOrderItem[]>();
      for (const item of orderItems) {
        const list = deptGroups.get(item.departmentId) || [];
        list.push(item);
        deptGroups.set(item.departmentId, list);
      }

      const generatedKots: DemoKOT[] = [];
      for (const [deptId, items] of deptGroups.entries()) {
        const dept = state.departments.find((d) => d.id === deptId);
        const currentKotNum = kotSeq++;
        generatedKots.push({
          id: `kot_${currentKotNum}_${Date.now()}`,
          kotNumber: `KOT-${currentKotNum}`,
          orderId,
          orderNumber,
          orderType: input.orderType,
          tableNumber: table ? table.tableNumber : null,
          departmentId: deptId,
          departmentName: dept ? dept.name : 'Main Kitchen',
          items: items.map((it) => ({
            id: `ki_${it.id}`,
            menuItemId: it.menuItemId,
            name: it.name,
            quantity: it.quantity,
            notes: it.notes,
            isReady: false,
          })),
          status: 'NEW',
          createdAt: now,
          acceptedAt: null,
          readyAt: null,
        });
      }

      updateState((prev) => ({
        ...prev,
        orders: [newOrder, ...prev.orders],
        kots: [...generatedKots, ...prev.kots],
        tables: table
          ? prev.tables.map((t) =>
              t.id === table.id ? { ...t, status: 'OCCUPIED', currentOrderId: orderId } : t
            )
          : prev.tables,
        counters: {
          ...prev.counters,
          orderSeq: orderSeq + 1,
          invoiceSeq: invoiceSeq + 1,
          kotSeq,
        },
      }));

      return newOrder;
    },
    [state.counters, state.tables, state.menuItems, state.settings.taxRatePercent, state.departments, currentUser, updateState]
  );

  // Sync Order status from its KOTs
  const reconcileOrderWithKots = (
    orders: DemoOrder[],
    kots: DemoKOT[],
    orderId: string,
    justReadyKot?: DemoKOT,
    soundEnabled?: boolean
  ) => {
    const orderKots = kots.filter((k) => k.orderId === orderId);
    const allReadyOrCompleted =
      orderKots.length > 0 &&
      orderKots.every((k) => k.status === 'READY' || k.status === 'COMPLETED');
    const anyPreparing = orderKots.some(
      (k) => k.status === 'ACCEPTED' || k.status === 'PREPARING' || k.status === 'READY'
    );

    let newAlert: DemoDatabaseState['alerts'][number] | null = null;

    const updatedOrders = orders.map((ord) => {
      if (ord.id !== orderId) return ord;
      let nextStatus = ord.orderStatus;
      if (ord.orderStatus !== 'COMPLETED' && ord.orderStatus !== 'CANCELLED' && ord.orderStatus !== 'SERVED') {
        if (allReadyOrCompleted) {
          nextStatus = 'READY';
        } else if (anyPreparing) {
          nextStatus = 'PREPARING';
        }
      }
      return {
        ...ord,
        orderStatus: nextStatus,
        pickupStatus: allReadyOrCompleted && ord.pickupStatus === 'PREPARING' ? 'READY' : ord.pickupStatus,
        deliveryStatus:
          allReadyOrCompleted && (ord.deliveryStatus === 'ORDER_RECEIVED' || ord.deliveryStatus === 'PREPARING')
            ? 'READY'
            : ord.deliveryStatus,
        updatedAt: new Date().toISOString(),
      };
    });

    if (justReadyKot) {
      const targetOrder = updatedOrders.find((o) => o.id === orderId);
      if (targetOrder) {
        newAlert = {
          id: `alert_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          orderId,
          orderNumber: targetOrder.orderNumber,
          tableNumber: targetOrder.tableNumber,
          orderType: targetOrder.orderType,
          departmentName: justReadyKot.departmentName,
          itemsSummary: justReadyKot.items.map((i) => `${i.quantity}x ${i.name}`).join(', '),
          createdAt: new Date().toISOString(),
          acknowledged: false,
        };
        if (soundEnabled) {
          playReadyChime();
        }
      }
    }

    return { updatedOrders, newAlert };
  };

  const acceptKot = useCallback(
    (kotId: string) => {
      updateState((prev) => {
        const now = new Date().toISOString();
        const kots = prev.kots.map((k) =>
          k.id === kotId ? { ...k, status: 'ACCEPTED' as const, acceptedAt: now } : k
        );
        const target = kots.find((k) => k.id === kotId);
        if (!target) return prev;
        const { updatedOrders } = reconcileOrderWithKots(prev.orders, kots, target.orderId);
        return { ...prev, kots, orders: updatedOrders };
      });
    },
    [updateState]
  );

  const startPreparingKot = useCallback(
    (kotId: string) => {
      updateState((prev) => {
        const now = new Date().toISOString();
        const kots = prev.kots.map((k) =>
          k.id === kotId
            ? { ...k, status: 'PREPARING' as const, acceptedAt: k.acceptedAt || now }
            : k
        );
        const target = kots.find((k) => k.id === kotId);
        if (!target) return prev;
        const { updatedOrders } = reconcileOrderWithKots(prev.orders, kots, target.orderId);
        return { ...prev, kots, orders: updatedOrders };
      });
    },
    [updateState]
  );

  const toggleKotItemReady = useCallback(
    (kotId: string, itemId: string) => {
      updateState((prev) => {
        const now = new Date().toISOString();
        let becameReadyKot: DemoKOT | undefined;
        const kots = prev.kots.map((k) => {
          if (k.id !== kotId) return k;
          const items = k.items.map((it) =>
            it.id === itemId ? { ...it, isReady: !it.isReady } : it
          );
          const allReady = items.every((it) => it.isReady);
          const nextStatus = allReady ? ('READY' as const) : ('PREPARING' as const);
          const nextKot = {
            ...k,
            items,
            status: nextStatus,
            acceptedAt: k.acceptedAt || now,
            readyAt: allReady ? now : null,
          };
          if (allReady && k.status !== 'READY') {
            becameReadyKot = nextKot;
          }
          return nextKot;
        });

        const target = kots.find((k) => k.id === kotId);
        if (!target) return prev;

        const { updatedOrders, newAlert } = reconcileOrderWithKots(
          prev.orders,
          kots,
          target.orderId,
          becameReadyKot,
          prev.settings.soundEnabled
        );

        return {
          ...prev,
          kots,
          orders: updatedOrders,
          alerts: newAlert ? [newAlert, ...prev.alerts].slice(0, 30) : prev.alerts,
        };
      });
    },
    [updateState]
  );

  const markKotReady = useCallback(
    (kotId: string) => {
      updateState((prev) => {
        const now = new Date().toISOString();
        let readyKot: DemoKOT | undefined;
        const kots = prev.kots.map((k) => {
          if (k.id !== kotId) return k;
          const nextKot: DemoKOT = {
            ...k,
            items: k.items.map((it) => ({ ...it, isReady: true })),
            status: 'READY',
            acceptedAt: k.acceptedAt || now,
            readyAt: now,
          };
          readyKot = nextKot;
          return nextKot;
        });
        if (!readyKot) return prev;

        const { updatedOrders, newAlert } = reconcileOrderWithKots(
          prev.orders,
          kots,
          readyKot.orderId,
          readyKot,
          prev.settings.soundEnabled
        );
        return {
          ...prev,
          kots,
          orders: updatedOrders,
          alerts: newAlert ? [newAlert, ...prev.alerts].slice(0, 30) : prev.alerts,
        };
      });
    },
    [updateState]
  );

  const completeKot = useCallback(
    (kotId: string) => {
      updateState((prev) => ({
        ...prev,
        kots: prev.kots.map((k) =>
          k.id === kotId
            ? {
                ...k,
                items: k.items.map((it) => ({ ...it, isReady: true })),
                status: 'COMPLETED',
                readyAt: k.readyAt || new Date().toISOString(),
              }
            : k
        ),
      }));
    },
    [updateState]
  );

  const acknowledgeAlert = useCallback(
    (alertId: string) => {
      updateState((prev) => ({
        ...prev,
        alerts: prev.alerts.map((a) => (a.id === alertId ? { ...a, acknowledged: true } : a)),
      }));
    },
    [updateState]
  );

  // Reception & Billing Actions
  const assignWaiter = useCallback(
    (orderId: string, waiterName: string) => {
      updateState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId ? { ...o, assignedWaiterName: waiterName, updatedAt: new Date().toISOString() } : o
        ),
      }));
    },
    [updateState]
  );

  const markOrderServed = useCallback(
    (orderId: string) => {
      updateState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                orderStatus: o.paymentStatus === 'PAID' ? 'COMPLETED' : 'SERVED',
                updatedAt: new Date().toISOString(),
              }
            : o
        ),
        kots: prev.kots.map((k) =>
          k.orderId === orderId ? { ...k, status: 'COMPLETED' } : k
        ),
      }));
    },
    [updateState]
  );

  const collectPayment = useCallback(
    (orderId: string, method: PaymentMethod) => {
      updateState((prev) => {
        const target = prev.orders.find((o) => o.id === orderId);
        if (!target) return prev;

        const nextOrders = prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                paymentStatus: 'PAID' as const,
                paymentMethod: method,
                orderStatus: 'COMPLETED' as const,
                updatedAt: new Date().toISOString(),
              }
            : o
        );

        const nextTables = target.tableId
          ? prev.tables.map((t) =>
              t.id === target.tableId
                ? { ...t, status: 'CLEANING' as const, currentOrderId: null }
                : t
            )
          : prev.tables;

        return {
          ...prev,
          orders: nextOrders,
          tables: nextTables,
          kots: prev.kots.map((k) =>
            k.orderId === orderId ? { ...k, status: 'COMPLETED' } : k
          ),
        };
      });
    },
    [updateState]
  );

  const cancelOrder = useCallback(
    (orderId: string) => {
      updateState((prev) => {
        const target = prev.orders.find((o) => o.id === orderId);
        return {
          ...prev,
          orders: prev.orders.map((o) =>
            o.id === orderId
              ? { ...o, orderStatus: 'CANCELLED', updatedAt: new Date().toISOString() }
              : o
          ),
          tables: target?.tableId
            ? prev.tables.map((t) =>
                t.id === target.tableId ? { ...t, status: 'AVAILABLE', currentOrderId: null } : t
              )
            : prev.tables,
        };
      });
    },
    [updateState]
  );

  const updatePickupStatus = useCallback(
    (orderId: string, status: PickupStatus) => {
      updateState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                pickupStatus: status,
                orderStatus:
                  status === 'PICKED_UP' && o.paymentStatus === 'PAID'
                    ? 'COMPLETED'
                    : status === 'READY'
                    ? 'READY'
                    : o.orderStatus,
                updatedAt: new Date().toISOString(),
              }
            : o
        ),
      }));
    },
    [updateState]
  );

  const updateDeliveryStatus = useCallback(
    (orderId: string, status: DeliveryStatus, staffName?: string) => {
      updateState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                deliveryStatus: status,
                assignedDeliveryStaff: staffName !== undefined ? staffName : o.assignedDeliveryStaff,
                orderStatus:
                  status === 'DELIVERED'
                    ? 'COMPLETED'
                    : status === 'CANCELLED'
                    ? 'CANCELLED'
                    : status === 'READY'
                    ? 'READY'
                    : o.orderStatus,
                updatedAt: new Date().toISOString(),
              }
            : o
        ),
      }));
    },
    [updateState]
  );

  // Reservations
  const addReservation = useCallback(
    (res: Omit<DemoReservation, 'id' | 'reservationNumber' | 'createdAt'>) => {
      updateState((prev) => {
        const seq = prev.counters.reservationSeq;
        const created: DemoReservation = {
          ...res,
          id: `res_${Date.now()}`,
          reservationNumber: `RES-${seq}`,
          createdAt: new Date().toISOString(),
        };
        return {
          ...prev,
          reservations: [created, ...prev.reservations],
          tables:
            res.status === 'CONFIRMED'
              ? prev.tables.map((t) =>
                  t.id === res.tableId && t.status === 'AVAILABLE'
                    ? { ...t, status: 'RESERVED' }
                    : t
                )
              : prev.tables,
          counters: { ...prev.counters, reservationSeq: seq + 1 },
        };
      });
    },
    [updateState]
  );

  const updateReservation = useCallback(
    (id: string, patch: Partial<DemoReservation>) => {
      updateState((prev) => ({
        ...prev,
        reservations: prev.reservations.map((r) => (r.id === id ? { ...r, ...patch } : r)),
      }));
    },
    [updateState]
  );

  const updateReservationStatus = useCallback(
    (id: string, status: ReservationStatus) => {
      updateState((prev) => {
        const target = prev.reservations.find((r) => r.id === id);
        if (!target) return prev;
        return {
          ...prev,
          reservations: prev.reservations.map((r) => (r.id === id ? { ...r, status } : r)),
          tables: prev.tables.map((t) => {
            if (t.id !== target.tableId) return t;
            if (status === 'SEATED') return { ...t, status: 'OCCUPIED' };
            if (status === 'CONFIRMED' && t.status === 'AVAILABLE') return { ...t, status: 'RESERVED' };
            if ((status === 'CANCELLED' || status === 'COMPLETED') && t.status === 'RESERVED') {
              return { ...t, status: 'AVAILABLE' };
            }
            return t;
          }),
        };
      });
    },
    [updateState]
  );

  // Staff
  const addStaff = useCallback(
    (staffInput: Omit<DemoStaff, 'id' | 'createdAt'>) => {
      updateState((prev) => ({
        ...prev,
        staff: [
          {
            ...staffInput,
            id: `staff_${Date.now()}`,
            createdAt: new Date().toISOString(),
          },
          ...prev.staff,
        ],
      }));
    },
    [updateState]
  );

  const updateStaff = useCallback(
    (id: string, patch: Partial<DemoStaff>) => {
      updateState((prev) => ({
        ...prev,
        staff: prev.staff.map((s) => (s.id === id ? { ...s, ...patch } : s)),
      }));
    },
    [updateState]
  );

  const toggleStaffActive = useCallback(
    (id: string) => {
      updateState((prev) => ({
        ...prev,
        staff: prev.staff.map((s) => (s.id === id ? { ...s, isActive: !s.isActive } : s)),
      }));
    },
    [updateState]
  );

  // Expenses & Settings
  const addExpense = useCallback(
    (exp: Omit<DemoExpense, 'id' | 'expenseNumber'>) => {
      updateState((prev) => {
        const seq = prev.counters.expenseSeq;
        return {
          ...prev,
          expenses: [
            { ...exp, id: `exp_${Date.now()}`, expenseNumber: `EXP-${seq}` },
            ...prev.expenses,
          ],
          counters: { ...prev.counters, expenseSeq: seq + 1 },
        };
      });
    },
    [updateState]
  );

  const updateSettings = useCallback(
    (patch: Partial<DemoSettings>) => {
      updateState((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...patch },
      }));
    },
    [updateState]
  );

  const addBranch = useCallback(
    (branch: Omit<DemoBranch, 'id' | 'isPrimary'>) => {
      updateState((prev) => ({
        ...prev,
        branches: [
          ...prev.branches,
          { ...branch, id: `branch_${Date.now()}`, isPrimary: false },
        ],
      }));
    },
    [updateState]
  );

  const toggleBranchStatus = useCallback(
    (branchId: string) => {
      updateState((prev) => ({
        ...prev,
        branches: prev.branches.map((b) =>
          b.id === branchId
            ? { ...b, status: b.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE' }
            : b
        ),
      }));
    },
    [updateState]
  );

  const updateBranchPlan = useCallback(
    (branchId: string, plan: DemoBranch['plan']) => {
      updateState((prev) => ({
        ...prev,
        branches: prev.branches.map((b) => (b.id === branchId ? { ...b, plan } : b)),
      }));
    },
    [updateState]
  );

  return (
    <DemoStoreContext.Provider
      value={{
        state,
        currentUser,
        currentCustomer,
        login,
        switchRole,
        logout,
        customerLogin,
        customerRegister,
        customerLogout,
        resetDemoData,
        addMenuItem,
        updateMenuItem,
        deleteMenuItem,
        updateTableStatus,
        createOrder,
        assignWaiter,
        markOrderServed,
        collectPayment,
        cancelOrder,
        updatePickupStatus,
        updateDeliveryStatus,
        acceptKot,
        startPreparingKot,
        toggleKotItemReady,
        markKotReady,
        completeKot,
        acknowledgeAlert,
        addReservation,
        updateReservation,
        updateReservationStatus,
        addStaff,
        updateStaff,
        toggleStaffActive,
        addExpense,
        updateSettings,
        addBranch,
        toggleBranchStatus,
        updateBranchPlan,
      }}
    >
      {children}
    </DemoStoreContext.Provider>
  );
}

export function useDemoStore() {
  const ctx = useContext(DemoStoreContext);
  if (!ctx) {
    throw new Error('useDemoStore must be used inside DemoStoreProvider');
  }
  return ctx;
}
