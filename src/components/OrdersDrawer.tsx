import React from 'react';
import { PackageCheck, X } from 'lucide-react';
import { Order, OrderStatus } from '../types';
import { formatINR } from '../utils/storage';

interface OrdersDrawerProps {
  open: boolean;
  onClose: () => void;
  orders: Order[];
}

const STATUS_STEPS: OrderStatus[] = ['Confirmed', 'Inspecting', 'Dispatched', 'Delivered'];

export const OrdersDrawer: React.FC<OrdersDrawerProps> = ({ open, onClose, orders }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        aria-label="Order History & Tracking"
        className="relative z-10 w-full max-w-lg bg-white h-full flex flex-col shadow-2xl border-l border-[#E5E0D5]"
      >
        <div className="px-6 py-4 bg-[#111214] text-[#FAF9F6] border-b border-[#C59B27]/30 flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#E4C773]">
              Acquisition History
            </h2>
            <p className="text-xs text-[#A8A29E]">
              Track fulfillment and authenticity inspection milestones
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order history"
            className="p-1.5 text-white/70 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {orders.length === 0 ? (
            <div className="py-16 text-center">
              <PackageCheck className="w-9 h-9 text-[#9E7B23] mx-auto mb-3" />
              <p className="font-serif text-xl text-[#141416]">No acquisitions recorded yet</p>
              <p className="text-xs text-[#57534E] mt-1.5">
                Orders placed via Secure Checkout will appear here with live status tracking.
              </p>
            </div>
          ) : (
            orders.map((order) => {
              const stepIdx = STATUS_STEPS.indexOf(order.status);
              return (
                <div
                  key={order.id}
                  className="border border-[#E5E0D5] rounded-md p-5 bg-[#FAF9F6] space-y-3"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-[#E5E0D5] pb-3">
                    <div>
                      <div className="font-mono text-xs font-semibold text-[#6E0D25]">
                        #{order.id}
                      </div>
                      <div className="text-xs text-[#57534E] mt-0.5">{order.time}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-[#141416] tabular-nums">
                        {formatINR(order.total)}
                      </div>
                      <div className="text-xs text-[#053d2c] font-medium">{order.status}</div>
                    </div>
                  </div>

                  {/* Milestone Bar */}
                  <div className="grid grid-cols-4 gap-1.5 pt-1">
                    {STATUS_STEPS.map((st, idx) => (
                      <div key={st} className="text-center">
                        <div
                          className={`h-1.5 rounded-sm mb-1.5 ${
                            idx <= stepIdx ? 'bg-[#053d2c]' : 'bg-[#E5E0D5]'
                          }`}
                        />
                        <div
                          className={`text-[10px] ${
                            idx <= stepIdx ? 'text-[#141416] font-semibold' : 'text-[#78716C]'
                          }`}
                        >
                          {st}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="text-xs text-[#44403C] space-y-1 pt-2 border-t border-[#EFECE4]">
                    <div>
                      <span className="text-[#57534E]">Pieces:</span> {order.itemsSummary}
                    </div>
                    <div>
                      <span className="text-[#57534E]">Delivery:</span> {order.address}
                    </div>
                    <div>
                      <span className="text-[#57534E]">Payment:</span> {order.payMethod}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
};
