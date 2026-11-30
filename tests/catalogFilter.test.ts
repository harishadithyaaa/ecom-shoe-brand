import assert from 'node:assert/strict';
import test from 'node:test';
import { filterAndSortCatalog } from '../src/domain/catalogFilter.ts';
import { getInitialCatalog } from '../src/domain/inventory.ts';
import { LastShape, ShoeCategory } from '../src/types/shop.ts';

test('Category and Last filtering isolates matching silhouettes', () => {
  const catalog = getInitialCatalog();
  const oxfords = filterAndSortCatalog(catalog, {
    category: ShoeCategory.OXFORD,
    lastFilter: 'ALL',
    searchQuery: '',
    sortBy: 'featured',
  });

  assert.equal(oxfords.length, 1);
  assert.equal(oxfords[0].id, 'mayfair-cap-toe-oxford');

  const last341 = filterAndSortCatalog(catalog, {
    category: ShoeCategory.ALL,
    lastFilter: LastShape.LAST_341,
    searchQuery: '',
    sortBy: 'featured',
  });
  assert.equal(last341.length, 2);
});

test('Case-insensitive search matches tannery and leather variant names', () => {
  const catalog = getInitialCatalog();
  const matches = filterAndSortCatalog(catalog, {
    category: ShoeCategory.ALL,
    lastFilter: 'ALL',
    searchQuery: '  oxblood ',
    sortBy: 'featured',
  });

  assert.equal(matches.length, 1);
  assert.equal(matches[0].id, 'savile-double-monk');
});

test('Deterministic price sorting orders ascending and descending correctly', () => {
  const catalog = getInitialCatalog();
  const asc = filterAndSortCatalog(catalog, {
    category: ShoeCategory.ALL,
    lastFilter: 'ALL',
    searchQuery: '',
    sortBy: 'price-asc',
  });
  for (let i = 1; i < asc.length; i++) {
    assert.ok(asc[i].priceUsd >= asc[i - 1].priceUsd);
  }

  const desc = filterAndSortCatalog(catalog, {
    category: ShoeCategory.ALL,
    lastFilter: 'ALL',
    searchQuery: '',
    sortBy: 'price-desc',
  });
  for (let i = 1; i < desc.length; i++) {
    assert.ok(desc[i].priceUsd <= desc[i - 1].priceUsd);
  }
});
