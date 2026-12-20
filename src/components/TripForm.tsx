import { type FormEvent, useState } from 'react'
import {
  Briefcase,
  CalendarDays,
  CloudFog,
  CloudRain,
  Compass,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  Snowflake,
  Sparkles,
  Sun,
  Sunrise,
  ThermometerSnowflake,
  AlertTriangle,
  Umbrella,
  Users,
  Building2,
} from 'lucide-react'
import { APP_CONFIG } from '../config'
import {
  TRIP_TYPE_OPTIONS,
  WEATHER_OPTIONS,
  detectDestinationHints,
} from '../data/packingRules'
import type { GenerateTripParams, WeatherType } from '../types'

interface TripFormProps {
  initialValues?: GenerateTripParams
  hasActivePlan: boolean
  hasProgressOrCustom: boolean
  onGenerate: (params: GenerateTripParams) => void
  onReset: () => void
}

const WEATHER_ICONS: Record<WeatherType, typeof Sun> = {
  hot: Sun,
  mild: Sunrise,
  cold: ThermometerSnowflake,
  rainy: CloudRain,
  snowy: Snowflake,
  mixed: CloudFog,
}

const TRIP_TYPE_ICONS: Record<string, typeof Briefcase> = {
  Business: Briefcase,
  Beach: Umbrella,
  'Hiking/Outdoor': Compass,
  'City Break': Building2,
  Family: Users,
}

