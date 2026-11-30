import { useEffect, useMemo, useState } from 'react';
import { CartDrawer } from './components/CartDrawer';
import { CraftsmanshipSection } from './components/CraftsmanshipSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { OrderLookupModal } from './components/OrderLookupModal';
import { ProductGrid } from './components/ProductGrid';
import { ProductModal } from './components/ProductModal';
import { SizingGuideModal } from './components/SizingGuideModal';
import { filterAndSortCatalog } from './domain/catalogFilter';
import {
  clampQuantity,
  getAvailableStock,
  getInitialCatalog,
  reserveCatalogStock,
} from './domain/inventory';
import { transitionOrderStatus } from './domain/orderStateMachine';
import { calculateOrderPricing } from './domain/pricing';
import {
  CartItem,
  CheckoutFormInput,
  LastShape,
  OrderRecord,
  OrderStatus,
  PaymentMethod,
  ShippingTier,
  ShoeCategory,
  ShoeProduct,
  SortOption,
  WidthFitting,
} from './types/shop';

const STORAGE_CART_KEY = 'harrow_cord_bag_v1';
const STORAGE_ORDERS_KEY = 'harrow_cord_orders_v1';

function createInitialSampleOrder(): OrderRecord {
  const sampleItem: CartItem = {
    lineId: 'mayfair-cap-toe-oxford::black-museum-calf::8.5::E (Standard)::',
    productId: 'mayfair-cap-toe-oxford',
    productName: 'The Mayfair Cap-Toe Oxford',
    variantId: 'black-museum-calf',
    variantName: 'Black Museum Calf',
    ukSize: 8.5,
    width: WidthFitting.E_STANDARD,
    unitPriceUsd: 685,
    quantity: 1,
    imageUrl: '/src/assets/images/shoe_mayfair_oxford_1796019722831.jpg',
  };

  const pricing = calculateOrderPricing({
    items: [sampleItem],
    shippingTier: ShippingTier.STANDARD,
    includeCedarTrees: true,
    promoCode: '',
  });

  return {
    orderNumber: 'HC-1042',
    status: OrderStatus.CONFIRMED,
    createdAtIso: '2026-11-28T10:15:00.000Z',
    updatedAtIso: '2026-11-28T10:15:00.000Z',
    customerName: 'Arthur Pendelton',
    customerEmail: 'a.pendelton@example.com',
    shippingAddress: '14 Savile Row, London, W1S 3JN',
    shippingTier: ShippingTier.STANDARD,
    paymentMethod: PaymentMethod.CARD,
    items: [sampleItem],
    pricing,
    history: [
      {
        status: OrderStatus.CONFIRMED,
        timestampIso: '2026-11-28T10:15:00.000Z',
        note: 'Payment verified and assigned to Northampton finishing bench.',
      },
    ],
  };
}

function loadStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [catalog, setCatalog] = useState<ShoeProduct[]>(() => getInitialCatalog());
  const [cartItems, setCartItems] = useState<CartItem[]>(() =>
    loadStoredJson<CartItem[]>(STORAGE_CART_KEY, []),
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    loadStoredJson<OrderRecord[]>(STORAGE_ORDERS_KEY, [createInitialSampleOrder()]),
  );

  const [selectedCategory, setSelectedCategory] = useState<ShoeCategory>(ShoeCategory.ALL);
  const [selectedLast, setSelectedLast] = useState<LastShape | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const [shippingTier, setShippingTier] = useState<ShippingTier>(ShippingTier.STANDARD);
  const [includeCedarTrees, setIncludeCedarTrees] = useState<boolean>(false);
  const [promoCode, setPromoCode] = useState<string>('');

  const [activeProductId, setActiveProductId] = useState<string | null>(null);
  const [isBagOpen, setIsBagOpen] = useState<boolean>(false);
  const [isSizingOpen, setIsSizingOpen] = useState<boolean>(false);
  const [isOrderLookupOpen, setIsOrderLookupOpen] = useState<boolean>(false);
  const [focusedOrderNumber, setFocusedOrderNumber] = useState<string | undefined>(undefined);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cartItems));
    } catch {
      // Storage quota fallback
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(orders));
    } catch {
      // Storage quota fallback
    }
  }, [orders]);

  const filteredProducts = useMemo(
    () =>
      filterAndSortCatalog(catalog, {
        category: selectedCategory,
        lastFilter: selectedLast,
        searchQuery,
        sortBy,
      }),
    [catalog, selectedCategory, selectedLast, searchQuery, sortBy],
  );

  const activeProduct = useMemo(
    () => catalog.find((p) => p.id === activeProductId) ?? null,
    [catalog, activeProductId],
  );

  const pricing = useMemo(
    () =>
      calculateOrderPricing({
        items: cartItems,
        shippingTier,
        includeCedarTrees,
        promoCode,
      }),
    [cartItems, shippingTier, includeCedarTrees, promoCode],
  );

  const totalBagCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems],
  );

  const handleAddToBag = (incoming: CartItem) => {
    const maxStock = getAvailableStock(
      catalog,
      incoming.productId,
      incoming.variantId,
      incoming.ukSize,
    );

    setCartItems((prev) => {
      const existing = prev.find((item) => item.lineId === incoming.lineId);
      if (existing) {
        const nextQty = clampQuantity(existing.quantity + incoming.quantity, maxStock);
        return prev.map((item) =>
          item.lineId === incoming.lineId ? { ...item, quantity: nextQty } : item,
        );
      }
      const initialQty = clampQuantity(incoming.quantity, maxStock);
      if (initialQty <= 0) {
        return prev;
      }
      return [...prev, { ...incoming, quantity: initialQty }];
    });

    setActiveProductId(null);
    setIsBagOpen(true);
  };

  const handleUpdateQuantity = (lineId: string, nextQty: number) => {
    if (nextQty <= 0) {
      setCartItems((prev) => prev.filter((item) => item.lineId !== lineId));
      return;
    }

    setCartItems((prev) =>
      prev.map((item) => {
        if (item.lineId !== lineId) {
          return item;
        }
        const maxStock = getAvailableStock(
          catalog,
          item.productId,
          item.variantId,
          item.ukSize,
        );
        return {
          ...item,
          quantity: clampQuantity(nextQty, maxStock),
        };
      }),
    );
  };

  const handleRemoveItem = (lineId: string) => {
    setCartItems((prev) => prev.filter((item) => item.lineId !== lineId));
  };

  const handlePlaceOrder = (
    form: CheckoutFormInput,
  ): { ok: boolean; order?: OrderRecord; error?: string } => {
    const reservation = reserveCatalogStock(
      catalog,
      cartItems.map((item) => ({
        productId: item.productId,
        variantId: item.variantId,
        ukSize: item.ukSize,
        quantity: item.quantity,
      })),
    );

    if (!reservation.ok) {
      return { ok: false, error: reservation.error };
    }

    const nowIso = new Date().toISOString();
    const nextNumber = `HC-${1043 + orders.length}`;

    const draftOrder: OrderRecord = {
      orderNumber: nextNumber,
      status: OrderStatus.CHECKOUT_PENDING,
      createdAtIso: nowIso,
      updatedAtIso: nowIso,
      customerName: form.fullName.trim(),
      customerEmail: form.email.trim(),
      shippingAddress: `${form.streetAddress.trim()}, ${form.city.trim()}, ${form.postalCode.trim()}`,
      shippingTier,
      paymentMethod: form.paymentMethod,
      items: [...cartItems],
      pricing,
      history: [
        {
          status: OrderStatus.CHECKOUT_PENDING,
          timestampIso: nowIso,
          note: 'Order details submitted for verification.',
        },
      ],
    };

    const confirmed = transitionOrderStatus(
      draftOrder,
      OrderStatus.CONFIRMED,
      `Confirmed via ${form.paymentMethod}. Assigned to Northampton dispatch bench.`,
      nowIso,
    );

    if (!confirmed.ok) {
      return { ok: false, error: confirmed.error };
    }

    setCatalog(reservation.updatedCatalog);
    setOrders((prev) => [confirmed.order, ...prev]);
    setCartItems([]);
    setPromoCode('');
    setIncludeCedarTrees(false);

    return { ok: true, order: confirmed.order };
  };

  const handleAdvanceOrderStatus = (
    orderNumber: string,
    nextStatus: OrderStatus,
  ): { ok: boolean; error?: string } => {
    const target = orders.find((o) => o.orderNumber === orderNumber);
    if (!target) {
      return { ok: false, error: 'Order record not found.' };
    }

    const result = transitionOrderStatus(
      target,
      nextStatus,
      `Workshop status updated to ${nextStatus}.`,
    );

    if (!result.ok) {
      return { ok: false, error: result.error };
    }

    setOrders((prev) =>
      prev.map((o) => (o.orderNumber === orderNumber ? result.order : o)),
    );
    return { ok: true };
  };

  const handleResetFilters = () => {
    setSelectedCategory(ShoeCategory.ALL);
    setSelectedLast('ALL');
    setSearchQuery('');
    setSortBy('featured');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F5F2] text-[#1A1918]">
      <Header
        bagCount={totalBagCount}
        onOpenBag={() => setIsBagOpen(true)}
        onOpenOrderLookup={() => {
          setFocusedOrderNumber(orders[0]?.orderNumber);
          setIsOrderLookupOpen(true);
        }}
      />

      <main className="flex-1">
        <HeroSection onOpenSizingGuide={() => setIsSizingOpen(true)} />

        <ProductGrid
          products={filteredProducts}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          selectedLast={selectedLast}
          onSelectLast={setSelectedLast}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          sortBy={sortBy}
          onSortChange={setSortBy}
          onSelectProduct={(product) => setActiveProductId(product.id)}
          onOpenSizingGuide={() => setIsSizingOpen(true)}
          onResetFilters={handleResetFilters}
        />

        <CraftsmanshipSection />
      </main>

      <Footer
        onOpenOrderLookup={() => {
          setFocusedOrderNumber(orders[0]?.orderNumber);
          setIsOrderLookupOpen(true);
        }}
        onOpenSizingGuide={() => setIsSizingOpen(true)}
        onOpenBag={() => setIsBagOpen(true)}
      />

      <ProductModal
        product={activeProduct}
        onClose={() => setActiveProductId(null)}
        onAddToBag={handleAddToBag}
      />

      <CartDrawer
        isOpen={isBagOpen}
        onClose={() => setIsBagOpen(false)}
        items={cartItems}
        pricing={pricing}
        shippingTier={shippingTier}
        onChangeShippingTier={setShippingTier}
        includeCedarTrees={includeCedarTrees}
        onToggleCedarTrees={setIncludeCedarTrees}
        promoCode={promoCode}
        onApplyPromoCode={setPromoCode}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        getMaxStockForItem={(item) =>
          getAvailableStock(catalog, item.productId, item.variantId, item.ukSize)
        }
        onPlaceOrder={handlePlaceOrder}
        onInspectOrder={(orderNumber) => {
          setFocusedOrderNumber(orderNumber);
          setIsOrderLookupOpen(true);
        }}
      />

      <OrderLookupModal
        isOpen={isOrderLookupOpen}
        onClose={() => setIsOrderLookupOpen(false)}
        orders={orders}
        initialOrderNumber={focusedOrderNumber}
        onAdvanceOrderStatus={handleAdvanceOrderStatus}
      />

      <SizingGuideModal
        isOpen={isSizingOpen}
        onClose={() => setIsSizingOpen(false)}
      />
    </div>
  );
}
