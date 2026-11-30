import { LastShape, ShoeCategory, ShoeProduct, SortOption } from '../types/shop';

export interface CatalogFilterCriteria {
  category: ShoeCategory;
  lastFilter: LastShape | 'ALL';
  searchQuery: string;
  sortBy: SortOption;
  maxPriceUsd?: number;
}

export function filterAndSortCatalog(
  products: readonly ShoeProduct[],
  criteria: CatalogFilterCriteria,
): ShoeProduct[] {
  const query = criteria.searchQuery.trim().toLowerCase();

  const filtered = products.filter((product) => {
    if (criteria.category !== ShoeCategory.ALL && product.category !== criteria.category) {
      return false;
    }

    if (criteria.lastFilter !== 'ALL' && product.last !== criteria.lastFilter) {
      return false;
    }

    if (
      typeof criteria.maxPriceUsd === 'number' &&
      Number.isFinite(criteria.maxPriceUsd) &&
      product.priceUsd > criteria.maxPriceUsd
    ) {
      return false;
    }

    if (query) {
      const haystack = [
        product.name,
        product.subtitle,
        product.category,
        product.last,
        product.construction,
        ...product.variants.map((v) => `${v.name} ${v.tannery}`),
      ]
        .join(' ')
        .toLowerCase();

      if (!haystack.includes(query)) {
        return false;
      }
    }

    return true;
  });

  const sorted = [...filtered];
  switch (criteria.sortBy) {
    case 'price-asc':
      sorted.sort((a, b) => a.priceUsd - b.priceUsd || a.featuredRank - b.featuredRank);
      break;
    case 'price-desc':
      sorted.sort((a, b) => b.priceUsd - a.priceUsd || a.featuredRank - b.featuredRank);
      break;
    case 'name-asc':
      sorted.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case 'featured':
    default:
      sorted.sort((a, b) => a.featuredRank - b.featuredRank);
      break;
  }

  return sorted;
}
