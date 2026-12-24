'use client';
import { useId } from 'react';
import { useFormatter } from 'next-intl';
import { cn } from '@/lib/utils';
export const colors = [
  {
    radio: 'radio-secondary',
    labelClass: 'text-secondary hover:bg-secondary/5',
    mode: 'bg-secondary/20',
    focus: 'has-focus-visible:outline-secondary',
    badge: 'badge-secondary',
    icon: 'text-secondary',
    border: 'border-secondary',
  },
  {
    radio: 'radio-primary',
    labelClass: 'text-primary hover:bg-primary/5',
    mode: 'bg-primary/20',
    focus: 'has-focus-visible:outline-primary',
    badge: 'badge-primary',
    icon: 'text-primary',
    border: 'border-primary',
  },
  {
    radio: 'radio-accent',
    labelClass: 'text-accent hover:bg-accent/5',
    mode: 'bg-accent/20',
    focus: 'has-focus-visible:outline-accent',
    badge: 'badge-accent',
    icon: 'text-accent',
    border: 'border-accent',
  },
] as const;
export function SizeSwitch<T extends number>({
  choices,
  column,
  label,
  value,
  onChange,
  maximum = Infinity,
  zeroLabel,
}: {
  label: string;
  choices: readonly T[];
  value: number;
  onChange: (n: T) => void;
  maximum?: number;
  zeroLabel?: string;
  column?: number;
}) {
  const format = useFormatter();
  const name = useId();
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold">
      <span id={name}>{label}</span>
      <div
        role="radiogroup"
        aria-labelledby={name}
        className="flex flex-wrap items-center gap-1"
      >
        {choices.map((n, i) => {
          const color = colors[column ?? i % colors.length];
          return (
            <label
              key={n}
              className={cn(
                'flex min-h-10 cursor-pointer items-center gap-1.5 rounded-field px-2 tabular-nums has-disabled:cursor-not-allowed has-disabled:opacity-50',
                color.labelClass,
              )}
            >
              <input
                type="radio"
                name={name}
                value={n}
                className={cn('radio radio-sm', color.radio)}
                disabled={n > maximum}
                checked={value === n && n <= maximum}
                onChange={() => onChange(n)}
              />
              {n === 0 ? zeroLabel : format.number(n)}
            </label>
          );
        })}
      </div>
    </div>
  );
}
