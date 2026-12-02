import mongoose, { Schema, type Document } from 'mongoose';

export interface IAuditLog extends Document {
  hotelId: string;
  actorId?: string | null;
  actorName: string;
  actorRole: string;
  action: string;
  resource: string;
  resourceId?: string | null;
  details: string;
  ipAddress: string;
  createdAt: Date;
}

const AuditLogSchema = new Schema<IAuditLog>(
  {
    hotelId: { type: String, required: true, index: true },
    actorId: { type: String, default: null },
    actorName: { type: String, required: true },
    actorRole: { type: String, required: true },
    action: { type: String, required: true, index: true },
    resource: { type: String, required: true, index: true },
    resourceId: { type: String, default: null },
    details: { type: String, default: '' },
    ipAddress: { type: String, default: 'unknown' },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

AuditLogSchema.index({ hotelId: 1, createdAt: -1 });

export const AuditLogModel =
  mongoose.models.AuditLog || mongoose.model<IAuditLog>('AuditLog', AuditLogSchema);
