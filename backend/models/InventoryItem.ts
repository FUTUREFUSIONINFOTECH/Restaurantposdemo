import mongoose, { Schema, type Document } from 'mongoose';

export interface IInventoryItem extends Document {
  hotelId: string;
  sku: string;
  name: string;
  unit: string;
  currentStock: number;
  minThreshold: number;
  unitCost: number;
  supplierName: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const InventoryItemSchema = new Schema<IInventoryItem>(
  {
    hotelId: { type: String, required: true, index: true },
    sku: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    unit: { type: String, required: true, trim: true },
    currentStock: { type: Number, default: 0, min: 0 },
    minThreshold: { type: Number, default: 5, min: 0 },
    unitCost: { type: Number, default: 0, min: 0 },
    supplierName: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

InventoryItemSchema.index({ hotelId: 1, sku: 1 }, { unique: true });

export const InventoryItemModel =
  mongoose.models.InventoryItem ||
  mongoose.model<IInventoryItem>('InventoryItem', InventoryItemSchema);
