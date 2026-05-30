export type Role = 'admin' | 'staff';
export type TabKey = 'stations' | 'inventory' | 'reports' | 'settings';
export type StationStatus = 'idle' | 'running' | 'paused' | 'alarm';
export type BillingMode = 'ceilMinute' | 'exactSeconds' | 'completedMinutes';
export type ReportRange = 'today' | 'week' | 'month' | 'all';

export type UserProfile = {
  id: string;
  name: string;
  email: string;
  role: Role;
};

export type Station = {
  id: string;
  number: number;
  name: string;
  category: string;
  ratePerHour: number;
  includedControllers: number;
  extraControllerRate: number;
  status: StationStatus;
  activeSessionId?: string;
  imageKey: string;
  photoUri?: string;
};

export type CustomerTier = 'regular' | 'silver' | 'gold';

export type Customer = {
  id: string;
  name: string;
  phone?: string;
  tier: CustomerTier;
  wallet: number;
  points: number;
};

export type InventoryItem = {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  alertAt: number;
  imageKey: string;
  photoUri?: string;
};

export type SessionItem = {
  id: string;
  inventoryId?: string;
  name: string;
  price: number;
  quantity: number;
  custom?: boolean;
};

export type Session = {
  id: string;
  stationId: string;
  stationName: string;
  ratePerHour: number;
  includedControllers: number;
  extraControllerRate: number;
  controllers: number;
  customerId?: string;
  startedAt: number;
  endedAt?: number;
  lastResumedAt: number;
  accumulatedMs: number;
  status: Exclude<StationStatus, 'idle'> | 'closed';
  limitMinutes: number | null;
  alarmedAt?: number;
  alarmSilenced?: boolean;
  /** Set when staff resumes after time-over; billing/timer run until stop. */
  overtime?: boolean;
  items: SessionItem[];
  payment?: {
    cash: number;
    wallet: number;
    discount: number;
    total: number;
  };
};

export type Expense = {
  id: string;
  note: string;
  category?: string;
  amount: number;
  createdAt: number;
};

export type BusinessSettings = {
  currency: 'NPR';
  silverDiscount: number;
  goldDiscount: number;
  loyaltyPerNpr: number;
  billingMode: BillingMode;
  bulkHoursRequired: number;
  bulkFreeHours: number;
  bulkSpendAmount: number;
  bulkDiscountAmount: number;
};

export type BusinessData = {
  businessId: string;
  stations: Record<string, Station>;
  sessions: Record<string, Session>;
  customers: Record<string, Customer>;
  inventory: Record<string, InventoryItem>;
  expenses: Record<string, Expense>;
  users: Record<string, UserProfile>;
  /** Normalized email → password for approved users (set by admin or self-registration). */
  credentials?: Record<string, string>;
  settings: BusinessSettings;
  auditLogs: Record<string, { id: string; message: string; createdAt: number }>;
};
