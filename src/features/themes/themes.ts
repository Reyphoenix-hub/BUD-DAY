import type { ThemeDefinition, ThemeId } from '@/src/types';

export const DEFAULT_THEME_ID: ThemeId = 'keepsake';

export const THEMES: ThemeDefinition[] = [
  {
    id: 'keepsake',
    name: 'The Keepsake',
    mode: 'light',
    subtitle: 'Warm parchment, antique gold, muted sage',
    swatches: ['#F5EFE3', '#E5D5B8', '#D9B98B', '#A5B49A'],
    textColor: '#37362F',
    bgColor: '#F5EFE3',
    surfaceColor: '#E5D5B8',
    accentColor: '#D9B98B',
  },
  {
    id: 'greenhouse',
    name: 'The Greenhouse',
    mode: 'light',
    subtitle: 'Soft botanical paper, eucalyptus, natural linen',
    swatches: ['#EDF0E4', '#D7E1CE', '#A6B99B', '#C8B89B'],
    textColor: '#39483C',
    bgColor: '#EDF0E4',
    surfaceColor: '#D7E1CE',
    accentColor: '#A6B99B',
  },
  {
    id: 'postcard',
    name: 'The Postcard',
    mode: 'light',
    subtitle: 'Soft rose stationery, dusty coral, muted peach',
    swatches: ['#F5EAE5', '#E6C7C0', '#C98F91', '#D8B78D'],
    textColor: '#594342',
    bgColor: '#F5EAE5',
    surfaceColor: '#E6C7C0',
    accentColor: '#C98F91',
  },
  {
    id: 'midnight',
    name: 'The Midnight Journal',
    mode: 'dark',
    subtitle: 'Nocturnal slate grain, quiet silver accents',
    swatches: ['#171E2B', '#252F40', '#39465B', '#9AAEC7'],
    textColor: '#D8D9DE',
    bgColor: '#171E2B',
    surfaceColor: '#252F40',
    accentColor: '#9AAEC7',
  },
  {
    id: 'archive',
    name: 'The Enchanted Archive',
    mode: 'dark',
    subtitle: 'Deep forest paper, moss tones, antique copper',
    swatches: ['#17231F', '#26372E', '#3E5142', '#A58B68'],
    textColor: '#D0C2A4',
    bgColor: '#17231F',
    surfaceColor: '#26372E',
    accentColor: '#A58B68',
  },
];

export const THEME_MAP: Record<ThemeId, ThemeDefinition> = THEMES.reduce(
  (acc, theme) => {
    acc[theme.id] = theme;
    return acc;
  },
  {} as Record<ThemeId, ThemeDefinition>
);

export function isValidThemeId(value: unknown): value is ThemeId {
  return (
    typeof value === 'string' &&
    Object.prototype.hasOwnProperty.call(THEME_MAP, value)
  );
}
