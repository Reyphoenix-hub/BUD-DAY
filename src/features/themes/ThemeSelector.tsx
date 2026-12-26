import { Check } from 'lucide-react';
import { useTheme } from './ThemeContext';
import { THEMES } from './themes';

export function ThemeSelector() {
  const { themeId, setTheme } = useTheme();

  return (
    <div
      className="grid grid-cols-1 gap-3 sm:grid-cols-2"
      role="radiogroup"
      aria-label="Choose a paper theme"
    >
      {THEMES.map((theme) => {
        const isSelected = theme.id === themeId;
        return (
          <button
            key={theme.id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => setTheme(theme.id)}
            className={`press-tactile group relative flex min-h-[112px] w-full flex-col justify-between rounded-[12px] border p-4 text-left cursor-pointer ${
              isSelected
                ? 'border-[var(--bd-accent-strong)] ring-1 ring-[var(--bd-accent-strong)]'
                : 'border-[var(--bd-border)] hover:border-[var(--bd-border-strong)]'
            }`}
            style={{
              backgroundColor: theme.bgColor,
              color: theme.textColor,
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-display text-lg font-medium leading-tight">
                  {theme.name}
                </div>
                <p
                  className="mt-1 text-xs leading-snug opacity-75"
                  style={{ color: theme.textColor }}
                >
                  {theme.mode === 'dark' ? 'Dark paper' : 'Light paper'} ·{' '}
                  {theme.subtitle}
                </p>
              </div>
              <span
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-opacity"
                style={{
                  borderColor: isSelected
                    ? theme.textColor
                    : `${theme.textColor}33`,
                  backgroundColor: isSelected ? theme.textColor : 'transparent',
                  color: theme.bgColor,
                  opacity: isSelected ? 1 : 0.45,
                }}
                aria-hidden="true"
              >
                {isSelected && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
              </span>
            </div>

            <div className="mt-4 flex items-center gap-2" aria-hidden="true">
              {theme.swatches.map((hex) => (
                <span
                  key={hex}
                  className="h-5 w-7 rounded-[4px] border border-black/10"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </button>
        );
      })}
    </div>
  );
}
