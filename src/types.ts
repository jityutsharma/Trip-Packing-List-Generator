export type WeatherType = 'hot' | 'mild' | 'cold' | 'rainy' | 'snowy' | 'mixed'

export type PackingCategory =
  | 'Clothing & Footwear'
  | 'Toiletries & Personal Care'
  | 'Electronics & Gadgets'
  | 'Documents & Money'
  | 'Health, Safety & Misc'
  | 'Weather & Activity Extras'

export type FilterMode = 'all' | 'packed' | 'unpacked'

export interface PackingItem {
  id: string
  name: string
  category: PackingCategory
  quantity: number
  packed: boolean
  isCustom?: boolean
  note?: string
}

export interface TripPlan {
  destination: string
  weather: WeatherType
  days: number
  tripType: string[]
  items: PackingItem[]
  createdAt: string
}

export interface GenerateTripParams {
  destination: string
  weather: WeatherType
  days: number
  tripType: string[]
}
