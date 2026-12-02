import mongoose, { Schema, type Document } from 'mongoose';

export interface IKitchenDepartment extends Document {
  hotelId: string;
  name: string;
  code: string;
  printerName: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const KitchenDepartmentSchema = new Schema<IKitchenDepartment>(
  {
    hotelId: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, trim: true, uppercase: true },
    printerName: { type: String, default: 'Default-KOT-Printer', trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

KitchenDepartmentSchema.index({ hotelId: 1, code: 1 }, { unique: true });

export const KitchenDepartmentModel =
  mongoose.models.KitchenDepartment ||
  mongoose.model<IKitchenDepartment>('KitchenDepartment', KitchenDepartmentSchema);
