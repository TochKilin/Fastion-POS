export interface Variant {
  size: string;
  color: string;
  sku: string;
  barcode: string;
  stock: number;
}
export interface Product {
  id: string;
  name: string;
  category: string;
  sku: string;
  barcode: string;
  liveCode: string;
  cost: number;
  price: number;
  stock: number;
  reserved: number;
  image: string;
  variants: Variant[];
}
export interface Customer {
  id: string;
  name: string;
  phone: string;
  address: string;
  orders: number;
  blacklisted: boolean;
}
export type OrderStatus =
  'Pending' | 'Confirmed' | 'Paid' | 'Packed' | 'Shipped' | 'Delivered' | 'Cancelled' | 'Returned';
export interface Order {
  id: string;
  customer: string;
  date: string;
  total: number;
  status: OrderStatus;
  channel: string;
  method: string;
  tracking?: string;
}
export interface LiveSession {
  id: string;
  title: string;
  viewers: number;
  orders: number;
  sales: number;
  status: string;
}
export interface ReviewItem {
  id: string;
  comment: string;
  reason: string;
}
export interface Movement {
  id: string;
  date: string;
  product: string;
  type: string;
  qty: number;
  note: string;
}
