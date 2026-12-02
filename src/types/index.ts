export type DemoRole = 'SUPER_ADMIN' | 'ADMIN' | 'RECEPTION' | 'WAITER' | 'KITCHEN' | 'DELIVERY';

export type FoodType = 'VEG' | 'NON_VEG' | 'EGG';

export type TableStatus = 'AVAILABLE' | 'OCCUPIED' | 'RESERVED' | 'CLEANING';

export type OrderType = 'DINE_IN' | 'TAKEAWAY' | 'DELIVERY';

export type OrderStatus =
  | 'NEW'
  | 'PREPARING'
  | 'READY'
  | 'SERVED'
  | 'COMPLETED'
  | 'CANCELLED';

export type PaymentMethod = 'CASH' | 'UPI' | 'CARD';

export type PaymentStatus = 'PENDING' | 'PAID';

export type KOTStatus = 'NEW' | 'ACCEPTED' | 'PREPARING' | 'READY' | 'COMPLETED';

export type ReservationStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'SEATED'
  | 'COMPLETED'
  | 'CANCELLED';

export type DeliveryStatus =
  | 'ORDER_RECEIVED'
  | 'PREPARING'
  | 'READY'
  | 'PICKED_UP'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED';

export type PickupStatus = 'PREPARING' | 'READY' | 'PICKED_UP';

export interface DemoStaff {
  id: string;
  name: string;
  email: string;
  mobile: string;
  password: string;
  role: DemoRole;
  departmentId: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface DemoKitchenDepartment {
  id: string;
  name: string;
  code: string;
  printerName: string;
}

export interface DemoCategory {
  id: string;
  name: string;
  sortOrder: number;
}

export interface DemoMenuItem {
  id: string;
  name: string;
  description: string;
  image: string;
  categoryId: string;
  foodType: FoodType;
  price: number;
  departmentId: string;
  preparationTime: number;
  isAvailable: boolean;
}

export interface DemoTable {
  id: string;
  tableNumber: string;
  capacity: number;
  floorSection: string;
  status: TableStatus;
  currentOrderId: string | null;
}

export interface DemoOrderItem {
  id: string;
  menuItemId: string;
  name: string;
  foodType: FoodType;
  price: number;
  quantity: number;
  departmentId: string;
  notes: string;
  isReady: boolean;
}

export interface DemoOrder {
  id: string;
  orderNumber: string;
  invoiceNumber: string;
  orderType: OrderType;
  tableId: string | null;
  tableNumber: string | null;
  customerName: string;
  customerMobile: string;
  deliveryAddress: string;
  deliveryCharge: number;
  assignedWaiterName: string;
  assignedDeliveryStaff: string;
  deliveryStatus: DeliveryStatus;
  pickupStatus: PickupStatus;
  items: DemoOrderItem[];
  subtotal: number;
  discount: number;
  taxRatePercent: number;
  taxAmount: number;
  grandTotal: number;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface DemoKOTItem {
  id: string;
  menuItemId: string;
  name: string;
  quantity: number;
  notes: string;
  isReady: boolean;
}

export interface DemoKOT {
  id: string;
  kotNumber: string;
  orderId: string;
  orderNumber: string;
  orderType: OrderType;
  tableNumber: string | null;
  departmentId: string;
  departmentName: string;
  items: DemoKOTItem[];
  status: KOTStatus;
  createdAt: string;
  acceptedAt: string | null;
  readyAt: string | null;
}

export interface DemoReservation {
  id: string;
  reservationNumber: string;
  customerName: string;
  mobile: string;
  date: string;
  time: string;
  guestCount: number;
  tableId: string;
  tableNumber: string;
  status: ReservationStatus;
  specialRequest: string;
  createdAt: string;
}

export interface DemoExpense {
  id: string;
  expenseNumber: string;
  category:
    | 'Raw Materials'
    | 'Electricity'
    | 'Water'
    | 'Staff Salary'
    | 'Maintenance'
    | 'Rent'
    | 'Transportation'
    | 'Other Expenses';
  description: string;
  amount: number;
  paymentMethod: PaymentMethod;
  date: string;
}

export interface DemoSettings {
  hotelName: string;
  address: string;
  phone: string;
  email: string;
  gstNumber: string;
  taxRatePercent: number;
  serviceChargePercent: number;
  currencySymbol: string;
  receiptFooter: string;
  soundEnabled: boolean;
}

export interface DemoReadyAlert {
  id: string;
  orderId: string;
  orderNumber: string;
  tableNumber: string | null;
  orderType: OrderType;
  departmentName: string;
  itemsSummary: string;
  createdAt: string;
  acknowledged: boolean;
}

export interface DemoBranch {
  id: string;
  name: string;
  city: string;
  managerName: string;
  phone: string;
  plan: 'ENTERPRISE' | 'PRO' | 'STARTER';
  status: 'ACTIVE' | 'SUSPENDED';
  tablesCount: number;
  staffCount: number;
  monthlyRevenue: number;
  isPrimary: boolean;
}

export interface DemoCustomer {
  id: string;
  name: string;
  email: string;
  mobile: string;
  password: string;
  address: string;
  createdAt: string;
}

export interface DemoDatabaseState {
  settings: DemoSettings;
  branches: DemoBranch[];
  customers: DemoCustomer[];
  staff: DemoStaff[];
  departments: DemoKitchenDepartment[];
  categories: DemoCategory[];
  menuItems: DemoMenuItem[];
  tables: DemoTable[];
  orders: DemoOrder[];
  kots: DemoKOT[];
  reservations: DemoReservation[];
  expenses: DemoExpense[];
  alerts: DemoReadyAlert[];
  counters: {
    orderSeq: number;
    kotSeq: number;
    invoiceSeq: number;
    reservationSeq: number;
    expenseSeq: number;
  };
}
