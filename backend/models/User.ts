import mongoose, { Schema, type Document } from 'mongoose';
import type { UserRole } from '../utils/jwt.ts';

export interface ILoginRecord {
  timestamp: Date;
  ipAddress: string;
  userAgent: string;
}

export interface IUser extends Document {
  hotelId: string;
  name: string;
  email: string;
  mobile: string;
  passwordHash: string;
  role: UserRole;
  permissions: string[];
  departmentId?: mongoose.Types.ObjectId | null;
  isActive: boolean;
  lastLoginAt?: Date;
  loginHistory: ILoginRecord[];
  createdAt: Date;
  updatedAt: Date;
}

const LoginRecordSchema = new Schema<ILoginRecord>(
  {
    timestamp: { type: Date, default: Date.now },
    ipAddress: { type: String, default: 'unknown' },
    userAgent: { type: String, default: 'unknown' },
  },
  { _id: false }
);

const UserSchema = new Schema<IUser>(
  {
    hotelId: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    mobile: { type: String, required: true, trim: true, maxlength: 24 },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ['SUPER_ADMIN', 'HOTEL_ADMIN', 'RECEPTION', 'WAITER', 'KITCHEN', 'DELIVERY'],
      required: true,
      index: true,
    },
    permissions: { type: [String], default: [] },
    departmentId: { type: Schema.Types.ObjectId, ref: 'KitchenDepartment', default: null },
    isActive: { type: Boolean, default: true, index: true },
    lastLoginAt: { type: Date },
    loginHistory: { type: [LoginRecordSchema], default: [] },
  },
  { timestamps: true }
);

UserSchema.index({ hotelId: 1, role: 1, isActive: 1 });

export const UserModel =
  mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
