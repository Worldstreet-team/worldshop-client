import { api } from '@/shared/lib/api';
import type { ApiResponse } from '@/shared/types/common.types';
import { billingInterval } from '@/features/stores/model';

export type PlanKind = 'STORE' | 'MALL';

export interface AdminPlan {
  id: string;
  code: string;
  name: string;
  kind: PlanKind;
  amountMinor: number;
  currency: string;
  intervalMonths: number | null;
  intervalDays: number;
  graceDays: number;
  listingLimit: number | null;
  substoreLimit: number | null;
  perks: string[];
  isActive: boolean;
  sortOrder: number;
  isDefault: boolean;
  subscribers: { active: number; grace: number; pending: number; other: number };
  updatedAt: string;
}

export type AdminPlanInput = Pick<
  AdminPlan,
  | 'name'
  | 'amountMinor'
  | 'intervalMonths'
  | 'intervalDays'
  | 'graceDays'
  | 'listingLimit'
  | 'substoreLimit'
  | 'perks'
  | 'isActive'
  | 'sortOrder'
>;

export type AdminPlanCreateInput = AdminPlanInput & { code: string; kind: PlanKind };

export interface RevenueMonth {
  month: string;
  storeMinor: number;
  mallMinor: number;
  walletMinor: number;
  creditMinor: number;
  payments: number;
}

export interface RevenuePayment {
  id: string;
  kind: PlanKind;
  name: string;
  slug: string | null;
  plan: string;
  amountMinor: number;
  walletMinor: number;
  creditMinor: number;
  status: 'PAID' | 'FAILED';
  failureCode: string | null;
  attempts: number;
  periodStart: string;
  periodEnd: string;
  at: string;
}

export interface AdminRevenue {
  currency: string;
  totals: {
    allTimeMinor: number;
    allTimeWalletMinor: number;
    allTimeCreditMinor: number;
    allTimePayments: number;
    thisMonthMinor: number;
    lastMonthMinor: number;
    monthlyRecurringMinor: number;
    failedLast30Days: number;
  };
  subscriptions: {
    stores: Record<string, number>;
    malls: Record<string, number>;
  };
  series: RevenueMonth[];
  recent: RevenuePayment[];
}

export const adminBillingService = {
  getPlans: async (): Promise<AdminPlan[]> => {
    const res = await api.get<ApiResponse<AdminPlan[]>>('/admin/billing/plans');
    return res.data;
  },

  createPlan: async (input: AdminPlanCreateInput): Promise<AdminPlan> => {
    const res = await api.post<ApiResponse<AdminPlan>>('/admin/billing/plans', input);
    return res.data;
  },

  updatePlan: async (id: string, input: Partial<AdminPlanInput>): Promise<AdminPlan> => {
    const res = await api.patch<ApiResponse<AdminPlan>>(`/admin/billing/plans/${id}`, input);
    return res.data;
  },

  getRevenue: async (months = 12): Promise<AdminRevenue> => {
    const res = await api.get<ApiResponse<AdminRevenue>>('/admin/billing/revenue', { months });
    return res.data;
  },
};

export function usd(minor: number): string {
  const dollars = minor / 100;
  return dollars.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: Number.isInteger(dollars) ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

export const intervalLabel = billingInterval;
