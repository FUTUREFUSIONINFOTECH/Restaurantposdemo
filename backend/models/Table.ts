import mongoose, { Schema, type Document } from 'mongoose';

export type TableStatus = 'AVAILABLE' | 'RESERVED' | 'OCCUPIED' | 'CLEANING' | 'INACTIVE';

export interface ITable extends Document {
  hotelId: string;
  tableNumber: string;
  capacity: number;
  floorSection: string;
  status: TableStatus;
  mergedWithTableId?: mongoose.Types.ObjectId | null;
  currentOrderId?: mongoose.Types.ObjectId | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TableSchema = new Schema<ITable>(
  {
    hotelId: { type: String, required: true, index: true },
    tableNumber: { type: String, required: true, trim: true },
    capacity: { type: Number, required: true, min: 1, max: 30 },
    floorSection: { type: String, default: 'Main Hall', trim: true },
    status: {
      type: String,
      enum: ['AVAILABLE', 'RESERVED', 'OCCUPIED', 'CLEANING', 'INACTIVE'],
      default: 'AVAILABLE',
      index: true,
    },
    mergedWithTableId: { type: Schema.Types.ObjectId, ref: 'Table', default: null },
    currentOrderId: { type: Schema.Types.ObjectId, ref: 'Order', default: null },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

TableSchema.index({ hotelId: 1, tableNumber: 1 }, { unique: true });

export const TableModel =
  mongoose.models.Table || mongoose.model<ITable>('Table', TableSchema);
