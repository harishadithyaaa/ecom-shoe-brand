import { SHOE_CATALOG, UK_SIZES } from '../data/catalog';
import { ShoeProduct, WidthFitting } from '../types/shop';

export const MIN_UK_SIZE = 5.5;
export const MAX_UK_SIZE = 13.0;
export const MAX_QUANTITY_PER_LINE = 10;

export function isValidUkSize(size: number): boolean {
  if (!Number.isFinite(size)) {
    return false;
  }
  if (size < MIN_UK_SIZE || size > MAX_UK_SIZE) {
    return false;
  }
  const scaled = size * 2;
  return Math.abs(scaled - Math.round(scaled)) < 1e-9;
}

export function formatUkSizeKey(size: number): string {
  return size.toFixed(1);
}

export function buildSku(
  product: ShoeProduct,
  variantId: string,
  ukSize: number,
  width: WidthFitting,
): string {
  const widthCode = width.charAt(0).toUpperCase();
  const variantCode = variantId.slice(0, 3).toUpperCase();
  const sizeCode = formatUkSizeKey(ukSize).replace('.', '');
  return `${product.skuPrefix}-${variantCode}-${sizeCode}${widthCode}`;
}

export function getAvailableStock(
  catalog: readonly ShoeProduct[],
  productId: string,
  variantId: string,
  ukSize: number,
): number {
  if (!isValidUkSize(ukSize)) {
    return 0;
  }
  const product = catalog.find((item) => item.id === productId);
  if (!product) {
    return 0;
  }
  const variant = product.variants.find((v) => v.id === variantId);
  if (!variant) {
    return 0;
  }
  return Math.max(0, variant.stockBySize[formatUkSizeKey(ukSize)] ?? 0);
}

export function clampQuantity(requestedQty: number, availableStock: number): number {
  if (!Number.isFinite(requestedQty) || availableStock <= 0) {
    return 0;
  }
  const normalized = Math.floor(requestedQty);
  if (normalized < 1) {
    return 1;
  }
  return Math.min(normalized, availableStock, MAX_QUANTITY_PER_LINE);
}

export function findDefaultAvailableSize(
  product: ShoeProduct,
  variantId: string,
): number {
  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  if (!variant) {
    return UK_SIZES[5];
  }
  const preferred = 8.5;
  if ((variant.stockBySize[formatUkSizeKey(preferred)] ?? 0) > 0) {
    return preferred;
  }
  const firstInStock = UK_SIZES.find((size) => (variant.stockBySize[formatUkSizeKey(size)] ?? 0) > 0);
  return firstInStock ?? UK_SIZES[0];
}

export function reserveCatalogStock(
  catalog: readonly ShoeProduct[],
  allocations: ReadonlyArray<{ productId: string; variantId: string; ukSize: number; quantity: number }>,
): { ok: boolean; updatedCatalog: ShoeProduct[]; error?: string } {
  const cloned: ShoeProduct[] = catalog.map((product) => ({
    ...product,
    variants: product.variants.map((variant) => ({
      ...variant,
      stockBySize: { ...variant.stockBySize },
    })),
  }));

  for (const alloc of allocations) {
    if (!isValidUkSize(alloc.ukSize) || alloc.quantity <= 0 || !Number.isInteger(alloc.quantity)) {
      return {
        ok: false,
        updatedCatalog: [...catalog],
        error: 'Invalid size or quantity allocation.',
      };
    }
    const product = cloned.find((p) => p.id === alloc.productId);
    const variant = product?.variants.find((v) => v.id === alloc.variantId);
    if (!product || !variant) {
      return {
        ok: false,
        updatedCatalog: [...catalog],
        error: `Unknown product or leather variant: ${alloc.productId}.`,
      };
    }
    const key = formatUkSizeKey(alloc.ukSize);
    const current = variant.stockBySize[key] ?? 0;
    if (current < alloc.quantity) {
      return {
        ok: false,
        updatedCatalog: [...catalog],
        error: `Insufficient stock for ${product.name} (UK ${key}). Available: ${current}.`,
      };
    }
    variant.stockBySize[key] = current - alloc.quantity;
  }

  return { ok: true, updatedCatalog: cloned };
}

export function getInitialCatalog(): ShoeProduct[] {
  return SHOE_CATALOG.map((product) => ({
    ...product,
    variants: product.variants.map((variant) => ({
      ...variant,
      stockBySize: { ...variant.stockBySize },
    })),
  }));
}
