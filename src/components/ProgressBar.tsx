interface ProgressBarProps {
  packed: number
  total: number
  label?: string
  compact?: boolean
}

export function ProgressBar({
  packed,
  total,
  label,
  compact = false,
}: ProgressBarProps) {
  const percentage = total === 0 ? 0 : Math.round((packed / total) * 100)
  const isComplete = total > 0 && packed === total

  return (
    <div className="w-full">
      <div
        className={`flex items-center justify-between gap-2 ${
          compact ? 'mb-1 text-xs' : 'mb-1.5 text-sm'
        }`}
      >
        <span
          className={
            compact
              ? 'text-slate-500 dark:text-zinc-400'
              : 'font-medium text-slate-700 dark:text-zinc-200'
          }
        >
          {label ?? (compact ? `${packed} / ${total} packed` : `${packed} / ${total} items packed`)}
        </span>
        <span
          className={`font-semibold tabular-nums ${
            isComplete
              ? 'text-emerald-600 dark:text-emerald-400'
              : 'text-slate-600 dark:text-zinc-400'
          }`}
        >
          {percentage}%
        </span>
      </div>
      <div
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? 'Packing progress'}
        className={`w-full overflow-hidden rounded-full bg-slate-200 dark:bg-zinc-800 ${
          compact ? 'h-1.5' : 'h-2.5'
        }`}
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ease-out ${
            isComplete
              ? 'bg-emerald-500 dark:bg-emerald-400'
              : 'bg-sky-500 dark:bg-sky-400'
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}
