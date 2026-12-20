import { type FormEvent, useState } from 'react'
import {
  Check,
  ChevronDown,
  ChevronRight,
  CloudSun,
  FileText,
  HeartPulse,
  Minus,
  Plus,
  Shirt,
  Smartphone,
  Sparkles,
  Trash2,
} from 'lucide-react'
import type { PackingCategory, PackingItem } from '../types'
import { ProgressBar } from './ProgressBar'

interface ChecklistCategoryProps {
  category: PackingCategory
  items: PackingItem[]
  allCategoryItemsCount: number
  allCategoryPackedCount: number
  defaultExpanded?: boolean
  showAddForm: boolean
  onToggleItem: (id: string) => void
  onUpdateQuantity: (id: string, delta: number) => void
  onDeleteItem: (id: string) => void
  onAddCustomItem: (category: PackingCategory, name: string, quantity: number) => void
}

const CATEGORY_ICONS: Record<PackingCategory, typeof Shirt> = {
  'Clothing & Footwear': Shirt,
  'Toiletries & Personal Care': Sparkles,
  'Electronics & Gadgets': Smartphone,
  'Documents & Money': FileText,
  'Health, Safety & Misc': HeartPulse,
  'Weather & Activity Extras': CloudSun,
}

export function ChecklistCategory({
  category,
  items,
  allCategoryItemsCount,
  allCategoryPackedCount,
  defaultExpanded = true,
  showAddForm,
  onToggleItem,
  onUpdateQuantity,
  onDeleteItem,
  onAddCustomItem,
}: ChecklistCategoryProps) {
  const [expanded, setExpanded] = useState(defaultExpanded)
  const [newName, setNewName] = useState('')
  const [newQty, setNewQty] = useState('1')

  const Icon = CATEGORY_ICONS[category] ?? Shirt
  const isComplete =
    allCategoryItemsCount > 0 && allCategoryPackedCount === allCategoryItemsCount

  const handleAdd = (event: FormEvent) => {
    event.preventDefault()
    const trimmed = newName.trim()
    if (!trimmed) return
    const qty = Math.max(1, Math.min(99, Math.round(Number(newQty) || 1)))
    onAddCustomItem(category, trimmed, qty)
    setNewName('')
    setNewQty('1')
    setExpanded(true)
  }

  return (
    <section
      aria-labelledby={`cat-${category.replace(/\W+/g, '-')}`}
      className="print-card overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition dark:border-zinc-800 dark:bg-zinc-900"
    >
      {/* Header */}
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-sky-500/40 dark:hover:bg-zinc-800/60"
      >
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition ${
            isComplete
              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
              : 'bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300'
          }`}
        >
          <Icon className="h-4.5 w-4.5" />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3
              id={`cat-${category.replace(/\W+/g, '-')}`}
              className="truncate text-sm font-semibold text-slate-900 dark:text-zinc-100"
            >
              {category}
            </h3>
            {isComplete && (
              <span className="no-print inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                <Check className="h-3 w-3" />
                Done
              </span>
            )}
          </div>
          <div className="mt-1.5">
            <ProgressBar
              packed={allCategoryPackedCount}
              total={allCategoryItemsCount}
              compact
            />
          </div>
        </div>

        <span className="no-print text-slate-400 dark:text-zinc-500">
          {expanded ? (
            <ChevronDown className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          )}
        </span>
      </button>

      {/* Body */}
      <div
        className={`print-body border-t border-slate-100 dark:border-zinc-800/80 ${
          expanded ? 'block' : 'hidden'
        }`}
      >
        {items.length > 0 ? (
          <ul className="divide-y divide-slate-100 dark:divide-zinc-800/70">
            {items.map((item) => (
              <li
                key={item.id}
                className={`group flex items-center gap-3 px-4 py-2.5 transition ${
                  item.packed
                    ? 'bg-slate-50/70 dark:bg-zinc-950/35'
                    : 'hover:bg-slate-50 dark:hover:bg-zinc-800/40'
                }`}
              >
                <label className="flex min-w-0 flex-1 items-start gap-3 py-0.5">
                  <input
                    type="checkbox"
                    checked={item.packed}
                    onChange={() => onToggleItem(item.id)}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                      item.packed
                        ? 'border-emerald-500 bg-emerald-500 text-white dark:border-emerald-400 dark:bg-emerald-500'
                        : 'border-slate-300 bg-white group-hover:border-sky-400 dark:border-zinc-600 dark:bg-zinc-950 dark:group-hover:border-sky-400'
                    }`}
                  >
                    {item.packed && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`text-sm leading-snug transition ${
                          item.packed
                            ? 'print-item-packed text-slate-400 line-through dark:text-zinc-500'
                            : 'text-slate-800 dark:text-zinc-100'
                        }`}
                      >
                        {item.name}
                      </span>
                      {item.quantity > 1 && (
                        <span className="print-only hidden text-xs font-medium text-slate-600">
                          (x{item.quantity})
                        </span>
                      )}
                      {item.isCustom && (
                        <span className="no-print rounded-md bg-sky-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">
                          Custom
                        </span>
                      )}
                    </div>
                    {item.note && (
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
                        {item.note}
                      </p>
                    )}
                  </div>
                </label>

                {/* Quantity & Delete controls */}
                <div className="no-print flex shrink-0 items-center gap-1">
                  <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 dark:border-zinc-700 dark:bg-zinc-950">
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.id, -1)}
                      disabled={item.quantity <= 1}
                      aria-label={`Decrease quantity of ${item.name}`}
                      className="flex h-7 w-7 items-center justify-center rounded-l-lg text-slate-600 transition hover:bg-slate-200 disabled:opacity-35 dark:text-zinc-300 dark:hover:bg-zinc-800"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span
                      aria-label={`Quantity ${item.quantity}`}
                      className="min-w-[1.75rem] text-center text-xs font-semibold tabular-nums text-slate-800 dark:text-zinc-200"
                    >
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.id, 1)}
                      aria-label={`Increase quantity of ${item.name}`}
                      className="flex h-7 w-7 items-center justify-center rounded-r-lg text-slate-600 transition hover:bg-slate-200 dark:text-zinc-300 dark:hover:bg-zinc-800"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteItem(item.id)}
                    aria-label={`Delete ${item.name}`}
                    className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 focus:outline-none focus:ring-2 focus:ring-rose-500/40 dark:text-zinc-500 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-4 py-4 text-center text-xs text-slate-500 dark:text-zinc-400">
            No items match your current filter in this category.
          </p>
        )}

        {/* Inline Add Custom Item */}
        {showAddForm && (
          <form
            onSubmit={handleAdd}
            className="no-print flex flex-wrap items-center gap-2 border-t border-slate-100 bg-slate-50/70 px-4 py-3 sm:flex-nowrap dark:border-zinc-800/70 dark:bg-zinc-950/40"
          >
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder={`Add custom item to ${category}...`}
              aria-label={`Add custom item to ${category}`}
              className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder-zinc-500"
            />
            <div className="flex items-center gap-2">
              <label className="sr-only" htmlFor={`qty-${category}`}>
                Quantity
              </label>
              <input
                id={`qty-${category}`}
                type="number"
                min={1}
                max={99}
                value={newQty}
                onChange={(e) => setNewQty(e.target.value)}
                aria-label={`Quantity for new item in ${category}`}
                className="w-16 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-center text-xs font-medium tabular-nums text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              />
              <button
                type="submit"
                disabled={!newName.trim()}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-700 disabled:opacity-40 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-300"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  )
}
