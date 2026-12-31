import { CheckCircle2, ChefHat, ClipboardCheck, Truck } from 'lucide-react';

const STAGES = [
  {
    key: 'Order Received',
    label: 'Order Received',
    description: 'Verified & queued for our oven team',
    icon: ClipboardCheck,
  },
  {
    key: 'In Kitchen',
    label: 'In Kitchen',
    description: 'Hand-stretching & stone-baking at 485°C',
    icon: ChefHat,
  },
  {
    key: 'Sent to Delivery',
    label: 'Sent to Delivery',
    description: 'Packed hot & en route to your door',
    icon: Truck,
  },
];

const getStageIndex = (status) => {
  if (status === 'Delivered') return 3;
  return STAGES.findIndex((s) => s.key === status);
};

const formatTime = (iso) => {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
};

/**
 * Animated 3-stage Order Tracking Timeline:
 * Order Received -> In Kitchen -> Sent to Delivery
 */
const OrderTrackingTimeline = ({ orderStatus, statusHistory = [] }) => {
  const currentIdx = getStageIndex(orderStatus);

  const findTimestamp = (stageKey) => {
    const entry = statusHistory.find((item) => item.status === stageKey);
    return entry ? formatTime(entry.updatedAt) : '';
  };

  if (orderStatus === 'Cancelled') {
    return (
      <div className="rounded-2xl border border-tomato-500/35 bg-tomato-600/10 px-4 py-3 text-sm text-tomato-200">
        This order has been cancelled.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-3">
        {STAGES.map((stage, idx) => {
          const Icon = stage.icon;
          const isCompleted = currentIdx > idx || orderStatus === 'Delivered';
          const isCurrent = currentIdx === idx && orderStatus !== 'Delivered';
          const timestamp = findTimestamp(stage.key);

          return (
            <div
              key={stage.key}
              className={`relative rounded-2xl border p-4 transition-all ${
                isCurrent
                  ? 'border-ember-500 bg-ember-500/15 ring-1 ring-ember-500/35'
                  : isCompleted
                  ? 'border-emerald-500/35 bg-emerald-500/10'
                  : 'border-white/[0.08] bg-white/[0.02]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-full ${
                    isCurrent
                      ? 'bg-ember-gradient text-cream-50 shadow-ember'
                      : isCompleted
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-white/[0.06] text-cream-500'
                  }`}
                >
                  {isCompleted ? <CheckCircle2 className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
                </span>
                {isCurrent && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-ember-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-ember-300">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-ember-400" />
                    Active
                  </span>
                )}
                {!isCurrent && timestamp && (
                  <span className="text-[11px] font-medium text-cream-400">{timestamp}</span>
                )}
              </div>

              <h3 className="mt-3 font-semibold text-cream-50">{stage.label}</h3>
              <p className="mt-1 text-xs leading-relaxed text-cream-400">{stage.description}</p>
            </div>
          );
        })}
      </div>

      {orderStatus === 'pending_payment' && (
        <p className="text-xs text-amber-300">
          Waiting for verified payment confirmation before moving into the kitchen queue.
        </p>
      )}
      {orderStatus === 'Delivered' && (
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
          <CheckCircle2 className="h-4 w-4" />
          Order Delivered — Enjoy your wood-fired pizza!
        </p>
      )}
    </div>
  );
};

export default OrderTrackingTimeline;
