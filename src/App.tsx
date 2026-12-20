import { useEffect, useMemo, useState } from 'react'
import {
  Check,
  CheckCheck,
  Copy,
  Download,
  FileCode2,
  Luggage,
  Moon,
  Printer,
  RotateCcw,
  Search,
  Sparkles,
  Sun,
  Trash2,
  X,
} from 'lucide-react'
import { ChecklistCategory } from './components/ChecklistCategory'
import { ProgressBar } from './components/ProgressBar'
import { TripForm } from './components/TripForm'
import { APP_CONFIG } from './config'
import {
  EXAMPLE_PRESETS,
  PACKING_CATEGORIES,
  WEATHER_OPTIONS,
  formatChecklistAsText,
  generatePackingList,
} from './data/packingRules'
import type {
  FilterMode,
  GenerateTripParams,
  PackingCategory,
  TripPlan,
} from './types'

function loadSavedPlan(): TripPlan | null {
  try {
    const raw = window.localStorage.getItem(APP_CONFIG.storageKey)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<TripPlan>
    if (
      !parsed ||
      typeof parsed.destination !== 'string' ||
      typeof parsed.weather !== 'string' ||
      typeof parsed.days !== 'number' ||
      !Array.isArray(parsed.items)
    ) {
      return null
    }
    return {
      destination: parsed.destination,
      weather: parsed.weather,
      days: parsed.days,
      tripType: Array.isArray(parsed.tripType) ? parsed.tripType : [],
      items: parsed.items,
      createdAt:
        typeof parsed.createdAt === 'string'
          ? parsed.createdAt
          : new Date().toISOString(),
    }
  } catch {
    return null
  }
}

function loadInitialTheme(): 'dark' | 'light' {
  try {
    const stored = window.localStorage.getItem(APP_CONFIG.themeStorageKey)
    if (stored === 'light' || stored === 'dark') return stored
  } catch {
    // Ignore storage access errors
  }
  return 'dark'
}

