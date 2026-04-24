export enum RepairStatus {
  PENDING = 'pending',
  DIAGNOSING = 'diagnosing',
  IN_PROGRESS = 'in_progress',
  AWAITING_PARTS = 'awaiting_parts',
  FIXED = 'fixed',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
}

export enum InvoiceStatus {
  DRAFT = 'draft',
  SENT = 'sent',
  PAID = 'paid',
  CANCELLED = 'cancelled',
}

export enum UserRole {
  ADMIN = 'admin',
  TECHNICIAN = 'technician',
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  createdAt: any;
}

export interface Client {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone: string;
  address?: string;
  createdAt: any;
  updatedAt: any;
}

export interface Repair {
  id: string;
  clientId: string;
  deviceModel: string;
  problemDescription: string;
  status: RepairStatus;
  estimatedPrice?: number;
  actualPrice?: number;
  technicianId?: string;
  createdAt: any;
  updatedAt: any;
}

export interface Invoice {
  id: string;
  repairId: string;
  clientId: string;
  amount: number;
  status: InvoiceStatus;
  invoiceNumber: string;
  createdAt: any;
  dueDate?: any;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  }
}
