import { OrderRecord, OrderStatus } from '../types/shop';

const ALLOWED_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  [OrderStatus.CART_DRAFT]: [OrderStatus.CHECKOUT_PENDING, OrderStatus.CANCELLED],
  [OrderStatus.CHECKOUT_PENDING]: [OrderStatus.CONFIRMED, OrderStatus.CART_DRAFT, OrderStatus.CANCELLED],
  [OrderStatus.CONFIRMED]: [OrderStatus.LASTING, OrderStatus.CANCELLED],
  [OrderStatus.LASTING]: [OrderStatus.QUALITY_CHECK, OrderStatus.CANCELLED],
  [OrderStatus.QUALITY_CHECK]: [OrderStatus.DISPATCHED, OrderStatus.CANCELLED],
  [OrderStatus.DISPATCHED]: [OrderStatus.DELIVERED],
  [OrderStatus.DELIVERED]: [],
  [OrderStatus.CANCELLED]: [],
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  [OrderStatus.CART_DRAFT]: 'Bag Draft',
  [OrderStatus.CHECKOUT_PENDING]: 'Awaiting Verification',
  [OrderStatus.CONFIRMED]: 'Order Confirmed',
  [OrderStatus.LASTING]: 'Preparing Last & Finishing',
  [OrderStatus.QUALITY_CHECK]: 'Cordwainer Inspection',
  [OrderStatus.DISPATCHED]: 'Courier Dispatched',
  [OrderStatus.DELIVERED]: 'Delivered',
  [OrderStatus.CANCELLED]: 'Cancelled',
};

export function canTransitionOrderStatus(
  current: OrderStatus,
  next: OrderStatus,
): boolean {
  return ALLOWED_TRANSITIONS[current].includes(next);
}

export function getAllowedNextStatuses(current: OrderStatus): readonly OrderStatus[] {
  return ALLOWED_TRANSITIONS[current];
}

export function transitionOrderStatus(
  order: OrderRecord,
  nextStatus: OrderStatus,
  note: string,
  timestampIso: string = new Date().toISOString(),
): { ok: boolean; order: OrderRecord; error?: string } {
  if (!canTransitionOrderStatus(order.status, nextStatus)) {
    return {
      ok: false,
      order,
      error: `Illegal order transition from ${order.status} to ${nextStatus}.`,
    };
  }

  return {
    ok: true,
    order: {
      ...order,
      status: nextStatus,
      updatedAtIso: timestampIso,
      history: [
        ...order.history,
        {
          status: nextStatus,
          timestampIso,
          note: note.trim() || ORDER_STATUS_LABELS[nextStatus],
        },
      ],
    },
  };
}
