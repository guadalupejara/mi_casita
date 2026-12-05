import { DisplayBackground } from '../Types/types';

export interface BackgroundPreset {
  label: string;
  bg: DisplayBackground;
}

// Colors come from the theme tokens in styles/globals.css, so a window matches
// the sticky notes. "Night" is the one exception: a dark neutral for a wall display.
export const COLOR_BACKGROUNDS: BackgroundPreset[] = [
  { label: 'Night', bg: { type: 'color', value: '#111827' } },
  { label: 'Cream', bg: { type: 'color', value: 'var(--them-color1-light)' } },
  { label: 'Tan', bg: { type: 'color', value: 'var(--them-color1-dark)' } },
  { label: 'Peach', bg: { type: 'color', value: 'var(--them-color2-light)' } },
  { label: 'Terracotta', bg: { type: 'color', value: 'var(--them-color2-dark)' } },
  { label: 'Mint', bg: { type: 'color', value: 'var(--them-color3-light)' } },
  { label: 'Sage', bg: { type: 'color', value: 'var(--them-color3-dark)' } },
  { label: 'Mist', bg: { type: 'color', value: 'var(--them-color4-light)' } },
  { label: 'Teal', bg: { type: 'color', value: 'var(--them-color4-dark)' } },
  { label: 'Rose', bg: { type: 'color', value: 'var(--them-color5-light)' } },
  { label: 'Mauve', bg: { type: 'color', value: 'var(--them-color5-dark)' } },
];

export const IMAGE_BACKGROUNDS: BackgroundPreset[] = [
  { label: 'Bird', bg: { type: 'image', value: '/bird.jpg' } },
  { label: 'Blackboard', bg: { type: 'image', value: '/blackboard.jpg' } },
  { label: 'Sticky notes', bg: { type: 'image', value: '/stickyNotes.jpg' } },
];

// Used when a theme color can't be resolved (for example before the CSS has loaded).
export const DEFAULT_CUSTOM_COLOR = '#b3877a';

// Turns var(--them-color3-dark) into its hex value, so the color picker can read it.
// Anything that isn't a var(--token) (a hex the user typed, say) is returned untouched,
// which keeps the picker's hex text box editable while typing.
export const resolveCssColor = (value: string): string => {
  const match = /^var\((--[\w-]+)\)$/.exec(value.trim());
  if (!match || typeof window === 'undefined') return value;
  const resolved = getComputedStyle(document.documentElement).getPropertyValue(match[1]).trim();
  return resolved || DEFAULT_CUSTOM_COLOR;
};