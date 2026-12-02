import { z } from 'zod';

export const USER_ROLES = [
  'SUPER_ADMIN',
  'HOTEL_ADMIN',
  'RECEPTION',
  'WAITER',
  'KITCHEN',
  'DELIVERY',
] as const;

export const bootstrapSchema = z.object({
  hotelName: z.string().trim().min(2, 'Hotel name must be at least 2 characters').max(120),
  name: z.string().trim().min(2, 'Full name must be at least 2 characters').max(100),
  email: z.string().trim().email('Please provide a valid email address'),
  mobile: z.string().trim().min(7, 'Mobile number must be at least 7 digits').max(20),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password too long'),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required').max(128),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters').max(128),
});

export const createUserSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().trim().email('Valid email is required'),
  mobile: z.string().trim().min(7, 'Valid mobile number is required').max(20),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
  role: z.enum(USER_ROLES),
  departmentId: z.string().trim().nullable().optional(),
  permissions: z.array(z.string().trim()).optional(),
});

export const updateUserSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  mobile: z.string().trim().min(7).max(20).optional(),
  role: z.enum(USER_ROLES).optional(),
  departmentId: z.string().trim().nullable().optional(),
  permissions: z.array(z.string().trim()).optional(),
});

export const toggleUserStatusSchema = z.object({
  isActive: z.boolean(),
});

export const resetPasswordSchema = z.object({
  newPassword: z.string().min(8, 'Password must be at least 8 characters').max(128),
});

export const updateSettingsSchema = z.object({
  hotelName: z.string().trim().min(2).max(120).optional(),
  legalName: z.string().trim().max(150).optional(),
  address: z.string().trim().max(300).optional(),
  phone: z.string().trim().max(30).optional(),
  email: z.union([z.string().trim().email(), z.literal('')]).optional(),
  gstNumber: z.string().trim().max(40).optional(),
  currency: z.string().trim().min(2).max(10).optional(),
  currencySymbol: z.string().trim().min(1).max(6).optional(),
  taxRatePercent: z.number().min(0).max(50).optional(),
  serviceChargePercent: z.number().min(0).max(30).optional(),
  roundOffEnabled: z.boolean().optional(),
  receiptFooter: z.string().trim().max(250).optional(),
  timezone: z.string().trim().max(60).optional(),
});
