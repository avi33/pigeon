// ── Pigeon Post Theme ──
// Old-world parchment meets modern mobile.
// Think wax seals, aged paper, and ink — not generic Material Design.

export const colors = {
  // Primary palette — warm, aged tones
  parchment:     '#F5E6D0',     // main background
  parchmentDark: '#E8D5B8',     // card backgrounds
  ink:           '#2C1810',      // primary text
  inkLight:      '#5C4033',      // secondary text
  inkFaded:      '#8B7355',      // tertiary / disabled

  // Accent — wax seal red
  seal:          '#A0522D',      // primary action
  sealDark:      '#7B3F1F',      // pressed state
  sealLight:     '#C4835A',      // subtle accent

  // Status colors
  inFlight:      '#4A7C59',      // green — pigeon is flying
  delivered:     '#2E6B4F',      // deep green — arrived
  lost:          '#8B2500',      // dark red — pigeon lost

  // UI
  border:        '#D4C4A8',
  divider:       '#E0D2BA',
  overlay:       'rgba(44, 24, 16, 0.5)',
  white:         '#FFFFFF',
  shadow:        'rgba(44, 24, 16, 0.15)',
};

export const fonts = {
  // Use system fonts with fallbacks.
  // For a more authentic look, bundle a serif font like
  // "Crimson Text" or "IM Fell English" via expo-font.
  heading: undefined,  // will use system default
  body: undefined,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const borderRadius = {
  sm: 6,
  md: 12,
  lg: 20,
};

export const typography = {
  h1: { fontSize: 28, fontWeight: '700' as const, color: colors.ink },
  h2: { fontSize: 22, fontWeight: '600' as const, color: colors.ink },
  h3: { fontSize: 18, fontWeight: '600' as const, color: colors.ink },
  body: { fontSize: 16, fontWeight: '400' as const, color: colors.ink },
  bodySmall: { fontSize: 14, fontWeight: '400' as const, color: colors.inkLight },
  caption: { fontSize: 12, fontWeight: '400' as const, color: colors.inkFaded },
  label: { fontSize: 13, fontWeight: '600' as const, color: colors.inkLight, letterSpacing: 0.5 },
};
