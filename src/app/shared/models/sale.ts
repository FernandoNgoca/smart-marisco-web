import { Auditable } from "./audit";
import { Client } from "./client";
import { Product, Unit } from "./product";

export enum SaleStatus {
  COMPLETED = 'COMPLETED',
  CANCELED = 'CANCELED',
  ORDERS = 'ORDERS'
}

export enum PaymentMethod {
  CASH = 'CASH',
  MPESA = 'MPESA',
  EMOLA = 'EMOLA',
  CARD = 'CARD',
  TRANSFER = 'TRANSFER'
}

export const PAYMENT_METHODS: { value: PaymentMethod; label: string; icon: string }[] = [
  { value: PaymentMethod.CASH, label: 'Numerário', icon: 'fa-money-bill-wave' },
  { value: PaymentMethod.MPESA, label: 'M-Pesa', icon: 'fa-mobile-screen' },
  { value: PaymentMethod.EMOLA, label: 'e-Mola', icon: 'fa-mobile-screen-button' },
  { value: PaymentMethod.CARD, label: 'Cartão / POS', icon: 'fa-credit-card' },
  { value: PaymentMethod.TRANSFER, label: 'Transferência', icon: 'fa-building-columns' }
];

/** Pagamento enviado ao finalizar uma venda ou concluir um pedido. */
export interface Payment {
  paymentMethod: PaymentMethod;
  paymentReference?: string;
  amountReceived?: number;
}

export interface Sale extends Auditable {
  version?: number;
  /** Quem alterou por último: num pedido cancelado ou concluído, quem o fez. */
  updatedBy?: string | null;
  paymentMethod?: PaymentMethod | null;
  paymentReference?: string | null;
  amountReceived?: number | null;
  changeGiven?: number | null;
  orderRecord?: boolean;
  stockDeducted?: boolean;
  completedDate?: string;
  clientId?: number;
  client?: Client
  totalValue: number;
  saleStatus: SaleStatus;
}

export interface SaleItem extends Auditable {
  saleId?: number;
  sale?: Sale;
  productId: number;
  product: Product;
  quantity: number;
  subTotal?: number;
  unitPrice?: number | null;
}

export interface PagedSales {
  _embedded?: {
    sales: Sale[];
  };
  page?: {
    size: number;
    totalElements: number;
    totalPages: number;
    number: number;
  };
}

export interface PagedSaleItems {
  _embedded?: {
    saleItems: SaleItem[];
  };
  page?: {
    size: number;
    totalElements: number;
    totalPages: number;
    number: number;
  };
}

export interface SaleRequest {
  sale: Sale;
  items: SaleItem[];
}
