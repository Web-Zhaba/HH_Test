export interface Contragent {
  id: number;
  name: string;
  phone: string;
}

export interface Warehouse {
  id: number;
  name: string;
}

export interface Paybox {
  id: number;
  name: string;
}

export interface Organization {
  id: number;
  short_name: string;
}

export interface PriceType {
  id: number;
  name: string;
}

export interface Product {
  id: number;
  name: string;
  price?: number;
}

export interface OrderItem {
  nomenclature: number;
  price: number;
  quantity: number;
  unit?: number;
  discount?: number;
  sum_discounted?: number;
}

export interface OrderPayload {
  priority: number;
  dated: number;
  operation: string;
  tax_included: boolean;
  tax_active: boolean;
  goods: OrderItem[];
  settings: Record<string, any>;
  warehouse: number;
  contragent: number;
  paybox: number;
  organization: number;
  price_type?: number;
}
