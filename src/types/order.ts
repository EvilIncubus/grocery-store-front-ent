import type { OrderStatus } from "./common";

export interface OrderItem {
  productId: number;
  productName: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  imageUrl?: string | null;
}

export interface Order {
  id: number;
  userId: number;
  addressId: number;
  status: OrderStatus;
  totalPrice: number;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface Address {
  id: number;
  city: string;
  street: string;
  houseNumber: string;
  apartment?: string;
  postalCode: string;
}

export interface CreateOrderRequest {
  addressId: number;
}

export interface AddressRequest {
  city: string;
  street: string;
  houseNumber: string;
  apartment?: string;
  postalCode: string;
}

export interface OrderStatusRequest {
  status: OrderStatus;
}
