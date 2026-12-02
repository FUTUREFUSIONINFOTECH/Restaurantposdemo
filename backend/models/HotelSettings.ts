import mongoose, { Schema, type Document } from 'mongoose';

export interface IHotelSettings extends Document {
  hotelId: string;
  hotelName: string;
  legalName: string;
  address: string;
  phone: string;
  email: string;
  gstNumber: string;
  currency: string;
  currencySymbol: string;
  taxRatePercent: number;
  serviceChargePercent: number;
  roundOffEnabled: boolean;
  receiptFooter: string;
  timezone: string;
  updatedBy?: mongoose.Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const HotelSettingsSchema = new Schema<IHotelSettings>(
  {
    hotelId: { type: String, required: true, unique: true, index: true },
    hotelName: { type: String, required: true, trim: true },
    legalName: { type: String, default: '', trim: true },
    address: { type: String, default: '', trim: true },
    phone: { type: String, default: '', trim: true },
    email: { type: String, default: '', trim: true },
    gstNumber: { type: String, default: '', trim: true },
    currency: { type: String, default: 'INR', trim: true },
    currencySymbol: { type: String, default: '₹', trim: true },
    taxRatePercent: { type: Number, default: 5, min: 0, max: 50 },
    serviceChargePercent: { type: Number, default: 0, min: 0, max: 30 },
    roundOffEnabled: { type: Boolean, default: true },
    receiptFooter: { type: String, default: 'Thank you for dining with us.', trim: true },
    timezone: { type: String, default: 'Asia/Kolkata', trim: true },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

export const HotelSettingsModel =
  mongoose.models.HotelSettings ||
  mongoose.model<IHotelSettings>('HotelSettings', HotelSettingsSchema);
