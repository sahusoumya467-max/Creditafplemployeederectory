interface LiveDeviceBadgeProps {
  count: number;
}

export function LiveDeviceBadge({ count }: LiveDeviceBadgeProps) {
  return (
    <div
      className="fixed bottom-4 left-4 z-40 inline-flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-[#091f1a]/92 backdrop-blur-md border border-emerald-500/35 text-xs font-semibold text-emerald-50 shadow-[0_10px_24px_-6px_rgba(0,0,0,0.55)] select-none"
      aria-live="polite"
    >
      <span
        className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]"
        aria-hidden="true"
      />
      <span className="tabular-nums whitespace-nowrap">
        Live Open: {count} {count === 1 ? 'Device' : 'Devices'}
      </span>
    </div>
  );
}
