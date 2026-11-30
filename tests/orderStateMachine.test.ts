import assert from 'node:assert/strict';
import test from 'node:test';
import {
  canTransitionOrderStatus,
  transitionOrderStatus,
} from '../src/domain/orderStateMachine.ts';
import { calculateOrderPricing } from '../src/domain/pricing.ts';
import { OrderRecord, OrderStatus, PaymentMethod, ShippingTier } from '../src/types/shop.ts';

function makeOrder(status: OrderStatus): OrderRecord {
  return {
    orderNumber: 'HC-2001',
    status,
    createdAtIso: '2026-11-29T10:00:00.000Z',
    updatedAtIso: '2026-11-29T10:00:00.000Z',
    customerName: 'Eleanor Vance',
    customerEmail: 'eleanor@example.com',
    shippingAddress: '22 Regent Street, London, SW1Y 4PE',
    shippingTier: ShippingTier.STANDARD,
    paymentMethod: PaymentMethod.CARD,
    items: [],
    pricing: calculateOrderPricing({
      items: [],
      shippingTier: ShippingTier.STANDARD,
      includeCedarTrees: false,
    }),
    history: [
      {
        status,
        timestampIso: '2026-11-29T10:00:00.000Z',
        note: 'Initial state',
      },
    ],
  };
}

test('State Transition Testing: Valid forward fulfillment sequence', () => {
  let order = makeOrder(OrderStatus.CHECKOUT_PENDING);

  const steps: OrderStatus[] = [
    OrderStatus.CONFIRMED,
    OrderStatus.LASTING,
    OrderStatus.QUALITY_CHECK,
    OrderStatus.DISPATCHED,
    OrderStatus.DELIVERED,
  ];

  for (const next of steps) {
    const res = transitionOrderStatus(order, next, `Moved to ${next}`);
    assert.equal(res.ok, true);
    order = res.order;
    assert.equal(order.status, next);
  }

  assert.equal(order.history.length, 6);
});

test('State Transition Testing: Illegal transitions and terminal state guards', () => {
  assert.equal(canTransitionOrderStatus(OrderStatus.CART_DRAFT, OrderStatus.DISPATCHED), false);
  assert.equal(canTransitionOrderStatus(OrderStatus.DISPATCHED, OrderStatus.CANCELLED), false);
  assert.equal(canTransitionOrderStatus(OrderStatus.DELIVERED, OrderStatus.CANCELLED), false);
  assert.equal(canTransitionOrderStatus(OrderStatus.CANCELLED, OrderStatus.CONFIRMED), false);

  const delivered = makeOrder(OrderStatus.DELIVERED);
  const blocked = transitionOrderStatus(delivered, OrderStatus.CANCELLED, 'Late cancel attempt');
  assert.equal(blocked.ok, false);
  assert.equal(blocked.order.status, OrderStatus.DELIVERED);
});

test('State Transition Testing: Cancellation permitted prior to dispatch', () => {
  const lasting = makeOrder(OrderStatus.LASTING);
  const cancelled = transitionOrderStatus(lasting, OrderStatus.CANCELLED, 'Customer requested');
  assert.equal(cancelled.ok, true);
  assert.equal(cancelled.order.status, OrderStatus.CANCELLED);
});
