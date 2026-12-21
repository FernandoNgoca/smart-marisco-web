import { Product } from '@app/shared/models/product';
import { Auditable } from './audit';
import { Stock } from './stock';

export enum MovementType {
  ENTRY = 'ENTRY',
  EXIT = 'EXIT'
}

export const MovementTypeLabel: { [key in MovementType]: string } = {
  [MovementType.ENTRY]: 'Entrada',
  [MovementType.EXIT]: 'Saída'
};

export enum AdjustmentReason {
  BREAKAGE = 'BREAKAGE',
  SPOILAGE = 'SPOILAGE',
  INTERNAL_USE = 'INTERNAL_USE',
  COUNT = 'COUNT'
}

export const ADJUSTMENT_REASONS: { value: AdjustmentReason; label: string; hint: string }[] = [
  { value: AdjustmentReason.BREAKAGE, label: 'Quebra de peso / descongelamento', hint: 'Peso perdido ao descongelar, escorrer ou limpar.' },
  { value: AdjustmentReason.SPOILAGE, label: 'Produto estragado', hint: 'Produto que já não pode ser vendido.' },
  { value: AdjustmentReason.INTERNAL_USE, label: 'Consumo interno', hint: 'Produto usado pela casa, sem venda.' },
  { value: AdjustmentReason.COUNT, label: 'Acerto de contagem', hint: 'Indique o que contou; o sistema acerta a diferença.' }
];

export interface StockAdjustment {
  stockId: number;
  reason: AdjustmentReason;
  quantity?: number;
  countedQuantity?: number;
  note?: string;
}

export interface StockMovement extends Auditable{
  stock?: Stock;
  stockId: number;
  description?: string;
  reason?: AdjustmentReason | null;
  createdBy?: string;
  quantity: number;
  type: MovementType;
}

export interface PagedStockMovement {
  _embedded?: {
    StockMovement: StockMovement[];
  };
  page?: {
    size: number;
    totalElements: number;
    totalPages: number;
    number: number;
  };
  _links?: any;
}

export interface StockHistory {
  items: StockMovement[];
  totalElements: number;
  movements: number;
  entries: number;
  exits: number;
}
