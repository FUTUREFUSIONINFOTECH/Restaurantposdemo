import mongoose, { Schema, type Document } from 'mongoose';

export interface IPayment extends Document {
  hotelId: string;
  paymentNumber: string;
  orderId: mongoose.Types.ObjectId;
  amount: number;
  method: 'CASH' | 'UPI' | 'CARD' | 'OTHER';
  status: 'PENDING' | 'PARTIAL' | 'PAID' | 'REFUNDED' | 'FAILED';
  referenceNumber?: string;
  collectedBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    hotelId: { type: String, required: true, index: true },
    paymentNumber: { type: String, required: true, unique: true },
    orderId: { type: Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
    amount: { type: Number, required: true, min: 0 },
    method: { type: String, enum: ['CASH', 'UPI', 'CARD', 'OTHER'], required: true },
    status: {
      type: String,
      enum: ['PENDING', 'PARTIAL', 'PAID', 'REFUNDED', 'FAILED'],
      default: 'PAID',
    },
    referenceNumber: String,
    collectedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export const PaymentModel =
  mongoose.models.Payment || mongoose.model<IPayment>('Payment', PaymentSchema);