export function App() {
  const [tripPlan, setTripPlan] = useState<TripPlan | null>(() => loadSavedPlan())
  const [theme, setTheme] = useState<'dark' | 'light'>(() => loadInitialTheme())
  const [filter, setFilter] = useState<FilterMode>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [toast, setToast] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  // Sync theme class on <html> and persist preference
  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    try {
      window.localStorage.setItem(APP_CONFIG.themeStorageKey, theme)
    } catch {
      // Ignore storage errors
    }
  }, [theme])

  // Auto-save tripPlan to localStorage
  useEffect(() => {
    try {
      if (tripPlan) {
        window.localStorage.setItem(
          APP_CONFIG.storageKey,
          JSON.stringify(tripPlan),
        )
      } else {
        window.localStorage.removeItem(APP_CONFIG.storageKey)
      }
    } catch {
      // Ignore quota/storage errors
    }
  }, [tripPlan])

  // Auto-dismiss toast notifications
  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 2600)
    return () => window.clearTimeout(timer)
  }, [toast])

  const showToast = (message: string) => setToast(message)

  const handleGenerate = (params: GenerateTripParams) => {
    const nextPlan = generatePackingList(params)
    setTripPlan(nextPlan)
    setFilter('all')
    setSearchQuery('')
    showToast(`Generated ${nextPlan.items.length} items for ${nextPlan.destination}`)
  }

  const handleReset = () => {
    setTripPlan(null)
    setFilter('all')
    setSearchQuery('')
    showToast('Trip cleared — ready for a new plan')
  }

  const handleToggleItem = (id: string) => {
    setTripPlan((prev) => {
      if (!prev) return prev
      return {
        ...prev,
        items: prev.items.map((item) =>
          item.id === id ? { ...item, packed: !item.packed } : item,
        ),
      }
    })
  }

  const handleUpdateQuantity = (id: string, delta: number) => {
    setTripPlan((prev) => {
      if (!prev) return prev
      return {
        ...prev,
        items: prev.items.map((item) => {
          if (item.id !== id) return item
          const nextQty = Math.max(1, Math.min(99, item.quantity + delta))
          return { ...item, quantity: nextQty }
        }),
      }
    })
  }

  const handleDeleteItem = (id: string) => {
    setTripPlan((prev) => {
      if (!prev) return prev
      return {
        ...prev,
        items: prev.items.filter((item) => item.id !== id),
      }
    })
  }

  const handleAddCustomItem = (
    category: PackingCategory,
    name: string,
    quantity: number,
  ) => {
    setTripPlan((prev) => {
      if (!prev) return prev
      const newItem = {
        id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name,
        category,
        quantity,
        packed: false,
        isCustom: true,
      }
      return {
        ...prev,
        items: [...prev.items, newItem],
      }
    })
    showToast(`Added "${name}" to ${category}`)
  }

  const handleUncheckAll = () => {
    setTripPlan((prev) => {
      if (!prev) return prev
      return {
        ...prev,
        items: prev.items.map((item) => ({ ...item, packed: false })),
      }
    })
    showToast('All items unchecked')
  }

  const handleClearCompleted = () => {
    setTripPlan((prev) => {
      if (!prev) return prev
      const remaining = prev.items.filter((item) => !item.packed)
      const removed = prev.items.length - remaining.length
      if (removed > 0) {
        showToast(`Removed ${removed} packed ${removed === 1 ? 'item' : 'items'}`)
      }
      return {
        ...prev,
        items: remaining,
      }
    })
  }

  const handleCopyClipboard = async () => {
    if (!tripPlan) return
    const text = formatChecklistAsText(tripPlan, false)
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      showToast('Checklist copied to clipboard')
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // Fallback for restricted clipboard contexts
      const textarea = document.createElement('textarea')
      textarea.value = text
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      setCopied(true)
      showToast('Checklist copied to clipboard')
      window.setTimeout(() => setCopied(false), 1800)
    }
  }

  const handleDownload = (format: 'txt' | 'md') => {
    if (!tripPlan) return
    const content = formatChecklistAsText(tripPlan, format === 'md')
    const slug = tripPlan.destination
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
    const filename = `packing-list-${slug || 'trip'}.${format}`
    const mimeType =
      format === 'md' ? 'text/markdown;charset=utf-8' : 'text/plain;charset=utf-8'
    const blob = new Blob([content], { type: mimeType })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    showToast(`Downloaded ${filename}`)
  }

  const handlePrint = () => {
    window.print()
  }

  const totalItems = tripPlan?.items.length ?? 0
  const packedItems = useMemo(
    () => tripPlan?.items.filter((i) => i.packed).length ?? 0,
    [tripPlan],
  )
  const customItemsCount = useMemo(
    () => tripPlan?.items.filter((i) => i.isCustom).length ?? 0,
    [tripPlan],
  )
  const hasProgressOrCustom = packedItems > 0 || customItemsCount > 0

  const normalizedQuery = searchQuery.trim().toLowerCase()

  const visibleCategoryGroups = useMemo(() => {
    if (!tripPlan) return []

    return PACKING_CATEGORIES.map((category) => {
      const allInCat = tripPlan.items.filter((item) => item.category === category)
      const packedInCat = allInCat.filter((item) => item.packed).length
      const filteredInCat = allInCat.filter((item) => {
        if (filter === 'packed' && !item.packed) return false
        if (filter === 'unpacked' && item.packed) return false
        if (
          normalizedQuery &&
          !item.name.toLowerCase().includes(normalizedQuery) &&
          !item.category.toLowerCase().includes(normalizedQuery) &&
          !(item.note ?? '').toLowerCase().includes(normalizedQuery)
        ) {
          return false
        }
        return true
      })

      return {
        category,
        items: filteredInCat,
        totalCount: allInCat.length,
        packedCount: packedInCat,
      }
    })
  }, [tripPlan, filter, normalizedQuery])

  const weatherMeta = tripPlan
    ? WEATHER_OPTIONS.find((w) => w.value === tripPlan.weather)
    : undefined

  const totalFilteredMatches = visibleCategoryGroups.reduce(
    (sum, g) => sum + g.items.length,
    0,
  )

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-zinc-950 dark:text-zinc-100">
      {/* Top Bar */}
      <header className="no-print sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/85">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-600 text-white shadow-sm dark:bg-sky-500 dark:text-zinc-950">
              <Luggage className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-base font-bold leading-none tracking-tight text-slate-900 dark:text-zinc-100">
                {APP_CONFIG.appName}
              </h1>
              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-zinc-400">
                Trip Packing List Generator
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {tripPlan && (
              <span className="hidden rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 sm:inline-flex sm:items-center sm:gap-1.5 dark:bg-zinc-900 dark:text-zinc-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Auto-saved locally
              </span>
            )}
            <button
              type="button"
              onClick={() =>
                setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
              }
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/40 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-slate-600" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="print-layout mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="print-layout grid grid-cols-1 gap-6 lg:grid-cols-[360px_minmax(0,1fr)] lg:items-start">
          {/* Left Sidebar: Trip Form & Quick Summary */}
          <aside className="no-print space-y-5 lg:sticky lg:top-20">
            <TripForm
              key={tripPlan?.createdAt ?? 'empty-trip-form'}
              initialValues={
                tripPlan
                  ? {
                      destination: tripPlan.destination,
                      weather: tripPlan.weather,
                      days: tripPlan.days,
                      tripType: tripPlan.tripType,
                    }
                  : undefined
              }
              hasActivePlan={Boolean(tripPlan)}
              hasProgressOrCustom={hasProgressOrCustom}
              onGenerate={handleGenerate}
              onReset={handleReset}
            />

            {tripPlan && (
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                  Export & Print
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleCopyClipboard}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/40 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copied ? 'Copied!' : 'Copy List'}
                  </button>
                  <button
                    type="button"
                    onClick={handlePrint}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/40 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Print View
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownload('txt')}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/40 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Save .txt
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownload('md')}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/40 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  >
                    <FileCode2 className="h-3.5 w-3.5" />
                    Save .md
                  </button>
                </div>
              </div>
            )}
          </aside>

          {/* Right Panel: Empty State OR Interactive Checklist */}
          <section className="min-w-0 space-y-5">
            {!tripPlan ? (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center shadow-xs sm:px-10 dark:border-zinc-800 dark:bg-zinc-900/60">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-100 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400">
                  <Sparkles className="h-7 w-7" />
                </div>
                <h2 className="mt-5 text-xl font-bold tracking-tight text-slate-900 dark:text-zinc-100">
                  Build your smart packing checklist
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-slate-500 dark:text-zinc-400">
                  Enter your destination, weather, and trip length on the left — or start
                  instantly with one of these curated trip presets.
                </p>

                <div className="mx-auto mt-8 grid max-w-xl grid-cols-1 gap-3 sm:grid-cols-2">
                  {EXAMPLE_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleGenerate(preset.params)}
                      className="group rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left transition hover:border-sky-400 hover:bg-sky-50/60 focus:outline-none focus:ring-2 focus:ring-sky-500/40 dark:border-zinc-800 dark:bg-zinc-950/60 dark:hover:border-sky-500/60 dark:hover:bg-sky-500/10"
                    >
                      <p className="text-sm font-semibold text-slate-900 group-hover:text-sky-700 dark:text-zinc-100 dark:group-hover:text-sky-300">
                        {preset.label}
                      </p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
                        {preset.subtitle}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {/* Print-only Header */}
                <div className="print-only mb-4 hidden border-b border-slate-300 pb-3">
                  <h1 className="text-2xl font-bold text-slate-900">
                    Packing List: {tripPlan.destination}
                  </h1>
                  <p className="mt-1 text-sm text-slate-600">
                    {weatherMeta?.label ?? tripPlan.weather} · {tripPlan.days}{' '}
                    {tripPlan.days === 1 ? 'day' : 'days'}
                    {tripPlan.tripType.length > 0
                      ? ` · ${tripPlan.tripType.join(', ')}`
                      : ''}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Progress: {packedItems} / {totalItems} items packed (
                    {totalItems === 0
                      ? 0
                      : Math.round((packedItems / totalItems) * 100)}
                    %)
                  </p>
                </div>

                {/* Summary & Overall Progress Card */}
                <div className="no-print rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-zinc-100">
                        {tripPlan.destination}
                      </h2>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-medium text-sky-800 dark:bg-sky-500/15 dark:text-sky-300">
                          {weatherMeta?.label ?? tripPlan.weather}
                        </span>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:bg-zinc-800 dark:text-zinc-300">
                          {tripPlan.days} {tripPlan.days === 1 ? 'day' : 'days'}
                        </span>
                        {tripPlan.tripType.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    {totalItems > 0 && packedItems === totalItems && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300">
                        <CheckCheck className="h-4 w-4" />
                        Ready to go!
                      </span>
                    )}
                  </div>

                  <div className="mt-4">
                    <ProgressBar packed={packedItems} total={totalItems} />
                  </div>

                  {/* Filter, Search, & Bulk Actions */}
                  <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800">
                    {/* Search */}
                    <div className="relative min-w-0 flex-1 sm:max-w-xs">
                      <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-zinc-500" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search items..."
                        aria-label="Search packing items"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pr-8 pl-9 text-xs text-slate-900 placeholder-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder-zinc-500"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => setSearchQuery('')}
                          aria-label="Clear search"
                          className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Filter Tabs */}
                    <div className="flex flex-wrap items-center gap-2">
                      <div
                        role="group"
                        aria-label="Filter items"
                        className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-0.5 dark:border-zinc-800 dark:bg-zinc-950"
                      >
                        {(['all', 'unpacked', 'packed'] as const).map((mode) => (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => setFilter(mode)}
                            aria-pressed={filter === mode}
                            className={`rounded-lg px-2.5 py-1 text-xs font-medium capitalize transition ${
                              filter === mode
                                ? 'bg-white text-slate-900 shadow-xs dark:bg-zinc-800 dark:text-zinc-100'
                                : 'text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                            }`}
                          >
                            {mode}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={handleUncheckAll}
                          disabled={packedItems === 0}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                        >
                          <RotateCcw className="h-3 w-3" />
                          Uncheck All
                        </button>
                        <button
                          type="button"
                          onClick={handleClearCompleted}
                          disabled={packedItems === 0}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200/80 bg-rose-50/70 px-2.5 py-1 text-xs font-medium text-rose-700 transition hover:bg-rose-100 disabled:opacity-40 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20"
                        >
                          <Trash2 className="h-3 w-3" />
                          Clear Completed
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* No matching items notice */}
                {totalFilteredMatches === 0 && (normalizedQuery || filter !== 'all') && (
                  <div className="no-print rounded-2xl border border-slate-200 bg-white px-6 py-8 text-center dark:border-zinc-800 dark:bg-zinc-900">
                    <p className="text-sm font-medium text-slate-700 dark:text-zinc-300">
                      No packing items match your current search or filter.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setFilter('all')
                        setSearchQuery('')
                      }}
                      className="mt-3 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-500 dark:bg-sky-500 dark:text-zinc-950"
                    >
                      Show all items
                    </button>
                  </div>
                )}

                {/* Categorized Checklist */}
                <div className="space-y-4">
                  {visibleCategoryGroups.map((group) => {
                    if (
                      group.items.length === 0 &&
                      (normalizedQuery || filter !== 'all')
                    ) {
                      return null
                    }
                    return (
                      <ChecklistCategory
                        key={group.category}
                        category={group.category}
                        items={group.items}
                        allCategoryItemsCount={group.totalCount}
                        allCategoryPackedCount={group.packedCount}
                        showAddForm={filter === 'all' && !normalizedQuery}
                        onToggleItem={handleToggleItem}
                        onUpdateQuantity={handleUpdateQuantity}
                        onDeleteItem={handleDeleteItem}
                        onAddCustomItem={handleAddCustomItem}
                      />
                    )
                  })}
                </div>
              </>
            )}
          </section>
        </div>
      </main>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print pointer-events-none fixed right-4 bottom-4 z-50 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg dark:border-zinc-700 dark:bg-zinc-100 dark:text-zinc-950"
        >
          <Check className="h-3.5 w-3.5 text-emerald-400 dark:text-emerald-600" />
          {toast}
        </div>
      )}
    </div>
  )
}

export default App
