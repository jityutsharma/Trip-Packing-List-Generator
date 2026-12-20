import type {
  GenerateTripParams,
  PackingCategory,
  PackingItem,
  TripPlan,
  WeatherType,
} from '../types'

export const PACKING_CATEGORIES: PackingCategory[] = [
  'Clothing & Footwear',
  'Toiletries & Personal Care',
  'Electronics & Gadgets',
  'Documents & Money',
  'Health, Safety & Misc',
  'Weather & Activity Extras',
]

export interface WeatherOption {
  value: WeatherType
  label: string
  shortLabel: string
  description: string
}

export const WEATHER_OPTIONS: WeatherOption[] = [
  {
    value: 'hot',
    label: 'Sunny / Hot',
    shortLabel: 'Hot',
    description: 'Warm, bright, high UV',
  },
  {
    value: 'mild',
    label: 'Mild / Pleasant',
    shortLabel: 'Mild',
    description: 'Comfortable layers',
  },
  {
    value: 'cold',
    label: 'Cold / Winter',
    shortLabel: 'Cold',
    description: 'Chilly, crisp air',
  },
  {
    value: 'rainy',
    label: 'Rainy / Monsoon',
    shortLabel: 'Rainy',
    description: 'Wet & humid',
  },
  {
    value: 'snowy',
    label: 'Snowy / Freezing',
    shortLabel: 'Snowy',
    description: 'Sub-zero & snow',
  },
  {
    value: 'mixed',
    label: 'Mixed / Unpredictable',
    shortLabel: 'Mixed',
    description: 'Variable conditions',
  },
]

export const TRIP_TYPE_OPTIONS = [
  'Business',
  'Beach',
  'Hiking/Outdoor',
  'City Break',
  'Family',
] as const

export interface ExamplePreset {
  id: string
  label: string
  subtitle: string
  params: GenerateTripParams
}

export const EXAMPLE_PRESETS: ExamplePreset[] = [
  {
    id: 'goa-beach',
    label: '3-Day Beach Trip',
    subtitle: 'Goa · Sunny / Hot · Beach',
    params: {
      destination: 'Goa',
      weather: 'hot',
      days: 3,
      tripType: ['Beach'],
    },
  },
  {
    id: 'london-cold',
    label: '7-Day Cold City',
    subtitle: 'London · Cold / Winter · City Break',
    params: {
      destination: 'London',
      weather: 'cold',
      days: 7,
      tripType: ['City Break'],
    },
  },
  {
    id: 'tokyo-mixed',
    label: '14-Day International',
    subtitle: 'Tokyo · Mixed · City Break',
    params: {
      destination: 'Tokyo',
      weather: 'mixed',
      days: 14,
      tripType: ['City Break'],
    },
  },
  {
    id: 'swiss-snow',
    label: '5-Day Alpine Escape',
    subtitle: 'Swiss Alps · Snowy · Hiking/Outdoor',
    params: {
      destination: 'Swiss Alps',
      weather: 'snowy',
      days: 5,
      tripType: ['Hiking/Outdoor'],
    },
  },
]

const INTERNATIONAL_KEYWORDS = [
  'international',
  'abroad',
  'overseas',
  'europe',
  'asia',
  'tokyo',
  'kyoto',
  'osaka',
  'japan',
  'paris',
  'france',
  'london',
  'uk',
  'rome',
  'italy',
  'berlin',
  'germany',
  'barcelona',
  'madrid',
  'spain',
  'lisbon',
  'amsterdam',
  'prague',
  'vienna',
  'zurich',
  'swiss',
  'switzerland',
  'dubai',
  'singapore',
  'bangkok',
  'thailand',
  'phuket',
  'bali',
  'indonesia',
  'seoul',
  'korea',
  'sydney',
  'australia',
  'new york',
  'nyc',
  'usa',
  'canada',
  'toronto',
  'vancouver',
  'maldives',
  'istanbul',
  'cairo',
  'iceland',
  'norway',
  'vietnam',
  'santorini',
  'greece',
  'mexico',
  'cancun',
]

const BEACH_KEYWORDS = [
  'beach',
  'island',
  'coast',
  'coastal',
  'goa',
  'bali',
  'maldives',
  'phuket',
  'hawaii',
  'maui',
  'miami',
  'cancun',
  'santorini',
  'ibiza',
  'andaman',
  'fiji',
  'bahamas',
  'bora bora',
  'resort',
  'sea',
  'ocean',
]

const MOUNTAIN_KEYWORDS = [
  'mountain',
  'alps',
  'swiss',
  'trek',
  'hike',
  'hiking',
  'trail',
  'ladakh',
  'manali',
  'shimla',
  'nepal',
  'everest',
  'banff',
  'aspen',
  'patagonia',
  'dolomites',
  'himalaya',
  'camp',
]

