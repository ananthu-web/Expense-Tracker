export interface Txn {
  _id: string;
  type: 'Expense' | 'Income';
  amount: number;
  category: string;
  date: string;
  notes?: string;
}

export interface Insight {
  id: number;
  type: 'danger' | 'success' | 'warning' | 'info';
  icon: string;
  title: string;
  message: string;
}

export interface Summary {
  summary: { income: number; expense: number; balance: number };
  availableMonths: string[];
  pieChartData: { name: string; value: number }[];
  trendData: { month: string; Income: number; Expense: number }[];
}
