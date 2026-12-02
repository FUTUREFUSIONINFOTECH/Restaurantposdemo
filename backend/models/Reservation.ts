import mongoose, { Schema, type Document } from 'mongoose';

export type ReservationStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'SEATED'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'NO_SHOW';

export interface IReservation extends Document {
  hotelId: string;
  reservationNumber: string;
  customerName: string;
  mobile: string;
  guestCount: number;
  reservationDate: Date;
  startTime: string;
  endTime: string;
  tableIds: mongoose.Types.ObjectId[];
  status: ReservationStatus;
  specialRequest: string;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const ReservationSchema = new Schema<IReservation>(
  {
    hotelId: { type: String, required: true, index: true },
    reservationNumber: { type: String, required: true, unique: true },
    customerName: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    guestCount: { type: Number, required: true, min: 1 },
    reservationDate: { type: Date, required: true, index: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    tableIds: [{ type: Schema.Types.ObjectId, ref: 'Table' }],
    status: {
      type: String,
      enum: ['PENDING', 'CONFIRMED', 'SEATED', 'COMPLETED', 'CANCELLED', 'NO_SHOW'],
      default: 'CONFIRMED',
      index: true,
    },
    specialRequest: { type: String, default: '' },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export const ReservationModel =
  mongoose.models.Reservation ||
  mongoose.model<IReservation>('Reservation', ReservationSchema);
