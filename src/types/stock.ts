/** Purchasing and waste. Matches backend dto/api/StockDtos. */
export type Urgency = "OUT" | "CRITICAL" | "LOW" | "OK";

export interface RestockSuggestion {
  productId: number;
  productName: string;
  imageUrl?: string | null;
  vendorId: number;
  vendorName: string;
  soldLast28Days: number;
  dailySales: number;
  inStock: number;
  onOrder: number;
  daysLeft: number | null;
  urgency: Urgency;
  suggestedQuantity: number;
  unitCost: number;
  estimatedCost: number;
}

export interface PurchaseLine {
  productId: number;
  quantity: number;
  unitCost?: number;
}

export interface PurchaseOrderRequest {
  expectedDate?: string;
  lines: PurchaseLine[];
}

export interface ReceiveRequest {
  quantity?: number;
  expirationDate?: string;
}

export interface ExpiringBatch {
  batchId: number;
  productId: number;
  productName: string;
  imageUrl?: string | null;
  quantity: number;
  expirationDate: string;
  daysLeft: number;
  costValue: number;
  retailValue: number;
  dealPercent: number | null;
}

export interface WasteMonth {
  month: string;
  units: number;
  cost: number;
}

export interface ExpiryReport {
  expiringSoon: ExpiringBatch[];
  expired: ExpiringBatch[];
  atRiskCost: number;
  expiredCost: number;
  wasteThisMonth: number;
  wasteUnitsThisMonth: number;
  wasteByMonth: WasteMonth[];
  recentlyWrittenOff: ExpiringBatch[];
}

export interface WriteOffResult {
  batches: number;
  units: number;
  cost: number;
}
