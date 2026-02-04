
export interface Brand {
  id: string;
  name: string;
  user_id?: string;
}

export interface Model {
  id: string;
  brandId: string;
  name: string;
  colorHex?: string;
  user_id?: string;
}

export interface InventoryItem {
  imei: string;
  brandId: string;
  modelId: string;
  colorHex?: string;
  purchaseDate: string;
  status: 'In Stock' | 'Sold';
  saleDate?: string;
  user_id?: string;
}

export interface PurchaseRecord {
  id: string;
  date: string;
  brandId: string;
  modelId: string;
  colorHex: string;
  imeis: string[];
  user_id?: string;
}

export interface SaleRecord {
  id: string;
  date: string;
  imei: string;
  user_id?: string;
}

export type ViewType = 'dashboard' | 'stock' | 'transactions' | 'config' | 'history';
