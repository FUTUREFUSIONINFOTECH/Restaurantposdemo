import mongoose, { Schema, type Document } from 'mongoose';

export type KOTStatus = 'NEW' | 'ACCEPTED' | 'PREPARING' | 'READY' | 'COMPLETED' | 'CANCELLED';

export interface IKOT extends Document {
  hotelId: string;
  kotNumber: string;
  orderId: mongoose.Types.ObjectId;
  departmentId: mongoose.Types.ObjectId;
  items: {
    menuItemId: mongoose.Types.ObjectId;
    name: string;
    quantity: number;
    notes?: string;
    status: KOTStatus;
  }[];
  status: KOTStatus;
  acceptedAt?: Date;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const KOTSchema = new Schema<IKOT>(
  {
    hotelId: { type: String, required: true, index: true },
    kotNumber: { type: String, required: true, unique: true },
    orderId: { type: Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
    departmentId: {
      type: Schema.Types.ObjectId,
      ref: 'KitchenDepartment',
      required: true,
      index: true,
    },
    items: [
      {
        menuItemId: { type: Schema.Types.ObjectId, ref: 'MenuItem', required: true },
        name: { type: String, required: true },
        quantity: { type: Number, required: true, min: 1 },
        notes: String,
        status: {
          type: String,
          enum: ['NEW', 'ACCEPTED', 'PREPARING', 'READY', 'COMPLETED', 'CANCELLED'],
          default: 'NEW',
        },
      },
    ],
    status: {
      type: String,
      enum: ['NEW', 'ACCEPTED', 'PREPARING', 'READY', 'COMPLETED', 'CANCELLED'],
      default: 'NEW',
      index: true,
    },
    acceptedAt: Date,
    completedAt: Date,
  },
  { timestamps: true }
);

export const KOTModel =
  mongoose.models.KOT || mongoose.model<IKOT>('KOT', KOTSchema);
