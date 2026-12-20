export const APP_CONFIG = {
  appName: import.meta.env.VITE_APP_NAME || 'PackSmart',
  storageKey: import.meta.env.VITE_STORAGE_KEY || 'packsmart_trip_plan_v1',
  themeStorageKey:
    import.meta.env.VITE_THEME_STORAGE_KEY || 'packsmart_theme_v1',
  minTripDays: 1,
  maxTripDays: Number(import.meta.env.VITE_MAX_TRIP_DAYS) || 30,
} as const
