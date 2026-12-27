import { STOCK_META, isStockStatus } from '@/lib/constants';

export function StockBadge({ status, size = 'sm', className = '' }: { status: string; size?: 'sm' | 'md'; className?: string }) {
  const meta = isStockStatus(status) ? STOCK_META[status] : STOCK_META.IN_STOCK;
  const sizing = size === 'md' ? 'px-3 py-1 text-xs' : 'px-2.5 py-1 text-[11px]';
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border font-semibold leading-none ${meta.badge} ${sizing} ${className}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} aria-hidden="true" />
      {meta.label}
    </span>
  );
}
