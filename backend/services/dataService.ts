import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { env } from '../config/env.ts';
import { isMongoMode } from '../config/db.ts';
import {
  AuditLogModel,
  CategoryModel,
  ExpenseModel,
  HotelSettingsModel,
  KitchenDepartmentModel,
  OrderModel,
  PaymentModel,
  TableModel,
  UserModel,
} from '../models/index.ts';
import type { UserRole } from '../utils/jwt.ts';

export interface PublicUser {
  id: string;
  hotelId: string;
  name: string;
  email: string;
  mobile: string;
  role: UserRole;
  permissions: string[];
  departmentId: string | null;
  departmentName?: string | null;
  isActive: boolean;
  lastLoginAt: string | null;
  loginHistory: { timestamp: string; ipAddress: string; userAgent: string }[];
  createdAt: string;
  updatedAt: string;
}

export interface HotelSettingsDTO {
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
  updatedAt: string;
}

export interface KitchenDepartmentDTO {
  id: string;
  hotelId: string;
  name: string;
  code: string;
  printerName: string;
  isActive: boolean;
}

export interface CategoryDTO {
  id: string;
  hotelId: string;
  name: string;
  slug: string;
  sortOrder: number;
  isActive: boolean;
}

export interface AuditLogDTO {
  id: string;
  hotelId: string;
  actorId: string | null;
  actorName: string;
  actorRole: string;
  action: string;
  resource: string;
  resourceId: string | null;
  details: string;
  ipAddress: string;
  createdAt: string;
}

interface StoredUser {
  id: string;
  hotelId: string;
  name: string;
  email: string;
  mobile: string;
  passwordHash: string;
  role: UserRole;
  permissions: string[];
  departmentId: string | null;
  isActive: boolean;
  lastLoginAt: string | null;
  loginHistory: { timestamp: string; ipAddress: string; userAgent: string }[];
  createdAt: string;
  updatedAt: string;
}

interface LocalStoreData {
  users: StoredUser[];
  settings: HotelSettingsDTO | null;
  departments: KitchenDepartmentDTO[];
  categories: CategoryDTO[];
  auditLogs: AuditLogDTO[];
}

export const ROLE_DEFAULT_PERMISSIONS: Record<UserRole, string[]> = {
  SUPER_ADMIN: ['*'],
  HOTEL_ADMIN: [
    'staff:manage',
    'menu:manage',
    'kitchen:manage',
    'tables:manage',
    'reservations:manage',
    'orders:manage',
    'billing:manage',
    'inventory:manage',
    'expenses:manage',
    'reports:view',
    'settings:manage',
    'audit:view',
  ],
  RECEPTION: [
    'orders:create',
    'orders:view',
    'tables:view',
    'tables:manage',
    'reservations:manage',
    'billing:manage',
    'payments:collect',
  ],
  WAITER: ['orders:create', 'orders:view', 'tables:view', 'orders:serve'],
  KITCHEN: ['kot:view', 'kot:update'],
  DELIVERY: ['delivery:view', 'delivery:update'],
};

const DEFAULT_DEPARTMENTS = [
  { name: 'Juice Counter', code: 'JUICE', printerName: 'Thermal-Juice-01' },
  { name: 'Tiffin Counter', code: 'TIFFIN', printerName: 'Thermal-Tiffin-01' },
  { name: 'Main Kitchen', code: 'MAIN', printerName: 'Thermal-Main-01' },
  { name: 'Non-Veg Kitchen', code: 'NONVEG', printerName: 'Thermal-NonVeg-01' },
  { name: 'Dessert Counter', code: 'DESSERT', printerName: 'Thermal-Dessert-01' },
];

const DEFAULT_CATEGORIES = [
  'Fresh Juice',
  'Milkshakes',
  'Ice Cream',
  'Starters',
  'Soups',
  'Breakfast',
  'Tiffin',
  'Lunch',
  'Meals',
  'Biriyani',
  'Fried Rice',
  'Noodles',
  'Dinner',
  'Snacks',
  'Beverages',
  'Desserts',
];

const DATA_DIR = path.resolve(process.cwd(), '.data');
const STORE_PATH = path.resolve(DATA_DIR, 'hms-store.json');

function readLocalStore(): LocalStoreData {
  if (!fs.existsSync(STORE_PATH)) {
    return {
      users: [],
      settings: null,
      departments: [],
      categories: [],
      auditLogs: [],
    };
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    return JSON.parse(raw) as LocalStoreData;
  } catch {
    return {
      users: [],
      settings: null,
      departments: [],
      categories: [],
      auditLogs: [],
    };
  }
}

function writeLocalStore(data: LocalStoreData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tempPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tempPath, STORE_PATH);
}

function generateId(): string {
  return crypto.randomBytes(12).toString('hex');
}

