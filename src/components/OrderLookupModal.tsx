import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  getAllowedNextStatuses,
  ORDER_STATUS_LABELS,
} from '../domain/orderStateMachine';
import { OrderRecord, OrderStatus } from '../types/shop';

interface OrderLookupModalProps {
  isOpen: boolean;
  onClose: () => void;
  orders: readonly OrderRecord[];
  initialOrderNumber?: string;
  onAdvanceOrderStatus: (orderNumber: string, nextStatus: OrderStatus) => {
    ok: boolean;
    error?: string;
  };
}

export function OrderLookupModal({
  isOpen,
  onClose,
  orders,
  initialOrderNumber,
  onAdvanceOrderStatus,
}: OrderLookupModalProps) {
  const [query, setQuery] = useState(initialOrderNumber ?? orders[0]?.orderNumber ?? 'HC-1042');
  const [transitionError, setTransitionError] = useState('');

  useEffect(() => {
    if (initialOrderNumber) {
      setQuery(initialOrderNumber);
      setTransitionError('');
    }
  }, [initialOrderNumber]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const normalizedQuery = query.trim().toUpperCase();
  const matchedOrder = orders.find(
    (order) => order.orderNumber.toUpperCase() === normalizedQuery,
  );
  const allowedNext = matchedOrder ? getAllowedNextStatuses(matchedOrder.status) : [];

  const handleTransition = (nextStatus: OrderStatus) => {
    if (!matchedOrder) {
      return;
    }
    const res = onAdvanceOrderStatus(matchedOrder.orderNumber, nextStatus);
    if (!res.ok) {
      setTransitionError(res.error ?? 'Transition blocked.');
    } else {
      setTransitionError('');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 md:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-lookup-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="bg-[#F7F5F2] border border-[#DED8CE] rounded-sm w-full max-w-[720px] max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="px-6 py-4 border-b border-[#E2DDD5] flex items-center justify-between">
          <h2 id="order-lookup-title" className="font-display text-2xl font-semibold text-[#1A1918]">
            Order Lookup &amp; Workshop Lifecycle
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order lookup"
            className="p-2 text-[#4A4640] hover:text-[#1A1918] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <label
              htmlFor="order-search-input"
              className="block text-xs uppercase tracking-wider font-medium text-[#4A4640] mb-2"
            >
              Order Reference
            </label>
            <div className="flex flex-wrap gap-2">
              <input
                id="order-search-input"
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setTransitionError('');
                }}
                placeholder="e.g. HC-1042"
                className="flex-1 min-w-[180px] px-3.5 py-2 bg-[#FFFFFF] border border-[#DED8CE] rounded-sm text-sm font-mono-tabular uppercase text-[#1A1918] focus:outline-none focus:border-[#6B2420]"
              />
              <div className="flex flex-wrap gap-1.5">
                {orders.map((ord) => (
                  <button
                    key={ord.orderNumber}
                    type="button"
                    onClick={() => {
                      setQuery(ord.orderNumber);
                      setTransitionError('');
                    }}
                    className={`px-3 py-2 text-xs font-mono-tabular border rounded-sm cursor-pointer ${
                      ord.orderNumber.toUpperCase() === normalizedQuery
                        ? 'border-[#1A1918] bg-[#1A1918] text-[#F7F5F2]'
                        : 'border-[#DED8CE] bg-[#FFFFFF] text-[#4A4640] hover:text-[#1A1918]'
                    }`}
                  >
                    {ord.orderNumber}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {!matchedOrder ? (
            <div className="p-8 text-center bg-[#FFFFFF] border border-[#E2DDD5] rounded-sm">
              <p className="text-sm text-[#4A4640]">
                No order found matching <span className="font-mono-tabular">{normalizedQuery || '—'}</span>.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="bg-[#FFFFFF] border border-[#DED8CE] rounded-sm p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-[#EFECE6]">
                  <div>
                    <p className="text-xs font-mono-tabular text-[#736D65]">
                      {matchedOrder.orderNumber} · {matchedOrder.customerName}
                    </p>
                    <h3 className="text-lg font-semibold text-[#1A1918] mt-0.5">
                      {ORDER_STATUS_LABELS[matchedOrder.status]}
                    </h3>
                  </div>
                  <p className="font-mono-tabular text-base font-semibold text-[#1A1918]">
                    ${matchedOrder.pricing.grandTotalUsd.toFixed(2)}
                  </p>
                </div>

                <div className="py-4 space-y-2 border-b border-[#EFECE6]">
                  {matchedOrder.items.map((item) => (
                    <div
                      key={item.lineId}
                      className="flex items-center justify-between text-xs text-[#4A4640]"
                    >
                      <span>
                        {item.quantity} × {item.productName} ({item.variantName}, UK{' '}
                        {item.ukSize.toFixed(1)})
                      </span>
                      <span className="font-mono-tabular text-[#1A1918]">
                        ${(item.unitPriceUsd * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-4">
                  <p className="text-xs uppercase tracking-wider font-medium text-[#4A4640] mb-3">
                    Fulfillment Timeline
                  </p>
                  <ol className="space-y-2.5 text-xs">
                    {matchedOrder.history.map((entry, idx) => (
                      <li key={`${entry.status}-${idx}`} className="flex items-start justify-between gap-4">
                        <div>
                          <span className="font-medium text-[#1A1918]">
                            {ORDER_STATUS_LABELS[entry.status]}
                          </span>
                          <span className="text-[#5B564E] ml-2">— {entry.note}</span>
                        </div>
                        <span className="font-mono-tabular text-[#736D65] shrink-0">
                          {new Date(entry.timestampIso).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              {allowedNext.length > 0 && (
                <div className="bg-[#EFECE6] border border-[#DED8CE] rounded-sm p-4 space-y-3">
                  <p className="text-xs font-medium text-[#4A4640]">
                    Workshop Fulfillment Actions
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {allowedNext.map((next) => (
                      <button
                        key={next}
                        type="button"
                        onClick={() => handleTransition(next)}
                        className={`px-3.5 py-2 text-xs font-medium rounded-sm transition-colors cursor-pointer ${
                          next === OrderStatus.CANCELLED
                            ? 'border border-[#C99B9B] bg-[#FFFFFF] text-[#8A1F1F] hover:bg-[#FDECEC]'
                            : 'bg-[#1A1918] text-[#F7F5F2] hover:bg-[#6B2420]'
                        }`}
                      >
                        Advance to {ORDER_STATUS_LABELS[next]}
                      </button>
                    ))}
                  </div>
                  {transitionError && (
                    <p className="text-xs text-[#9B2C2C]">{transitionError}</p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
