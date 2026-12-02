import mongoose, { Schema, type Document } from 'mongoose';

export interface IOrderItemSnapshot {
  menuItemId: mongoose.Types.ObjectId;
  nameSnapshot: string;
  unitPriceSnapshot: number;
  quantity: number;
  variantName?: string;
  addOns: { name: string; price: number }[];
  notes?: string;
  kitchenDepartmentId: mongoose.Types.ObjectId;
  lineTotal: number;
}

export interface IOrder extends Document {
  hotelId: string;
  orderNumber: string;
  idempotencyKey?: string;
  orderType: 'DINE_IN' | 'TAKEAWAY' | 'DELIVERY';
  tableId?: mongoose.Types.ObjectId | null;
  customerDetails?: {
    name?: string;
    mobile?: string;
    address?: string;
  };
  items: IOrderItemSnapshot[];
  subtotal: number;
  discount: number;
  taxBreakdown: {
    taxRatePercent: number;
    taxAmount: number;
    serviceChargePercent: number;
    serviceChargeAmount: number;
    roundOff: number;
  };
  grandTotal: number;
  orderStatus: 'NEW' | 'CONFIRMED' | 'PREPARING' | 'READY' | 'SERVED' | 'COMPLETED' | 'CANCELLED';
  paymentStatus: 'PENDING' | 'PARTIAL' | 'PAID' | 'REFUNDED' | 'FAILED';
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const OrderSchema = new Schema<IOrder>(
  {
    hotelId: { type: String, required: true, index: true },
    orderNumber: { type: String, required: true, unique: true },
    idempotencyKey: { type: String, sparse: true, unique: true },
    orderType: {
      type: String,
      enum: ['DINE_IN', 'TAKEAWAY', 'DELIVERY'],
      required: true,
      index: true,
    },
    tableId: { type: Schema.Types.ObjectId, ref: 'Table', default: null },
    customerDetails: {
      name: String,
      mobile: String,
      address: String,
    },
    items: [
      {
        menuItemId: { type: Schema.Types.ObjectId, ref: 'MenuItem', required: true },
        nameSnapshot: { type: String, required: true },
        unitPriceSnapshot: { type: Number, required: true },
        quantity: { type: Number, required: true, min: 1 },
        variantName: String,
        addOns: [{ name: String, price: Number }],
        notes: String,
        kitchenDepartmentId: { type: Schema.Types.ObjectId, ref: 'KitchenDepartment', required: true },
        lineTotal: { type: Number, required: true },
      },
    ],
    subtotal: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    taxBreakdown: {
      taxRatePercent: { type: Number, default: 0 },
      taxAmount: { type: Number, default: 0 },
      serviceChargePercent: { type: Number, default: 0 },
      serviceChargeAmount: { type: Number, default: 0 },
      roundOff: { type: Number, default: 0 },
    },
    grandTotal: { type: Number, required: true, min: 0 },
    orderStatus: {
      type: String,
      enum: ['NEW', 'CONFIRMED', 'PREPARING', 'READY', 'SERVED', 'COMPLETED', 'CANCELLED'],
      default: 'NEW',
      index: true,
    },
    paymentStatus: {
      type: String,
      enum: ['PENDING', 'PARTIAL', 'PAID', 'REFUNDED', 'FAILED'],
      default: 'PENDING',
      index: true,
    },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export const OrderModel =
  mongoose.models.Order || mongoose.model<IOrder>('Order', OrderSchema);
