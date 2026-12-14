export interface IOverallSales {
  totalSalesAmount: number;
  totalUnits: number;
  numberOfOrders: number;
}

export interface ITopProduct {
  _id: string;
  name: string;
  revenue: number;
  quantitySold: number;
}

export interface ITopUser {
  _id: string;
  name: string;
  email: string;
  totalSpent: number;
  totalQuantity: number;
  totalPurchases: number;
}

export interface IMonthlySales {
  _id: { year: number; month: number };
  totalRevenue: number;
  totalQuantity: number;
  totalPurchases: number;
}

export interface ISalesReport {
  overallSales: IOverallSales[];
  topProducts: ITopProduct[];
  topUsers: ITopUser[];
  monthlySales: IMonthlySales[];
}

export interface IDateRange {
  startDate: string;
  endDate: string;
}
