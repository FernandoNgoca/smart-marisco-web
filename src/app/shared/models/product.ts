import { Auditable } from "./audit";
import { Species } from "./species";

export interface Product extends Auditable {
  name: string,
  description: string,
  price: number,
  salePrice: number,
  speciesId: number;
  unit?: Unit,
  unitId: number;
  species?: Species,
  code?: string,
  image?:string,
  hasStock?: boolean,
  stockQuantity?: number,
  /** Stock mínimo de alerta na unidade do produto; null usa DEFAULT_MIN_STOCK. */
  minStock?: number | null
}

export interface PagedProducts {
  _embedded?: {
    products: Product[];
  };
  page?: {
    size: number;
    totalElements: number;
    totalPages: number;
    number: number;
  };
}

export interface Unit extends Auditable {
  name: string,
  symbol: string,
  description: string
}

export interface PagedUnits {
  _embedded?: {
    units: Unit[];
  };
  page?: {
    size: number;
    totalElements: number;
    totalPages: number;
    number: number;
  };
}
/** Stock mínimo de alerta dos produtos que não definem o seu (o mesmo valor da API). */
export const DEFAULT_MIN_STOCK = 5;

export function minStockOf(product?: { minStock?: number | null } | null): number {
  return product?.minStock ?? DEFAULT_MIN_STOCK;
}
