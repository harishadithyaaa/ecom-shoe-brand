import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildSku,
  clampQuantity,
  getAvailableStock,
  getInitialCatalog,
  isValidUkSize,
  reserveCatalogStock,
} from '../src/domain/inventory.ts';
import { WidthFitting } from '../src/types/shop.ts';

test('Equivalence Partitioning: Valid and invalid UK shoe sizes', () => {
  assert.equal(isValidUkSize(5.5), true);
  assert.equal(isValidUkSize(8.5), true);
  assert.equal(isValidUkSize(13.0), true);

  assert.equal(isValidUkSize(5.0), false);
  assert.equal(isValidUkSize(13.5), false);
  assert.equal(isValidUkSize(8.3), false);
  assert.equal(isValidUkSize(Number.NaN), false);
});

test('Boundary Value Analysis: Quantity clamping against stock and line limits', () => {
  assert.equal(clampQuantity(0, 6), 1);
  assert.equal(clampQuantity(-4, 6), 1);
  assert.equal(clampQuantity(3, 6), 3);
  assert.equal(clampQuantity(9, 6), 6);
  assert.equal(clampQuantity(15, 25), 10);
  assert.equal(clampQuantity(1, 0), 0);
});

test('SKU construction encodes model prefix, leather, UK size, and width', () => {
  const catalog = getInitialCatalog();
  const oxford = catalog[0];
  const sku = buildSku(oxford, 'black-museum-calf', 8.5, WidthFitting.E_STANDARD);
  assert.equal(sku, 'HC-OXF-202-BLA-85E');
});

test('Atomic stock reservation succeeds when stock is sufficient and rolls back on shortage', () => {
  const catalog = getInitialCatalog();
  const initialStock = getAvailableStock(
    catalog,
    'mayfair-cap-toe-oxford',
    'black-museum-calf',
    9.5,
  );
  assert.equal(initialStock, 2);

  const failed = reserveCatalogStock(catalog, [
    {
      productId: 'mayfair-cap-toe-oxford',
      variantId: 'black-museum-calf',
      ukSize: 9.5,
      quantity: 3,
    },
  ]);
  assert.equal(failed.ok, false);
  assert.equal(
    getAvailableStock(failed.updatedCatalog, 'mayfair-cap-toe-oxford', 'black-museum-calf', 9.5),
    2,
  );

  const succeeded = reserveCatalogStock(catalog, [
    {
      productId: 'mayfair-cap-toe-oxford',
      variantId: 'black-museum-calf',
      ukSize: 9.5,
      quantity: 2,
    },
  ]);
  assert.equal(succeeded.ok, true);
  assert.equal(
    getAvailableStock(
      succeeded.updatedCatalog,
      'mayfair-cap-toe-oxford',
      'black-museum-calf',
      9.5,
    ),
    0,
  );
});