export function TripForm({
  initialValues,
  hasActivePlan,
  hasProgressOrCustom,
  onGenerate,
  onReset,
}: TripFormProps) {
  const [destination, setDestination] = useState(
    initialValues?.destination ?? '',
  )
  const [weather, setWeather] = useState<WeatherType>(
    initialValues?.weather ?? 'mild',
  )
  const [daysInput, setDaysInput] = useState(
    String(initialValues?.days ?? 5),
  )
  const [tripType, setTripType] = useState<string[]>(
    initialValues?.tripType ?? [],
  )
  const [errors, setErrors] = useState<{ destination?: string; days?: string }>(
    {},
  )
  const [confirmRegenerate, setConfirmRegenerate] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)

  const parsedDays = Number(daysInput)
  const hints =
    destination.trim().length >= 2
      ? detectDestinationHints(destination.trim())
      : null

  const toggleTripType = (tag: string) => {
    setTripType((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag],
    )
    setConfirmRegenerate(false)
  }

  const adjustDays = (delta: number) => {
    const current = Number.isFinite(parsedDays) ? Math.round(parsedDays) : 1
    const next = Math.max(
      APP_CONFIG.minTripDays,
      Math.min(APP_CONFIG.maxTripDays, current + delta),
    )
    setDaysInput(String(next))
    setErrors((prev) => ({ ...prev, days: undefined }))
    setConfirmRegenerate(false)
  }

  const validate = (): GenerateTripParams | null => {
    const nextErrors: { destination?: string; days?: string } = {}
    const trimmedDest = destination.trim()

    if (!trimmedDest) {
      nextErrors.destination = 'Please enter a destination (e.g., Tokyo, Goa).'
    }

    const raw = daysInput.trim()
    const num = Number(raw)
    if (
      raw === '' ||
      !Number.isFinite(num) ||
      !Number.isInteger(num) ||
      num < APP_CONFIG.minTripDays ||
      num > APP_CONFIG.maxTripDays
    ) {
      nextErrors.days = `Enter a whole number between ${APP_CONFIG.minTripDays} and ${APP_CONFIG.maxTripDays} days.`
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return null

    return {
      destination: trimmedDest,
      weather,
      days: num,
      tripType,
    }
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const params = validate()
    if (!params) return

    if (hasActivePlan && hasProgressOrCustom && !confirmRegenerate) {
      setConfirmRegenerate(true)
      setConfirmReset(false)
      return
    }

    setConfirmRegenerate(false)
    setConfirmReset(false)
    onGenerate(params)
  }

  const handleResetClick = () => {
    if (hasProgressOrCustom && !confirmReset) {
      setConfirmReset(true)
      setConfirmRegenerate(false)
      return
    }

    setDestination('')
    setWeather('mild')
    setDaysInput('5')
    setTripType([])
    setErrors({})
    setConfirmRegenerate(false)
    setConfirmReset(false)
    onReset()
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div className="mb-5">
        <h2 className="text-base font-semibold tracking-tight text-slate-900 dark:text-zinc-100">
          Trip Details
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
          Tailor your checklist by destination, weather, length, and travel style.
        </p>
      </div>

      <div className="space-y-5">
        {/* Destination */}
        <div>
          <label
            htmlFor="destination-input"
            className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-800 dark:text-zinc-200"
          >
            <MapPin className="h-4 w-4 text-sky-500 dark:text-sky-400" />
            Destination
            <span className="text-rose-500" aria-hidden="true">
              *
            </span>
          </label>
          <input
            id="destination-input"
            type="text"
            value={destination}
            onChange={(e) => {
              setDestination(e.target.value)
              if (errors.destination) {
                setErrors((prev) => ({ ...prev, destination: undefined }))
              }
              setConfirmRegenerate(false)
            }}
            placeholder="e.g., Tokyo, Goa, Swiss Alps"
            aria-invalid={Boolean(errors.destination)}
            aria-describedby={errors.destination ? 'destination-error' : undefined}
            className={`w-full rounded-xl border bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition focus:outline-none focus:ring-2 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder-zinc-500 ${
              errors.destination
                ? 'border-rose-500 focus:ring-rose-500/30'
                : 'border-slate-300 focus:border-sky-500 focus:ring-sky-500/30 dark:border-zinc-700 dark:focus:border-sky-400'
            }`}
          />
          {errors.destination && (
            <p
              id="destination-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
            >
              {errors.destination}
            </p>
          )}
          {hints && (hints.isInternational || hints.isBeach || hints.isMountain) && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {hints.isInternational && (
                <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                  + International essentials detected
                </span>
              )}
              {hints.isBeach && (
                <span className="rounded-full bg-cyan-50 px-2 py-0.5 text-[11px] font-medium text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300">
                  + Beach gear detected
                </span>
              )}
              {hints.isMountain && (
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                  + Outdoor gear detected
                </span>
              )}
            </div>
          )}
        </div>

        {/* Weather */}
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-slate-800 dark:text-zinc-200">
            Weather Condition{' '}
            <span className="text-rose-500" aria-hidden="true">
              *
            </span>
          </legend>
          <div className="grid grid-cols-2 gap-2">
            {WEATHER_OPTIONS.map((opt) => {
              const Icon = WEATHER_ICONS[opt.value]
              const selected = weather === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setWeather(opt.value)
                    setConfirmRegenerate(false)
                  }}
                  aria-pressed={selected}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-medium transition focus:outline-none focus:ring-2 focus:ring-sky-500/40 ${
                    selected
                      ? 'border-sky-500 bg-sky-50 text-sky-900 shadow-xs dark:border-sky-400 dark:bg-sky-500/15 dark:text-sky-200'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:bg-zinc-800/80'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      selected
                        ? 'text-sky-600 dark:text-sky-400'
                        : 'text-slate-400 dark:text-zinc-500'
                    }`}
                  />
                  <span className="leading-tight">{opt.label}</span>
                </button>
              )
            })}
          </div>
        </fieldset>

        {/* Trip Length */}
        <div>
          <label
            htmlFor="days-input"
            className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-800 dark:text-zinc-200"
          >
            <CalendarDays className="h-4 w-4 text-sky-500 dark:text-sky-400" />
            Trip Length (days)
            <span className="text-rose-500" aria-hidden="true">
              *
            </span>
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => adjustDays(-1)}
              aria-label="Decrease trip length"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-slate-50 text-slate-700 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/40 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <Minus className="h-4 w-4" />
            </button>
            <input
              id="days-input"
              type="number"
              min={APP_CONFIG.minTripDays}
              max={APP_CONFIG.maxTripDays}
              step={1}
              value={daysInput}
              onChange={(e) => {
                setDaysInput(e.target.value)
                if (errors.days) {
                  setErrors((prev) => ({ ...prev, days: undefined }))
                }
                setConfirmRegenerate(false)
              }}
              aria-invalid={Boolean(errors.days)}
              aria-describedby={errors.days ? 'days-error' : 'days-help'}
              className={`h-10 w-full rounded-xl border bg-slate-50 px-3 text-center text-sm font-semibold tabular-nums text-slate-900 transition focus:outline-none focus:ring-2 dark:bg-zinc-950 dark:text-zinc-100 ${
                errors.days
                  ? 'border-rose-500 focus:ring-rose-500/30'
                  : 'border-slate-300 focus:border-sky-500 focus:ring-sky-500/30 dark:border-zinc-700 dark:focus:border-sky-400'
              }`}
            />
            <button
              type="button"
              onClick={() => adjustDays(1)}
              aria-label="Increase trip length"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-slate-50 text-slate-700 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/40 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          {errors.days ? (
            <p
              id="days-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
            >
              {errors.days}
            </p>
          ) : (
            <p
              id="days-help"
              className="mt-1.5 text-xs text-slate-500 dark:text-zinc-400"
            >
              {parsedDays > 7 && parsedDays <= APP_CONFIG.maxTripDays
                ? 'Trips over 7 days cap clothing quantities & add laundry supplies.'
                : `Choose between ${APP_CONFIG.minTripDays} and ${APP_CONFIG.maxTripDays} days.`}
            </p>
          )}
        </div>

        {/* Optional Trip Type */}
        <fieldset>
          <legend className="mb-2 w-full text-sm font-medium text-slate-800 dark:text-zinc-200">
            <span className="flex w-full items-center justify-between gap-2">
              <span>Trip Type</span>
              <span className="text-xs font-normal text-slate-400 dark:text-zinc-500">
                Optional
              </span>
            </span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {TRIP_TYPE_OPTIONS.map((tag) => {
              const Icon = TRIP_TYPE_ICONS[tag] ?? Briefcase
              const active = tripType.includes(tag)
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTripType(tag)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition focus:outline-none focus:ring-2 focus:ring-sky-500/40 ${
                    active
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:border-emerald-400 dark:bg-emerald-500/15 dark:text-emerald-200'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-slate-100 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-200'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tag}
                </button>
              )
            })}
          </div>
        </fieldset>

        {/* Confirmation Banner for Regenerating / Resetting */}
        {(confirmRegenerate || confirmReset) && (
          <div
            role="alert"
            className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <div>
                <p className="font-semibold">
                  {confirmRegenerate
                    ? 'Replace current checklist?'
                    : 'Clear current trip?'}
                </p>
                <p className="mt-0.5 opacity-90">
                  {confirmRegenerate
                    ? 'You have checked-off or custom items. Regenerating will replace your current list.'
                    : 'This will remove your saved checklist and progress from this browser.'}
                </p>
                <div className="mt-2.5 flex gap-2">
                  <button
                    type={confirmRegenerate ? 'submit' : 'button'}
                    onClick={confirmReset ? handleResetClick : undefined}
                    className="rounded-lg bg-amber-600 px-2.5 py-1 font-semibold text-white transition hover:bg-amber-700 dark:bg-amber-500 dark:text-zinc-950 dark:hover:bg-amber-400"
                  >
                    {confirmRegenerate ? 'Yes, regenerate' : 'Yes, reset'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmRegenerate(false)
                      setConfirmReset(false)
                    }}
                    className="rounded-lg border border-amber-400/50 px-2.5 py-1 font-medium hover:bg-amber-100 dark:hover:bg-amber-500/20"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col gap-2.5 pt-1">
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/50 active:scale-[0.99] dark:bg-sky-500 dark:text-zinc-950 dark:hover:bg-sky-400"
          >
            <Sparkles className="h-4 w-4" />
            {hasActivePlan ? 'Regenerate Packing List' : 'Generate Packing List'}
          </button>

          {hasActivePlan && (
            <button
              type="button"
              onClick={handleResetClick}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-transparent px-4 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-400/40 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset / New Trip
            </button>
          )}
        </div>
      </div>
    </form>
  )
}