function toPublicUser(
  user: StoredUser | Record<string, any>,
  departmentMap?: Map<string, string>
): PublicUser {
  const id = '_id' in user && user._id ? String(user._id) : String(user.id);
  const departmentId = user.departmentId ? String(user.departmentId) : null;
  return {
    id,
    hotelId: String(user.hotelId),
    name: String(user.name),
    email: String(user.email),
    mobile: String(user.mobile),
    role: user.role as UserRole,
    permissions: Array.isArray(user.permissions) ? user.permissions : [],
    departmentId,
    departmentName: departmentId && departmentMap ? departmentMap.get(departmentId) || null : null,
    isActive: Boolean(user.isActive),
    lastLoginAt: user.lastLoginAt ? new Date(user.lastLoginAt).toISOString() : null,
    loginHistory: Array.isArray(user.loginHistory)
      ? user.loginHistory.map((h: any) => ({
          timestamp: new Date(h.timestamp).toISOString(),
          ipAddress: String(h.ipAddress || 'unknown'),
          userAgent: String(h.userAgent || 'unknown'),
        }))
      : [],
    createdAt: new Date(user.createdAt).toISOString(),
    updatedAt: new Date(user.updatedAt).toISOString(),
  };
}

let bootstrapLock = false;

export const dataService = {
  async isSystemInitialized(): Promise<boolean> {
    if (isMongoMode()) {
      const count = await UserModel.countDocuments({ hotelId: env.HOTEL_ID });
      return count > 0;
    }
    const store = readLocalStore();
    return store.users.length > 0;
  },

  async bootstrapAdmin(input: {
    hotelName: string;
    name: string;
    email: string;
    mobile: string;
    password: string;
    ipAddress: string;
    userAgent: string;
  }): Promise<{ user: PublicUser; settings: HotelSettingsDTO }> {
    if (bootstrapLock) {
      throw Object.assign(new Error('Setup is already in progress.'), { statusCode: 409 });
    }
    bootstrapLock = true;
    try {
      const initialized = await this.isSystemInitialized();
      if (initialized) {
        throw Object.assign(new Error('System is already initialized. Please sign in.'), {
          statusCode: 409,
        });
      }

      const passwordHash = await bcrypt.hash(input.password, 12);
      const now = new Date().toISOString();

      if (isMongoMode()) {
        const createdUser = await UserModel.create({
          hotelId: env.HOTEL_ID,
          name: input.name,
          email: input.email.toLowerCase(),
          mobile: input.mobile,
          passwordHash,
          role: 'HOTEL_ADMIN',
          permissions: ROLE_DEFAULT_PERMISSIONS.HOTEL_ADMIN,
          isActive: true,
          lastLoginAt: new Date(),
          loginHistory: [
            {
              timestamp: new Date(),
              ipAddress: input.ipAddress,
              userAgent: input.userAgent,
            },
          ],
        });

        const settingsDoc = await HotelSettingsModel.findOneAndUpdate(
          { hotelId: env.HOTEL_ID },
          {
            hotelId: env.HOTEL_ID,
            hotelName: input.hotelName,
            email: input.email.toLowerCase(),
            phone: input.mobile,
            updatedBy: createdUser._id,
          },
          { upsert: true, new: true }
        );

        const existingDepts = await KitchenDepartmentModel.countDocuments({ hotelId: env.HOTEL_ID });
        if (existingDepts === 0) {
          await KitchenDepartmentModel.insertMany(
            DEFAULT_DEPARTMENTS.map((d) => ({ ...d, hotelId: env.HOTEL_ID, isActive: true }))
          );
        }

        const existingCats = await CategoryModel.countDocuments({ hotelId: env.HOTEL_ID });
        if (existingCats === 0) {
          await CategoryModel.insertMany(
            DEFAULT_CATEGORIES.map((name, idx) => ({
              hotelId: env.HOTEL_ID,
              name,
              slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
              sortOrder: idx + 1,
              isActive: true,
            }))
          );
        }

        await this.recordAudit({
          actorId: String(createdUser._id),
          actorName: createdUser.name,
          actorRole: createdUser.role,
          action: 'ADMIN_BOOTSTRAPPED',
          resource: 'System',
          resourceId: String(createdUser._id),
          details: `Initialized hotel "${input.hotelName}" and created primary administrator account.`,
          ipAddress: input.ipAddress,
        });

        return {
          user: toPublicUser(createdUser),
          settings: {
            hotelId: settingsDoc.hotelId,
            hotelName: settingsDoc.hotelName,
            legalName: settingsDoc.legalName,
            address: settingsDoc.address,
            phone: settingsDoc.phone,
            email: settingsDoc.email,
            gstNumber: settingsDoc.gstNumber,
            currency: settingsDoc.currency,
            currencySymbol: settingsDoc.currencySymbol,
            taxRatePercent: settingsDoc.taxRatePercent,
            serviceChargePercent: settingsDoc.serviceChargePercent,
            roundOffEnabled: settingsDoc.roundOffEnabled,
            receiptFooter: settingsDoc.receiptFooter,
            timezone: settingsDoc.timezone,
            updatedAt: settingsDoc.updatedAt.toISOString(),
          },
        };
      }

      const store = readLocalStore();
      const userId = generateId();
      const newUser: StoredUser = {
        id: userId,
        hotelId: env.HOTEL_ID,
        name: input.name,
        email: input.email.toLowerCase(),
        mobile: input.mobile,
        passwordHash,
        role: 'HOTEL_ADMIN',
        permissions: ROLE_DEFAULT_PERMISSIONS.HOTEL_ADMIN,
        departmentId: null,
        isActive: true,
        lastLoginAt: now,
        loginHistory: [
          {
            timestamp: now,
            ipAddress: input.ipAddress,
            userAgent: input.userAgent,
          },
        ],
        createdAt: now,
        updatedAt: now,
      };

      const settings: HotelSettingsDTO = {
        hotelId: env.HOTEL_ID,
        hotelName: input.hotelName,
        legalName: input.hotelName,
        address: '',
        phone: input.mobile,
        email: input.email.toLowerCase(),
        gstNumber: '',
        currency: 'INR',
        currencySymbol: '₹',
        taxRatePercent: 5,
        serviceChargePercent: 0,
        roundOffEnabled: true,
        receiptFooter: 'Thank you for dining with us.',
        timezone: 'Asia/Kolkata',
        updatedAt: now,
      };

      store.users.push(newUser);
      store.settings = settings;
      store.departments = DEFAULT_DEPARTMENTS.map((d) => ({
        id: generateId(),
        hotelId: env.HOTEL_ID,
        name: d.name,
        code: d.code,
        printerName: d.printerName,
        isActive: true,
      }));
      store.categories = DEFAULT_CATEGORIES.map((name, idx) => ({
        id: generateId(),
        hotelId: env.HOTEL_ID,
        name,
        slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        sortOrder: idx + 1,
        isActive: true,
      }));
      store.auditLogs.unshift({
        id: generateId(),
        hotelId: env.HOTEL_ID,
        actorId: userId,
        actorName: newUser.name,
        actorRole: newUser.role,
        action: 'ADMIN_BOOTSTRAPPED',
        resource: 'System',
        resourceId: userId,
        details: `Initialized hotel "${input.hotelName}" and created primary administrator account.`,
        ipAddress: input.ipAddress,
        createdAt: now,
      });
      writeLocalStore(store);

      return { user: toPublicUser(newUser), settings };
    } finally {
      bootstrapLock = false;
    }
  },

  async findUserAuthByEmail(
    email: string
  ): Promise<{ user: PublicUser; passwordHash: string } | null> {
    const normalized = email.trim().toLowerCase();
    if (isMongoMode()) {
      const doc = await UserModel.findOne({ email: normalized, hotelId: env.HOTEL_ID }).lean();
      if (!doc) return null;
      return { user: toPublicUser(doc), passwordHash: doc.passwordHash };
    }
    const store = readLocalStore();
    const found = store.users.find(
      (u) => u.email.toLowerCase() === normalized && u.hotelId === env.HOTEL_ID
    );
    if (!found) return null;
    return { user: toPublicUser(found), passwordHash: found.passwordHash };
  },

  async findUserById(id: string): Promise<PublicUser | null> {
    const depts = await this.listKitchenDepartments();
    const deptMap = new Map(depts.map((d) => [d.id, d.name]));
    if (isMongoMode()) {
      const doc = await UserModel.findOne({ _id: id, hotelId: env.HOTEL_ID }).lean();
      return doc ? toPublicUser(doc, deptMap) : null;
    }
    const store = readLocalStore();
    const found = store.users.find((u) => u.id === id && u.hotelId === env.HOTEL_ID);
    return found ? toPublicUser(found, deptMap) : null;
  },

  async recordLoginSuccess(
    userId: string,
    meta: { ipAddress: string; userAgent: string }
  ): Promise<PublicUser | null> {
    const now = new Date();
    if (isMongoMode()) {
      const doc = await UserModel.findOneAndUpdate(
        { _id: userId, hotelId: env.HOTEL_ID },
        {
          $set: { lastLoginAt: now },
          $push: {
            loginHistory: {
              $each: [{ timestamp: now, ipAddress: meta.ipAddress, userAgent: meta.userAgent }],
              $position: 0,
              $slice: 20,
            },
          },
        },
        { new: true }
      ).lean();
      if (!doc) return null;
      await this.recordAudit({
        actorId: String(doc._id),
        actorName: doc.name,
        actorRole: doc.role,
        action: 'USER_LOGIN',
        resource: 'Auth',
        resourceId: String(doc._id),
        details: 'User authenticated via email and password.',
        ipAddress: meta.ipAddress,
      });
      return toPublicUser(doc);
    }

    const store = readLocalStore();
    const idx = store.users.findIndex((u) => u.id === userId && u.hotelId === env.HOTEL_ID);
    if (idx === -1) return null;
    store.users[idx].lastLoginAt = now.toISOString();
    store.users[idx].updatedAt = now.toISOString();
    store.users[idx].loginHistory = [
      { timestamp: now.toISOString(), ipAddress: meta.ipAddress, userAgent: meta.userAgent },
      ...store.users[idx].loginHistory,
    ].slice(0, 20);
    store.auditLogs.unshift({
      id: generateId(),
      hotelId: env.HOTEL_ID,
      actorId: store.users[idx].id,
      actorName: store.users[idx].name,
      actorRole: store.users[idx].role,
      action: 'USER_LOGIN',
      resource: 'Auth',
      resourceId: store.users[idx].id,
      details: 'User authenticated via email and password.',
      ipAddress: meta.ipAddress,
      createdAt: now.toISOString(),
    });
    store.auditLogs = store.auditLogs.slice(0, 500);
    writeLocalStore(store);
    return toPublicUser(store.users[idx]);
  },

  async listUsers(filters?: {
    search?: string;
    role?: string;
    status?: string;
  }): Promise<PublicUser[]> {
    const depts = await this.listKitchenDepartments();
    const deptMap = new Map(depts.map((d) => [d.id, d.name]));

    let users: PublicUser[];
    if (isMongoMode()) {
      const docs = await UserModel.find({ hotelId: env.HOTEL_ID })
        .sort({ createdAt: -1 })
        .lean();
      users = docs.map((d) => toPublicUser(d, deptMap));
    } else {
      const store = readLocalStore();
      users = [...store.users]
        .filter((u) => u.hotelId === env.HOTEL_ID)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map((u) => toPublicUser(u, deptMap));
    }

    if (filters?.role && filters.role !== 'ALL') {
      users = users.filter((u) => u.role === filters.role);
    }
    if (filters?.status === 'ACTIVE') {
      users = users.filter((u) => u.isActive);
    } else if (filters?.status === 'INACTIVE') {
      users = users.filter((u) => !u.isActive);
    }
    if (filters?.search) {
      const q = filters.search.trim().toLowerCase();
      users = users.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.mobile.toLowerCase().includes(q)
      );
    }
    return users;
  },

  async createUser(
    input: {
      name: string;
      email: string;
      mobile: string;
      password: string;
      role: UserRole;
      departmentId?: string | null;
      permissions?: string[];
    },
    actor: { id: string; name: string; role: string; ipAddress: string }
  ): Promise<PublicUser> {
    const email = input.email.trim().toLowerCase();
    const passwordHash = await bcrypt.hash(input.password, 12);
    const permissions =
      input.permissions && input.permissions.length > 0
        ? input.permissions
        : ROLE_DEFAULT_PERMISSIONS[input.role];
    const depts = await this.listKitchenDepartments();
    const deptMap = new Map(depts.map((d) => [d.id, d.name]));

    if (isMongoMode()) {
      const existing = await UserModel.findOne({ email });
      if (existing) {
        throw Object.assign(new Error('A staff account with this email already exists.'), {
          statusCode: 409,
        });
      }
      const doc = await UserModel.create({
        hotelId: env.HOTEL_ID,
        name: input.name.trim(),
        email,
        mobile: input.mobile.trim(),
        passwordHash,
        role: input.role,
        permissions,
        departmentId: input.departmentId || null,
        isActive: true,
      });
      await this.recordAudit({
        actorId: actor.id,
        actorName: actor.name,
        actorRole: actor.role,
        action: 'STAFF_CREATED',
        resource: 'User',
        resourceId: String(doc._id),
        details: `Created staff account for ${doc.name} (${doc.role}).`,
        ipAddress: actor.ipAddress,
      });
      return toPublicUser(doc.toObject(), deptMap);
    }

    const store = readLocalStore();
    if (store.users.some((u) => u.email.toLowerCase() === email)) {
      throw Object.assign(new Error('A staff account with this email already exists.'), {
        statusCode: 409,
      });
    }
    const now = new Date().toISOString();
    const created: StoredUser = {
      id: generateId(),
      hotelId: env.HOTEL_ID,
      name: input.name.trim(),
      email,
      mobile: input.mobile.trim(),
      passwordHash,
      role: input.role,
      permissions,
      departmentId: input.departmentId || null,
      isActive: true,
      lastLoginAt: null,
      loginHistory: [],
      createdAt: now,
      updatedAt: now,
    };
    store.users.push(created);
    store.auditLogs.unshift({
      id: generateId(),
      hotelId: env.HOTEL_ID,
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action: 'STAFF_CREATED',
      resource: 'User',
      resourceId: created.id,
      details: `Created staff account for ${created.name} (${created.role}).`,
      ipAddress: actor.ipAddress,
      createdAt: now,
    });
    writeLocalStore(store);
    return toPublicUser(created, deptMap);
  },

  async updateUser(
    id: string,
    input: {
      name?: string;
      mobile?: string;
      role?: UserRole;
      departmentId?: string | null;
      permissions?: string[];
    },
    actor: { id: string; name: string; role: string; ipAddress: string }
  ): Promise<PublicUser> {
    const depts = await this.listKitchenDepartments();
    const deptMap = new Map(depts.map((d) => [d.id, d.name]));

    if (isMongoMode()) {
      const updateFields: Record<string, unknown> = {};
      if (input.name !== undefined) updateFields.name = input.name.trim();
      if (input.mobile !== undefined) updateFields.mobile = input.mobile.trim();
      if (input.role !== undefined) {
        updateFields.role = input.role;
        updateFields.permissions =
          input.permissions && input.permissions.length > 0
            ? input.permissions
            : ROLE_DEFAULT_PERMISSIONS[input.role];
      } else if (input.permissions !== undefined) {
        updateFields.permissions = input.permissions;
      }
      if (input.departmentId !== undefined) {
        updateFields.departmentId = input.departmentId || null;
      }

      const updated = await UserModel.findOneAndUpdate(
        { _id: id, hotelId: env.HOTEL_ID },
        { $set: updateFields },
        { new: true }
      ).lean();

      if (!updated) {
        throw Object.assign(new Error('Staff member not found.'), { statusCode: 404 });
      }
      await this.recordAudit({
        actorId: actor.id,
        actorName: actor.name,
        actorRole: actor.role,
        action: 'STAFF_UPDATED',
        resource: 'User',
        resourceId: id,
        details: `Updated profile/permissions for ${updated.name} (${updated.role}).`,
        ipAddress: actor.ipAddress,
      });
      return toPublicUser(updated, deptMap);
    }

    const store = readLocalStore();
    const idx = store.users.findIndex((u) => u.id === id && u.hotelId === env.HOTEL_ID);
    if (idx === -1) {
      throw Object.assign(new Error('Staff member not found.'), { statusCode: 404 });
    }
    const existing = store.users[idx];
    const nextRole = input.role ?? existing.role;
    store.users[idx] = {
      ...existing,
      name: input.name !== undefined ? input.name.trim() : existing.name,
      mobile: input.mobile !== undefined ? input.mobile.trim() : existing.mobile,
      role: nextRole,
      permissions:
        input.permissions !== undefined
          ? input.permissions
          : input.role !== undefined
          ? ROLE_DEFAULT_PERMISSIONS[nextRole]
          : existing.permissions,
      departmentId:
        input.departmentId !== undefined ? input.departmentId || null : existing.departmentId,
      updatedAt: new Date().toISOString(),
    };
    store.auditLogs.unshift({
      id: generateId(),
      hotelId: env.HOTEL_ID,
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action: 'STAFF_UPDATED',
      resource: 'User',
      resourceId: id,
      details: `Updated profile/permissions for ${store.users[idx].name} (${store.users[idx].role}).`,
      ipAddress: actor.ipAddress,
      createdAt: new Date().toISOString(),
    });
    writeLocalStore(store);
    return toPublicUser(store.users[idx], deptMap);
  },

  async toggleUserStatus(
    id: string,
    isActive: boolean,
    actor: { id: string; name: string; role: string; ipAddress: string }
  ): Promise<PublicUser> {
    if (id === actor.id && !isActive) {
      throw Object.assign(new Error('You cannot deactivate your own active administrator account.'), {
        statusCode: 400,
      });
    }
    const depts = await this.listKitchenDepartments();
    const deptMap = new Map(depts.map((d) => [d.id, d.name]));

    if (isMongoMode()) {
      const updated = await UserModel.findOneAndUpdate(
        { _id: id, hotelId: env.HOTEL_ID },
        { $set: { isActive } },
        { new: true }
      ).lean();
      if (!updated) {
        throw Object.assign(new Error('Staff member not found.'), { statusCode: 404 });
      }
      await this.recordAudit({
        actorId: actor.id,
        actorName: actor.name,
        actorRole: actor.role,
        action: isActive ? 'STAFF_ENABLED' : 'STAFF_DISABLED',
        resource: 'User',
        resourceId: id,
        details: `${isActive ? 'Enabled' : 'Disabled'} account for ${updated.name}.`,
        ipAddress: actor.ipAddress,
      });
      return toPublicUser(updated, deptMap);
    }

    const store = readLocalStore();
    const idx = store.users.findIndex((u) => u.id === id && u.hotelId === env.HOTEL_ID);
    if (idx === -1) {
      throw Object.assign(new Error('Staff member not found.'), { statusCode: 404 });
    }
    store.users[idx].isActive = isActive;
    store.users[idx].updatedAt = new Date().toISOString();
    store.auditLogs.unshift({
      id: generateId(),
      hotelId: env.HOTEL_ID,
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action: isActive ? 'STAFF_ENABLED' : 'STAFF_DISABLED',
      resource: 'User',
      resourceId: id,
      details: `${isActive ? 'Enabled' : 'Disabled'} account for ${store.users[idx].name}.`,
      ipAddress: actor.ipAddress,
      createdAt: new Date().toISOString(),
    });
    writeLocalStore(store);
    return toPublicUser(store.users[idx], deptMap);
  },

  async resetUserPassword(
    id: string,
    newPassword: string,
    actor: { id: string; name: string; role: string; ipAddress: string }
  ): Promise<void> {
    const passwordHash = await bcrypt.hash(newPassword, 12);
    if (isMongoMode()) {
      const updated = await UserModel.findOneAndUpdate(
        { _id: id, hotelId: env.HOTEL_ID },
        { $set: { passwordHash } }
      );
      if (!updated) {
        throw Object.assign(new Error('Staff member not found.'), { statusCode: 404 });
      }
      await this.recordAudit({
        actorId: actor.id,
        actorName: actor.name,
        actorRole: actor.role,
        action: 'STAFF_PASSWORD_RESET',
        resource: 'User',
        resourceId: id,
        details: `Administrator reset password for ${updated.name}.`,
        ipAddress: actor.ipAddress,
      });
      return;
    }

    const store = readLocalStore();
    const idx = store.users.findIndex((u) => u.id === id && u.hotelId === env.HOTEL_ID);
    if (idx === -1) {
      throw Object.assign(new Error('Staff member not found.'), { statusCode: 404 });
    }
    store.users[idx].passwordHash = passwordHash;
    store.users[idx].updatedAt = new Date().toISOString();
    store.auditLogs.unshift({
      id: generateId(),
      hotelId: env.HOTEL_ID,
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action: 'STAFF_PASSWORD_RESET',
      resource: 'User',
      resourceId: id,
      details: `Administrator reset password for ${store.users[idx].name}.`,
      ipAddress: actor.ipAddress,
      createdAt: new Date().toISOString(),
    });
    writeLocalStore(store);
  },

  async changeOwnPassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
    ipAddress: string
  ): Promise<void> {
    if (isMongoMode()) {
      const user = await UserModel.findOne({ _id: userId, hotelId: env.HOTEL_ID });
      if (!user) {
        throw Object.assign(new Error('User not found.'), { statusCode: 404 });
      }
      const valid = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!valid) {
        throw Object.assign(new Error('Current password is incorrect.'), { statusCode: 400 });
      }
      user.passwordHash = await bcrypt.hash(newPassword, 12);
      await user.save();
      await this.recordAudit({
        actorId: userId,
        actorName: user.name,
        actorRole: user.role,
        action: 'PASSWORD_CHANGED',
        resource: 'Auth',
        resourceId: userId,
        details: 'User updated their own password.',
        ipAddress,
      });
      return;
    }

    const store = readLocalStore();
    const idx = store.users.findIndex((u) => u.id === userId && u.hotelId === env.HOTEL_ID);
    if (idx === -1) {
      throw Object.assign(new Error('User not found.'), { statusCode: 404 });
    }
    const valid = await bcrypt.compare(currentPassword, store.users[idx].passwordHash);
    if (!valid) {
      throw Object.assign(new Error('Current password is incorrect.'), { statusCode: 400 });
    }
    store.users[idx].passwordHash = await bcrypt.hash(newPassword, 12);
    store.users[idx].updatedAt = new Date().toISOString();
    store.auditLogs.unshift({
      id: generateId(),
      hotelId: env.HOTEL_ID,
      actorId: userId,
      actorName: store.users[idx].name,
      actorRole: store.users[idx].role,
      action: 'PASSWORD_CHANGED',
      resource: 'Auth',
      resourceId: userId,
      details: 'User updated their own password.',
      ipAddress,
      createdAt: new Date().toISOString(),
    });
    writeLocalStore(store);
  },

  async getSettings(): Promise<HotelSettingsDTO> {
    const fallback: HotelSettingsDTO = {
      hotelId: env.HOTEL_ID,
      hotelName: 'Grandeur Hotel & Kitchen',
      legalName: 'Grandeur Hospitality Pvt. Ltd.',
      address: '',
      phone: '',
      email: '',
      gstNumber: '',
      currency: 'INR',
      currencySymbol: '₹',
      taxRatePercent: 5,
      serviceChargePercent: 0,
      roundOffEnabled: true,
      receiptFooter: 'Thank you for dining with us.',
      timezone: 'Asia/Kolkata',
      updatedAt: new Date().toISOString(),
    };

    if (isMongoMode()) {
      const doc = await HotelSettingsModel.findOne({ hotelId: env.HOTEL_ID }).lean();
      if (!doc) return fallback;
      return {
        hotelId: doc.hotelId,
        hotelName: doc.hotelName,
        legalName: doc.legalName || '',
        address: doc.address || '',
        phone: doc.phone || '',
        email: doc.email || '',
        gstNumber: doc.gstNumber || '',
        currency: doc.currency || 'INR',
        currencySymbol: doc.currencySymbol || '₹',
        taxRatePercent: Number(doc.taxRatePercent ?? 5),
        serviceChargePercent: Number(doc.serviceChargePercent ?? 0),
        roundOffEnabled: Boolean(doc.roundOffEnabled),
        receiptFooter: doc.receiptFooter || '',
        timezone: doc.timezone || 'Asia/Kolkata',
        updatedAt: new Date(doc.updatedAt).toISOString(),
      };
    }

    const store = readLocalStore();
    return store.settings || fallback;
  },

  async updateSettings(
    input: Partial<Omit<HotelSettingsDTO, 'hotelId' | 'updatedAt'>>,
    actor: { id: string; name: string; role: string; ipAddress: string }
  ): Promise<HotelSettingsDTO> {
    const current = await this.getSettings();
    const merged: HotelSettingsDTO = {
      ...current,
      ...input,
      hotelId: env.HOTEL_ID,
      updatedAt: new Date().toISOString(),
    };

    if (isMongoMode()) {
      const doc = await HotelSettingsModel.findOneAndUpdate(
        { hotelId: env.HOTEL_ID },
        { ...merged, updatedBy: actor.id },
        { upsert: true, new: true }
      ).lean();

      await this.recordAudit({
        actorId: actor.id,
        actorName: actor.name,
        actorRole: actor.role,
        action: 'SETTINGS_UPDATED',
        resource: 'HotelSettings',
        resourceId: env.HOTEL_ID,
        details: `Updated hotel profile and tax configuration (GST ${merged.taxRatePercent}%, Service Charge ${merged.serviceChargePercent}%).`,
        ipAddress: actor.ipAddress,
      });

      return {
        ...merged,
        updatedAt: doc ? new Date(doc.updatedAt).toISOString() : merged.updatedAt,
      };
    }

    const store = readLocalStore();
    store.settings = merged;
    store.auditLogs.unshift({
      id: generateId(),
      hotelId: env.HOTEL_ID,
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action: 'SETTINGS_UPDATED',
      resource: 'HotelSettings',
      resourceId: env.HOTEL_ID,
      details: `Updated hotel profile and tax configuration (GST ${merged.taxRatePercent}%, Service Charge ${merged.serviceChargePercent}%).`,
      ipAddress: actor.ipAddress,
      createdAt: new Date().toISOString(),
    });
    writeLocalStore(store);
    return merged;
  },

  async listKitchenDepartments(): Promise<KitchenDepartmentDTO[]> {
    if (isMongoMode()) {
      const docs = await KitchenDepartmentModel.find({ hotelId: env.HOTEL_ID })
        .sort({ name: 1 })
        .lean();
      return docs.map((d) => ({
        id: String(d._id),
        hotelId: d.hotelId,
        name: d.name,
        code: d.code,
        printerName: d.printerName,
        isActive: d.isActive,
      }));
    }
    const store = readLocalStore();
    return store.departments;
  },

  async listCategories(): Promise<CategoryDTO[]> {
    if (isMongoMode()) {
      const docs = await CategoryModel.find({ hotelId: env.HOTEL_ID })
        .sort({ sortOrder: 1 })
        .lean();
      return docs.map((c) => ({
        id: String(c._id),
        hotelId: c.hotelId,
        name: c.name,
        slug: c.slug,
        sortOrder: c.sortOrder,
        isActive: c.isActive,
      }));
    }
    const store = readLocalStore();
    return store.categories;
  },

  async recordAudit(entry: Omit<AuditLogDTO, 'id' | 'hotelId' | 'createdAt'>): Promise<void> {
    if (isMongoMode()) {
      await AuditLogModel.create({
        hotelId: env.HOTEL_ID,
        ...entry,
      });
      return;
    }
    const store = readLocalStore();
    store.auditLogs.unshift({
      id: generateId(),
      hotelId: env.HOTEL_ID,
      ...entry,
      createdAt: new Date().toISOString(),
    });
    store.auditLogs = store.auditLogs.slice(0, 500);
    writeLocalStore(store);
  },

  async listAuditLogs(filters?: { action?: string; search?: string; limit?: number }): Promise<AuditLogDTO[]> {
    const limit = Math.min(filters?.limit || 100, 250);
    let logs: AuditLogDTO[];
    if (isMongoMode()) {
      const query: Record<string, unknown> = { hotelId: env.HOTEL_ID };
      if (filters?.action && filters.action !== 'ALL') {
        query.action = filters.action;
      }
      const docs = await AuditLogModel.find(query).sort({ createdAt: -1 }).limit(limit).lean();
      logs = docs.map((d) => ({
        id: String(d._id),
        hotelId: d.hotelId,
        actorId: d.actorId ? String(d.actorId) : null,
        actorName: d.actorName,
        actorRole: d.actorRole,
        action: d.action,
        resource: d.resource,
        resourceId: d.resourceId ? String(d.resourceId) : null,
        details: d.details,
        ipAddress: d.ipAddress,
        createdAt: new Date(d.createdAt).toISOString(),
      }));
    } else {
      const store = readLocalStore();
      logs = store.auditLogs.filter((l) => l.hotelId === env.HOTEL_ID);
      if (filters?.action && filters.action !== 'ALL') {
        logs = logs.filter((l) => l.action === filters.action);
      }
      logs = logs.slice(0, limit);
    }

    if (filters?.search) {
      const q = filters.search.trim().toLowerCase();
      logs = logs.filter(
        (l) =>
          l.actorName.toLowerCase().includes(q) ||
          l.action.toLowerCase().includes(q) ||
          l.details.toLowerCase().includes(q)
      );
    }
    return logs;
  },

  async getDashboardSummary() {
    const [users, departments, categories, settings, recentLogs] = await Promise.all([
      this.listUsers(),
      this.listKitchenDepartments(),
      this.listCategories(),
      this.getSettings(),
      this.listAuditLogs({ limit: 8 }),
    ]);

    const roleBreakdown = users.reduce<Record<string, number>>((acc, u) => {
      acc[u.role] = (acc[u.role] || 0) + 1;
      return acc;
    }, {});

    let orderMetrics = {
      todayGrossSales: 0,
      todayNetSales: 0,
      totalOrders: 0,
      pendingOrders: 0,
      completedOrders: 0,
      cancelledOrders: 0,
      totalExpenses: 0,
      activeTables: 0,
      occupiedTables: 0,
    };

    if (isMongoMode()) {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);

      const [orders, expenses, tables, payments] = await Promise.all([
        OrderModel.find({ hotelId: env.HOTEL_ID, createdAt: { $gte: startOfDay } }).lean(),
        ExpenseModel.find({ hotelId: env.HOTEL_ID, expenseDate: { $gte: startOfDay } }).lean(),
        TableModel.find({ hotelId: env.HOTEL_ID, isActive: true }).lean(),
        PaymentModel.find({
          hotelId: env.HOTEL_ID,
          status: 'PAID',
          createdAt: { $gte: startOfDay },
        }).lean(),
      ]);

      orderMetrics = {
        todayGrossSales: payments.reduce((sum, p) => sum + Number(p.amount || 0), 0),
        todayNetSales: orders
          .filter((o) => o.orderStatus !== 'CANCELLED')
          .reduce((sum, o) => sum + Number(o.subtotal || 0) - Number(o.discount || 0), 0),
        totalOrders: orders.length,
        pendingOrders: orders.filter(
          (o) => !['COMPLETED', 'CANCELLED'].includes(o.orderStatus)
        ).length,
        completedOrders: orders.filter((o) => o.orderStatus === 'COMPLETED').length,
        cancelledOrders: orders.filter((o) => o.orderStatus === 'CANCELLED').length,
        totalExpenses: expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0),
        activeTables: tables.length,
        occupiedTables: tables.filter((t) => t.status === 'OCCUPIED').length,
      };
    }

    return {
      hotelName: settings.hotelName,
      currencySymbol: settings.currencySymbol,
      taxRatePercent: settings.taxRatePercent,
      serviceChargePercent: settings.serviceChargePercent,
      staffStats: {
        total: users.length,
        active: users.filter((u) => u.isActive).length,
        inactive: users.filter((u) => !u.isActive).length,
        byRole: roleBreakdown,
      },
      catalogStats: {
        kitchenDepartments: departments.length,
        categories: categories.length,
      },
      operations: orderMetrics,
      departments,
      categories,
      recentLogs,
    };
  },
};
