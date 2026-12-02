import mongoose, { Schema, type Document } from 'mongoose';

export interface IExpense extends Document {
  hotelId: string;
  expenseNumber: string;
  category:
    | 'Rent'
    | 'Electricity'
    | 'Water'
    | 'Staff Salary'
    | 'Raw Materials'
    | 'Maintenance'
    | 'Transportation'
    | 'Other Expenses';
  description: string;
  amount: number;
  paymentMethod: 'CASH' | 'UPI' | 'CARD' | 'OTHER';
  expenseDate: Date;
  receiptImage?: string;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const ExpenseSchema = new Schema<IExpense>(
  {
    hotelId: { type: String, required: true, index: true },
    expenseNumber: { type: String, required: true, unique: true },
    category: {
      type: String,
      enum: [
        'Rent',
        'Electricity',
        'Water',
        'Staff Salary',
        'Raw Materials',
        'Maintenance',
        'Transportation',
        'Other Expenses',
      ],
      required: true,
    },
    description: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0 },
    paymentMethod: { type: String, enum: ['CASH', 'UPI', 'CARD', 'OTHER'], default: 'CASH' },
    expenseDate: { type: Date, default: Date.now, index: true },
    receiptImage: String,
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export const ExpenseModel =
  mongoose.models.Expense || mongoose.model<IExpense>('Expense', ExpenseSchema);
