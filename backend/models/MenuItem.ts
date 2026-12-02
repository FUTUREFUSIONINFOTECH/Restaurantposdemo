import mongoose, { Schema, type Document } from 'mongoose';

export interface IMenuVariant {
  name: string;
  priceDelta: number;
}

export interface IMenuAddOn {
  name: string;
  price: number;
}

export interface IMenuItem extends Document {
  hotelId: string;
  name: string;
  description: string;
  image: string;
  categoryId: mongoose.Types.ObjectId;
  foodType: 'VEG' | 'NON_VEG' | 'EGG';
  price: number;
  variants: IMenuVariant[];
  addOns: IMenuAddOn[];
  kitchenDepartmentId: mongoose.Types.ObjectId;
  preparationTime: number;
  isAvailable: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const MenuItemSchema = new Schema<IMenuItem>(
  {
    hotelId: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    image: { type: String, default: '' },
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    foodType: { type: String, enum: ['VEG', 'NON_VEG', 'EGG'], default: 'VEG' },
    price: { type: Number, required: true, min: 0 },
    variants: {
      type: [{ name: String, priceDelta: Number }],
      default: [],
    },
    addOns: {
      type: [{ name: String, price: Number }],
      default: [],
    },
    kitchenDepartmentId: {
      type: Schema.Types.ObjectId,
      ref: 'KitchenDepartment',
      required: true,
      index: true,
    },
    preparationTime: { type: Number, default: 15, min: 1 },
    isAvailable: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const MenuItemModel =
  mongoose.models.MenuItem || mongoose.model<IMenuItem>('MenuItem', MenuItemSchema);
