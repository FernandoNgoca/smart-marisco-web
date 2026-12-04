import { Auditable } from "./audit";
import { Client } from "./client";
import { Product, Unit } from "./product";

export enum SaleStatus {
  COMPLETED = 'COMPLETED',
  CANCELED = 'CANCELED',
  ORDERS = 'ORDERS'
}

/** Pagamento enviado ao finalizar uma venda ou concluir um pedido. */
export interface Payment {
  /** Código da forma de pagamento (ver PaymentMethodService). */
  paymentMethod: string;
  paymentReference?: string;
  amountReceived?: number;
}

export interface Sale extends Auditable {
  version?: number;
  /** Desconto do Gerente: pedido (tipo, valor, motivo) e o que a API guardou (subtotal e valor). */
  discountType?: 'PERCENT' | 'AMOUNT';
  discountValue?: number;
  discountReason?: string | null;
  discountAmount?: number | null;
  subtotalValue?: number | null;
  /** Quem alterou por último: num pedido cancelado ou concluído, quem o fez. */
  updatedBy?: string | null;
  paymentMethod?: string | null;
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