interface RawItem {
  name: string
  category: PackingCategory
  quantity: number
  note?: string
}

function makeSlug(category: string, name: string): string {
  return `${category}-${name}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function matchesAnyKeyword(text: string, keywords: string[]): boolean {
  const normalized = text.toLowerCase()
  return keywords.some((kw) => {
    const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    return new RegExp(`\\b${escaped}\\b`, 'i').test(normalized)
  })
}

export function detectDestinationHints(destination: string): {
  isInternational: boolean
  isBeach: boolean
  isMountain: boolean
} {
  return {
    isInternational: matchesAnyKeyword(destination, INTERNATIONAL_KEYWORDS),
    isBeach: matchesAnyKeyword(destination, BEACH_KEYWORDS),
    isMountain: matchesAnyKeyword(destination, MOUNTAIN_KEYWORDS),
  }
}

export function generatePackingList(params: GenerateTripParams): TripPlan {
  const destination = params.destination.trim()
  const days = Math.max(1, Math.min(30, Math.round(params.days)))
  const weather = params.weather
  const tripType = [...new Set(params.tripType)]
  const hasLongTrip = days > 7
  const hints = detectDestinationHints(destination)

  const itemMap = new Map<string, RawItem>()

  const addItem = (
    category: PackingCategory,
    name: string,
    quantity = 1,
    note?: string,
  ) => {
    const key = `${category}::${name.toLowerCase()}`
    const existing = itemMap.get(key)
    if (existing) {
      existing.quantity = Math.max(existing.quantity, quantity)
      if (!existing.note && note) {
        existing.note = note
      }
      return
    }
    itemMap.set(key, { category, name, quantity, note })
  }

  // Dynamic base quantities
  const underwearAndSocksQty = hasLongTrip ? Math.min(days + 1, 8) : days + 1
  const topsQty = days <= 7 ? days : Math.min(days, 7)
  const bottomsQty = Math.min(Math.ceil(days / 2), 5)
  const sleepwearQty = Math.min(Math.ceil(days / 3), 3)
  const laundryNote = hasLongTrip
    ? 'Laundry recommended for trips over 7 days'
    : undefined

  // 1. Clothing & Footwear (base)
  addItem('Clothing & Footwear', 'Underwear', underwearAndSocksQty, laundryNote)
  addItem('Clothing & Footwear', 'Socks (pairs)', underwearAndSocksQty, laundryNote)
  addItem(
    'Clothing & Footwear',
    weather === 'hot' ? 'Lightweight breathable tops / T-shirts' : 'Tops / T-shirts',
    topsQty,
    laundryNote,
  )
  addItem('Clothing & Footwear', 'Bottoms / Pants / Shorts', bottomsQty, laundryNote)
  addItem('Clothing & Footwear', 'Sleepwear sets', sleepwearQty)
  addItem('Clothing & Footwear', 'Comfortable walking shoes', 1)
  addItem('Clothing & Footwear', 'Laundry bag for dirty clothes', 1)

  // 2. Toiletries & Personal Care (base)
  addItem('Toiletries & Personal Care', 'Toothbrush & toothpaste', 1)
  addItem('Toiletries & Personal Care', 'Deodorant', 1)
  addItem('Toiletries & Personal Care', 'Shampoo & body wash (travel size)', 1)
  addItem('Toiletries & Personal Care', 'Face wash & moisturizer', 1)
  addItem('Toiletries & Personal Care', 'Comb / hairbrush', 1)
  addItem('Toiletries & Personal Care', 'Lip balm', 1)
  addItem('Toiletries & Personal Care', 'Quick-dry hand towel', 1)
  if (days >= 10) {
    addItem('Toiletries & Personal Care', 'Nail clippers / grooming kit', 1)
  }

  // 3. Electronics & Gadgets (base)
  addItem('Electronics & Gadgets', 'Smartphone & charging cable', 1)
  addItem('Electronics & Gadgets', 'Wall charger / USB adapter', 1)
  addItem('Electronics & Gadgets', 'Power bank (portable charger)', 1)
  addItem('Electronics & Gadgets', 'Earphones / headphones', 1)

  // 4. Documents & Money (base)
  addItem('Documents & Money', 'Government photo ID / Driver’s license', 1)
  addItem('Documents & Money', 'Flight / train / transit tickets', 1)
  addItem('Documents & Money', 'Hotel / accommodation confirmations', 1)
  addItem('Documents & Money', 'Debit / credit cards', 2)
  addItem('Documents & Money', 'Emergency cash', 1)

  // 5. Health, Safety & Misc (base)
  addItem('Health, Safety & Misc', 'Personal prescription medications', 1)
  addItem('Health, Safety & Misc', 'Mini first-aid kit (band-aids, pain relief)', 1)
  addItem('Health, Safety & Misc', 'Hand sanitizer & wet wipes', 1)
  addItem('Health, Safety & Misc', 'Reusable water bottle', 1)
  addItem('Health, Safety & Misc', 'Tissues pack', 1)
  addItem('Health, Safety & Misc', 'Daypack / tote bag', 1)
  if (hasLongTrip) {
    addItem(
      'Health, Safety & Misc',
      'Travel laundry detergent sheets / packets',
      Math.min(Math.ceil(days / 7), 4),
      'Suggested for longer trips',
    )
  }

  // Weather modifiers
  switch (weather) {
    case 'hot':
      addItem('Weather & Activity Extras', 'Sunscreen (SPF 50+)', 1)
      addItem('Weather & Activity Extras', 'Sunglasses (UV protection)', 1)
      addItem('Weather & Activity Extras', 'Sun hat / cap', 1)
      addItem('Weather & Activity Extras', 'Electrolyte / hydration packets', Math.min(days, 6))
      addItem('Clothing & Footwear', 'Breathable sandals / slip-ons', 1)
      addItem('Toiletries & Personal Care', 'After-sun / aloe vera gel', 1)
      break

    case 'mild':
      addItem('Clothing & Footwear', 'Light jacket / cardigan', 1)
      addItem('Weather & Activity Extras', 'Sunglasses', 1)
      addItem('Weather & Activity Extras', 'Compact light scarf / layer', 1)
      break

    case 'cold':
      addItem('Clothing & Footwear', 'Heavy jacket / winter coat', 1)
      addItem('Clothing & Footwear', 'Thermal innerwear sets', Math.min(Math.ceil(days / 2), 4))
      addItem('Clothing & Footwear', 'Warm boots', 1)
      addItem('Weather & Activity Extras', 'Winter gloves', 1)
      addItem('Weather & Activity Extras', 'Beanie / wool hat', 1)
      addItem('Weather & Activity Extras', 'Warm scarf', 1)
      addItem('Toiletries & Personal Care', 'Rich hand cream / moisturizer', 1)
      break

    case 'rainy':
      addItem('Weather & Activity Extras', 'Compact umbrella', 1)
      addItem('Weather & Activity Extras', 'Waterproof jacket / poncho', 1)
      addItem('Weather & Activity Extras', 'Dry bags / zip-lock pouches', 3)
      addItem('Clothing & Footwear', 'Waterproof shoes or shoe covers', 1)
      addItem('Clothing & Footwear', 'Quick-dry extra socks', 2)
      addItem('Weather & Activity Extras', 'Microfiber towel', 1)
      break

    case 'snowy':
      addItem('Clothing & Footwear', 'Insulated winter coat / parka', 1)
      addItem('Clothing & Footwear', 'Thermal base layers', Math.min(Math.ceil(days / 2), 4))
      addItem('Clothing & Footwear', 'Mid-layer fleece / wool sweater', Math.min(Math.ceil(days / 3), 3))
      addItem('Clothing & Footwear', 'Insulated snow boots', 1)
      addItem('Weather & Activity Extras', 'Thermal insulated gloves', 1)
      addItem('Weather & Activity Extras', 'Beanie / ear warmers', 1)
      addItem('Weather & Activity Extras', 'Warm neck gaiter / scarf', 1)
      addItem('Weather & Activity Extras', 'Disposable hand warmers', Math.min(days * 2, 10))
      addItem('Weather & Activity Extras', 'SPF lip balm & UV goggles/sunglasses', 1)
      break

    case 'mixed':
      addItem('Clothing & Footwear', 'Layerable fleece or light sweater', 1)
      addItem('Weather & Activity Extras', 'Packable waterproof shell jacket', 1)
      addItem('Weather & Activity Extras', 'Compact umbrella', 1)
      addItem('Weather & Activity Extras', 'Sunglasses', 1)
      addItem('Weather & Activity Extras', 'Zip-lock pouches for damp gear', 2)
      break
  }

  // Destination keyword checks
  if (hints.isInternational) {
    addItem('Documents & Money', 'Passport', 1, 'Detected international destination')
    addItem('Documents & Money', 'Visa / e-Visa printout', 1)
    addItem('Documents & Money', 'Travel insurance policy', 1)
    addItem('Documents & Money', 'Foreign currency / forex card', 1)
    addItem('Electronics & Gadgets', 'Universal travel power adapter', 1)
  }

  if (hints.isBeach || tripType.includes('Beach')) {
    addItem('Clothing & Footwear', 'Swimwear', Math.min(Math.max(1, Math.ceil(days / 2)), 3))
    addItem('Clothing & Footwear', 'Flip-flops / beach sandals', 1)
    addItem('Weather & Activity Extras', 'Beach towel (quick-dry)', 1)
    addItem('Weather & Activity Extras', 'Sunscreen (water-resistant SPF 50+)', 1)
    addItem('Weather & Activity Extras', 'Waterproof phone pouch', 1)
    addItem('Weather & Activity Extras', 'Sunglasses', 1)
  }

  if (hints.isMountain || tripType.includes('Hiking/Outdoor')) {
    addItem('Clothing & Footwear', 'Trail / hiking boots', 1)
    addItem('Clothing & Footwear', 'Moisture-wicking hiking socks', Math.min(days, 5))
    addItem('Weather & Activity Extras', 'Hiking daypack (20–30L)', 1)
    addItem('Weather & Activity Extras', 'Headlamp / compact flashlight', 1)
    addItem('Health, Safety & Misc', 'Blister plasters & insect repellent', 1)
  }

  // Trip type modifiers
  if (tripType.includes('Business')) {
    addItem('Clothing & Footwear', 'Formal / business shirts', Math.min(days, 4))
    addItem('Clothing & Footwear', 'Formal trousers / skirt', Math.min(Math.ceil(days / 2), 3))
    addItem('Clothing & Footwear', 'Blazer / suit jacket', 1)
    addItem('Clothing & Footwear', 'Dress shoes', 1)
    addItem('Electronics & Gadgets', 'Laptop & charger', 1)
    addItem('Documents & Money', 'Business cards / work badge', 1)
  }

  if (tripType.includes('City Break')) {
    addItem('Weather & Activity Extras', 'Crossbody / anti-theft sling bag', 1)
    addItem('Documents & Money', 'Offline maps / transit app downloaded', 1)
    addItem('Health, Safety & Misc', 'Foldable tote bag for shopping', 1)
  }

  if (tripType.includes('Family')) {
    addItem('Health, Safety & Misc', 'Snacks pack for travel', 1)
    addItem('Health, Safety & Misc', 'Extra wet wipes & tissues', 2)
    addItem('Health, Safety & Misc', 'Entertainment (books / games / tablet)', 1)
    addItem('Documents & Money', 'Copies of family IDs & insurance', 1)
  }

  const items: PackingItem[] = []
  let idx = 1
  for (const category of PACKING_CATEGORIES) {
    for (const raw of itemMap.values()) {
      if (raw.category !== category) continue
      items.push({
        id: `${makeSlug(raw.category, raw.name)}-${idx++}`,
        name: raw.name,
        category: raw.category,
        quantity: raw.quantity,
        packed: false,
        note: raw.note,
      })
    }
  }

  return {
    destination,
    weather,
    days,
    tripType,
    items,
    createdAt: new Date().toISOString(),
  }
}

export function formatChecklistAsText(plan: TripPlan, markdown = false): string {
  const weatherLabel =
    WEATHER_OPTIONS.find((w) => w.value === plan.weather)?.label ?? plan.weather
  const totalCount = plan.items.length
  const packedCount = plan.items.filter((i) => i.packed).length
  const pct = totalCount === 0 ? 0 : Math.round((packedCount / totalCount) * 100)

  const lines: string[] = []

  if (markdown) {
    lines.push(`# Packing List: ${plan.destination}`)
    lines.push('')
    lines.push(`- **Weather:** ${weatherLabel}`)
    lines.push(`- **Trip Length:** ${plan.days} ${plan.days === 1 ? 'day' : 'days'}`)
    if (plan.tripType.length > 0) {
      lines.push(`- **Trip Type:** ${plan.tripType.join(', ')}`)
    }
    lines.push(`- **Progress:** ${packedCount} / ${totalCount} items packed (${pct}%)`)
    lines.push('')
  } else {
    lines.push(`PACKING LIST: ${plan.destination.toUpperCase()}`)
    lines.push(`Weather: ${weatherLabel} | Trip Length: ${plan.days} ${plan.days === 1 ? 'day' : 'days'}`)
    if (plan.tripType.length > 0) {
      lines.push(`Trip Type: ${plan.tripType.join(', ')}`)
    }
    lines.push(`Progress: ${packedCount} / ${totalCount} items packed (${pct}%)`)
    lines.push('='.repeat(48))
    lines.push('')
  }

  for (const category of PACKING_CATEGORIES) {
    const categoryItems = plan.items.filter((item) => item.category === category)
    if (categoryItems.length === 0) continue

    lines.push(markdown ? `## ${category}` : `[${category}]`)
    for (const item of categoryItems) {
      const box = item.packed ? '[x]' : '[ ]'
      const qty = item.quantity > 1 ? ` (x${item.quantity})` : ''
      const note = item.note ? ` — ${item.note}` : ''
      lines.push(`${markdown ? '- ' : ''}${box} ${item.name}${qty}${note}`)
    }
    lines.push('')
  }

  return lines.join('\n').trim() + '\n'
}
