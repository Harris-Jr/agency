/**
 * Site colour palettes. Site settings → Colours picks one preset, or "Custom" to set every colour.
 * Each palette becomes CSS variables on <html>, so the whole site (and the hero background) follows it.
 */

export type PaletteTokens = {
  bgDark: string
  bgLight: string
  bgTintA: string
  bgTintB: string
  bgFeature: string
  cardDark: string
  cardLight: string
  textOnDark: string
  textOnLight: string
  mutedOnDark: string
  mutedOnLight: string
  lineOnDark: string
  lineOnLight: string
  accent: string
  accentInk: string
  accentOnLight: string
  accentOnDark: string
}

export const PRESETS: Record<'forest' | 'original', PaletteTokens & { accentGradient: string }> = {
  /** Deep black-green with neon lime. */
  forest: {
    bgDark: '#080E0D',
    bgLight: '#F7F8F5',
    bgTintA: '#EEF1EA',
    bgTintB: '#E7EAE3',
    bgFeature: '#151C1A',
    cardDark: '#151C1A',
    cardLight: '#FFFFFF',
    textOnDark: '#F5F6F3',
    textOnLight: '#18201B',
    mutedOnDark: '#858D89',
    mutedOnLight: '#5F6761', // 4.5:1 or better on every light background (WCAG AA)
    lineOnDark: '#29312E',
    lineOnLight: '#E7EAE3',
    accent: '#BEDA46',
    accentInk: '#080E0D',
    accentOnLight: '#5A7313',
    accentOnDark: '#BEDA46',
    accentGradient: 'linear-gradient(100deg, #DDF07F 0%, #BEDA46 60%, #A9CB2E 100%)',
  },
  /** The first version: navy, lavender and violet. */
  original: {
    bgDark: '#060A1C',
    bgLight: '#F6F7FB',
    bgTintA: '#EBE8FF',
    bgTintB: '#E2EBFF',
    bgFeature: '#2140D8',
    cardDark: '#141A3A',
    cardLight: '#FFFFFF',
    textOnDark: '#EEF0FF',
    textOnLight: '#0D1230',
    mutedOnDark: '#A3A9CC',
    mutedOnLight: '#5D6385',
    lineOnDark: '#2A3052',
    lineOnLight: '#E1E3EE',
    accent: '#6C63FF',
    accentInk: '#FFFFFF',
    accentOnLight: '#6C63FF',
    accentOnDark: '#B9B2FF',
    accentGradient: 'linear-gradient(100deg, #C9C3FF 10%, #8FA7FF 60%, #D9B8FF 100%)',
  },
}

const HEX = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/
export const isHex = (v: unknown): v is string => typeof v === 'string' && HEX.test(v.trim())

type SettingsLike = {
  palette?: string | null
  colors?: Partial<Record<keyof PaletteTokens, string | null>> | null
}

/** The chosen palette's colours. Custom colours are validated as hex. */
export function resolvePalette(settings: SettingsLike) {
  const choice =
    settings.palette === 'original' || settings.palette === 'custom' ? settings.palette : 'forest'
  const base = choice === 'original' ? PRESETS.original : PRESETS.forest
  const t: PaletteTokens & { accentGradient: string } = { ...base }
  if (choice === 'custom' && settings.colors) {
    for (const key of Object.keys(PRESETS.forest) as (keyof PaletteTokens)[]) {
      const v = settings.colors[key]
      if (key in t && isHex(v)) t[key] = v.trim()
    }
    t.accentGradient = `linear-gradient(100deg, ${t.accentOnDark}, ${t.accentOnDark})`
  }
  return t
}

/** Resolves the chosen palette into CSS custom properties. */
export function paletteCss(settings: SettingsLike) {
  const t = resolvePalette(settings)
  const vars: Record<string, string> = {
    '--bg-dark': t.bgDark,
    '--bg-light': t.bgLight,
    '--bg-lavender': t.bgTintA,
    '--bg-sky': t.bgTintB,
    '--bg-blue': t.bgFeature,
    '--card-dark': t.cardDark,
    '--card-light': t.cardLight,
    '--on-dark': t.textOnDark,
    '--on-light': t.textOnLight,
    '--muted-dark': t.mutedOnDark,
    '--muted-light': t.mutedOnLight,
    '--line-dark': t.lineOnDark,
    '--line-light': t.lineOnLight,
    '--accent': t.accent,
    '--accent-ink': t.accentInk,
    '--accent-on-light': t.accentOnLight,
    '--accent-on-dark': t.accentOnDark,
    '--accent-gradient': t.accentGradient,
  }
  return `:root{${Object.entries(vars)
    .map(([k, v]) => `${k}:${v}`)
    .join(';')}}`
}
