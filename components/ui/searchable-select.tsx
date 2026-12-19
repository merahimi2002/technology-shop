'use client';

import { useId, useRef, useState, useLayoutEffect } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import { useTranslations } from 'next-intl';

type Option = { value: string; label: string; keywords?: string };
type Props = {
  label: string;
  value: string;
  options: readonly Option[];
  onChange: (value: string) => void;
  allLabel?: string;
  required?: boolean;
};

function normalize(text: string) {
  return text
    .toLowerCase()
    .replaceAll('ي', 'ی')
    .replaceAll('ك', 'ک')
    .replace(/[۰-۹]/g, (digit) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
    .replace(/[\s\u200c]+/g, '');
}

export function SearchableSelect({
  label,
  value,
  options,
  onChange,
  allLabel,
  required,
}: Props) {
  const t = useTranslations('searchableSelect');
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const current =
    options.find((item) => item.value === value)?.label ?? allLabel ?? label;
  const term = open ? normalize(query) : '';
  const matches = term
    ? options.filter(
        (item) =>
          normalize(item.label).includes(term) ||
          (item.keywords && normalize(item.keywords).includes(term)),
      )
    : options;
  const rows =
    open && allLabel && !term
      ? [{ value: '', label: allLabel }, ...matches]
      : matches;
  const index = Math.min(active, rows.length - 1);

  useLayoutEffect(() => {
    const button = trigger.current;
    const menu = panel.current;
    if (!open || !button || !menu) return;
    function position() {
      if (!button || !menu) return;
      const rect = button.getBoundingClientRect();
      const width = Math.min(Math.max(rect.width, 280), window.innerWidth - 24);
      const left =
        getComputedStyle(button).direction === 'rtl'
          ? rect.right - width
          : rect.left;
      const below = window.innerHeight - rect.bottom;
      const above = below < 280 && rect.top > below;
      Object.assign(menu.style, {
        width: width + 'px',
        left:
          Math.max(12, Math.min(left, window.innerWidth - width - 12)) + 'px',
        top: above ? 'auto' : rect.bottom + 6 + 'px',
        bottom: above ? window.innerHeight - rect.top + 6 + 'px' : 'auto',
        maxHeight:
          Math.max(100, Math.min(340, (above ? rect.top : below) - 18)) + 'px',
      });
    }
    position();

    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);
    return () => {
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position, true);
    };
  }, [open]);

  useLayoutEffect(() => {
    if (open)
      list.current?.children[index]?.scrollIntoView({ block: 'nearest' });
  }, [open, index, query]);

  function close() {
    panel.current?.hidePopover();
    trigger.current?.focus({ preventScroll: true });
  }
  function choose(option: Option) {
    close();
    if (option.value !== value) onChange(option.value);
  }

  return (
    <>
      <div
        className={
          allLabel
            ? 'relative w-56 min-w-0 max-w-full'
            : 'relative w-full min-w-0'
        }
      >
        <button
          ref={trigger}
          type="button"
          popoverTarget={id}
          aria-label={label + ' ' + current}
          aria-expanded={open}
          aria-haspopup="listbox"
          className={`btn btn-soft btn-primary w-full min-w-0 justify-between gap-2 font-medium ${allLabel ? 'btn-sm' : ''}`}
        >
          <span
            className={`min-w-0 flex-1 truncate text-start ${allLabel && !required ? 'pe-7' : ''}`}
          >
            {current}
          </span>
          <ChevronDown
            size={16}
            aria-hidden
            className={open ? 'shrink-0 rotate-180' : 'shrink-0'}
          />
        </button>
        {allLabel && !required && value && (
          <button
            type="button"
            className="btn btn-square btn-xs btn-soft btn-error absolute end-9 top-1/2 -translate-y-1/2"
            aria-label={t('clear', { label })}
            title={t('clear', { label })}
            onClick={() => {
              close();
              onChange('');
            }}
          >
            <X size={16} aria-hidden />
          </button>
        )}
      </div>
      <div
        id={id}
        ref={panel}
        popover="auto"
        className="fixed inset-auto m-0 rounded-box border border-base-content/10 bg-base-100 p-2 text-base-content shadow-xl [&:popover-open]:flex [&:popover-open]:flex-col"
        onToggle={(event) => {
          if (event.newState === 'open')
            input.current?.focus({ preventScroll: true });
        }}
        onBeforeToggle={(event) => {
          const visible = event.newState === 'open';
          if (visible) {
            setQuery('');
            setActive(
              Math.max(
                0,
                options.findIndex((item) => item.value === value) +
                  (allLabel ? 1 : 0),
              ),
            );
          }
          setOpen(visible);
        }}
      >
        <label className="input input-sm w-full shrink-0">
          <Search size={16} aria-hidden className="text-primary" />
          <input
            ref={input}
            role="combobox"
            aria-label={label}
            aria-required={required}
            aria-autocomplete="list"
            aria-expanded={open}
            aria-controls={id + '-list'}
            aria-activedescendant={
              open && index >= 0 ? id + '-' + index : undefined
            }
            autoComplete="off"
            placeholder={t('search')}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing) return;
              if (event.key === 'Tab') {
                close();
                return;
              }
              if (event.key === 'Escape') {
                event.preventDefault();
                close();
                return;
              }
              if (event.key === 'Enter') {
                event.preventDefault();
                if (rows[index]) choose(rows[index]);
                return;
              }
              if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault();
                if (rows.length)
                  setActive(
                    (index +
                      (event.key === 'ArrowDown' ? 1 : -1) +
                      rows.length) %
                      rows.length,
                  );
              }
            }}
          />
        </label>
        <ul
          ref={list}
          id={id + '-list'}
          role="listbox"
          aria-label={label}
          className="mt-2 min-h-0 overflow-y-auto overscroll-contain text-sm"
        >
          {open &&
            rows.map((item, i) => (
              <li
                key={item.value}
                id={id + '-' + i}
                role="option"
                aria-selected={value === item.value}
                className={`flex cursor-pointer items-center justify-between gap-2 rounded-field px-3 py-2 text-start hover:bg-base-200 aria-selected:font-semibold aria-selected:text-primary ${i === index ? 'bg-primary/10' : ''}`}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(item)}
              >
                <bdi className="min-w-0 wrap-anywhere">{item.label}</bdi>
                {value === item.value && (
                  <Check size={16} aria-hidden className="shrink-0" />
                )}
              </li>
            ))}
        </ul>
        {!rows.length && (
          <p
            role="status"
            className="p-3 text-center text-sm text-base-content/65"
          >
            {t('empty')}
          </p>
        )}
      </div>
    </>
  );
}
