/** Back-office analytics. Matches backend dto/api/StatsDtos.java. */
export interface Kpi {
  current: number;
  previous: number;
  /** Percent change against previous; null when previous is zero. */
  change: number | null;
}

export interface MonthPoint {
  month: string;
  revenue: number;
  spend: number;
  profit: number;
  orders: number;
}

export interface DayPoint {
  day: number;
  current: number | null;
  previous: number | null;
  currentTotal: number | null;
  previousTotal: number | null;
}

export interface Slice {
  name: string;
  value: number;
  count: number;
}

export interface TopProduct {
  productId: number;
  name: string;
  imageUrl?: string | null;
  quantity: number;
  revenue: number;
}

export interface StatsOverview {
  month: string;
  previousMonth: string;
  monthToDate: boolean;
  revenue: Kpi;
  spend: Kpi;
  profit: Kpi;
  orders: Kpi;
  averageOrder: Kpi;
  newCustomers: Kpi;
  margin: number | null;
  months: MonthPoint[];
  days: DayPoint[];
  categories: Slice[];
  suppliers: Slice[];
  topProducts: TopProduct[];
  statuses: Slice[];
  paymentMethods: Slice[];
  weekdays: Slice[];
}
