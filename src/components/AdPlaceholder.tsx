interface AdPlaceholderProps {
  slotLabel?: string;
}

/**
 * Honest AdSense-prep reserved container. Contains NO publisher ID,
 * NO external ad script, and NO deceptive interactive controls.
 */
export function AdPlaceholder({ slotLabel = 'Ad space reserved' }: AdPlaceholderProps) {
  return (
    <aside
      aria-label="Advertisement placeholder"
      data-ad-slot-prep="true"
      className="mx-auto my-12 max-w-4xl px-5 sm:px-8"
    >
      <div className="flex min-h-[90px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-900/10 bg-[#F4F5F8]/70 px-4 py-5 text-center">
        <span className="text-[11px] font-medium text-[#868C98]">Advertisement</span>
        <span className="mt-0.5 text-[11px] text-slate-400">{slotLabel}</span>
      </div>
    </aside>
  );
}
