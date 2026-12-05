export interface User {
  name: string;
  email: string;
}

export type TransactionType = 'Income' | 'Expense';

export interface Transaction {
  _id: string;
  amount: number;
  type: TransactionType;
  category: string;
  date: string;
  notes?: string;
}

export interface Summary {
  income: number;
  expense: number;
  balance: number;
}

export interface Changes {
  incomeChange: number;
  expenseChange: number;
  balanceChange: number;
}

export interface PieSlice {
  name: string;
  value: number;
}

export interface TrendPoint {
  monthRaw: string;
  month: string;
  Income: number;
  Expense: number;
}

export interface AnalyticsData {
  summary: Summary | null;
  changes?: Changes;
  availableMonths: string[];
  pieChartData: PieSlice[];
  trendData: TrendPoint[];
  highestExpenseMonth?: { month: string; amount: number };
  currentMonthLabel: string;
}

export interface Insight {
  id: number;
  type: 'info' | 'danger' | 'success' | 'warning';
  icon: string;
  title: string;
  message: string;
}

export interface DayData {
  income: number;
  expense: number;
  count: number;
  transactions: Transaction[];
}

export type DailyMap = Record<string, DayData>;

/** Message extracted from an axios error, or a fallback. */
export function getErrorMessage(error: unknown, fallback: string): string {
  const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
  return message || fallback;
}
