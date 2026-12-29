'use client';
import { Backdrop, DialogHeading } from '@/components/dialog-parts';
import { useEffect, useRef, useState, useTransition } from 'react';
import { useTranslations } from 'next-intl';
import {
  PanelLeftClose,
  PanelLeftOpen,
  Monitor,
  Tablet,
  Smartphone,
  Eye,
  EyeOff,
  GripVertical,
  Copy,
  Trash2,
  Plus,
  RefreshCw,
  ExternalLink,
  Save,
  RotateCcw,
  RotateCw,
  ChevronDown,
  Layers,
  GalleryHorizontal,
  Grid2X2,
  ShoppingBag,
  Trophy,
  BookOpen,
} from 'lucide-react';
import { BsRocketTakeoff } from 'react-icons/bs';
import { AdminFrame } from '@/components/admin/admin-page-frame';
import { AdminActionButton } from '@/components/admin/admin-action-button';
import { GradientButton } from '@/components/gradient-button';
import {
  createBlock,
  registry,
  kinds,
  moveBlock,
  type Block,
  type Choices,
} from '@/lib/home-layout';
import { useModuleDrag } from './use-module-drag';
import { SizeSwitch } from '@/components/admin/size-switch';
import { sliderCounts } from '@/lib/home-products';
import { saveLayout } from './actions';
import { cn } from '@/lib/utils';
type Version = {
  version: number;
  published: Block[];
  draft: Block[];
  previous: Block[] | null;
};
const icons = {
  slider: GalleryHorizontal,
  categories: Grid2X2,
  latest: ShoppingBag,
  best: Trophy,
  readings: BookOpen,
  showcase: Layers,
};
const devices = [
  ['desktop', 1440, Monitor],
  ['tablet', 768, Tablet],
  ['phone', 390, Smartphone],
] as const;
export function Builder({
  locale,
  initial,
  options,
  offline,
}: {
  locale: string;
  initial: Version;
  options: Choices;
  offline: boolean;
}) {
  const t = useTranslations('builder');
  const sliderLabels = useTranslations('sliderProducts');
  const [saved, setSaved] = useState(initial),
    [rows, setRows] = useState(initial.draft);
  const [selected, select] = useState(''),
    [width, resize] = useState(1440),
    [available, setAvailable] = useState(800);
  const [refresh, reload] = useState(0),
    [ready, connect] = useState(0);
  const [status, notify] = useState<'' | 'saved' | 'live' | 'error'>('');
  const cancel = useTranslations('adminProducts');
  const confirmation = useRef<HTMLDialogElement>(null);
  const [request, ask] = useState<{
    action: 'remove' | 'publish' | 'reset' | 'restore';
    message: string;
    run: () => void;
  } | null>(null);
  useEffect(() => {
    if (request) confirmation.current?.showModal();
  }, [request]);
  const [publishing, setPublishing] = useState(false);
  const [pending, start] = useTransition();
  const frame = useRef<HTMLIFrameElement>(null),
    stage = useRef<HTMLDivElement>(null),
    library = useRef<HTMLDialogElement>(null);
  const [collapsed, collapse] = useState(false);
  const [previewHidden, hidePreview] = useState(false);
  const PanelIcon = collapsed ? PanelLeftOpen : PanelLeftClose;
  const PreviewIcon = previewHidden ? Eye : EyeOff;
  const { drag, target, begin } = useModuleDrag((from, to) =>
    update(moveBlock(rows, from, to)),
  );
  const dirty = JSON.stringify(saved.draft) !== JSON.stringify(rows);
  const published = JSON.stringify(saved.published) === JSON.stringify(rows);
  const scale = Math.min(1, (available || width) / width);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setAvailable(entry.contentRect.width),
    );
    observer.observe(stage.current!);
    function message(e: MessageEvent) {
      if (
        e.origin !== location.origin ||
        e.source !== frame.current?.contentWindow
      )
        return;
      if (e.data?.ready) connect((v) => v + 1);
      if (typeof e.data?.module === 'string') {
        collapse(false);
        select(e.data.module);
        requestAnimationFrame(() =>
          document
            .getElementById('edit-' + e.data.module)
            ?.scrollIntoView({ block: 'nearest' }),
        );
      }
    }
    window.addEventListener('message', message);
    return () => {
      observer.disconnect();
      window.removeEventListener('message', message);
    };
  }, []);
  useEffect(() => {
    const timer = setTimeout(
      () =>
        frame.current?.contentWindow?.postMessage({ rows }, location.origin),
      300,
    );
    return () => clearTimeout(timer);
  }, [rows, ready]);
  useEffect(() => {
    if (!dirty) return;
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = true;
    }
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
  function update(next: Block[]) {
    setRows(next);
    notify('');
  }
  function restore(next: Block[], action: 'reset' | 'restore') {
    if (!dirty) return update(next);
    ask({ action, message: t('discard'), run: () => update(next) });
  }
  function save(publish: boolean) {
    if (pending) return;
    setPublishing(publish);
    start(async () => {
      try {
        const result = await saveLayout(rows, saved.version, publish);
        if (!result) return notify('error');
        setSaved(result);
        notify(publish ? 'live' : 'saved');
      } catch {
        notify('error');
      }
    });
  }
  function insert(m: Block, i: number) {
    const next = rows.slice();
    next.splice(i, 0, m);
    update(next);
    select(m.id);
    requestAnimationFrame(() =>
      document
        .getElementById('edit-' + m.id)
        ?.scrollIntoView({ block: 'nearest' }),
    );
  }
  return (
    <AdminFrame
      solid
      label={t('title')}
      title={t('title')}
      subtitle={t('group')}
      titleBadge={
        <span
          role="status"
          className={cn(
            'badge badge-soft',
            published
              ? 'badge-success'
              : dirty
                ? 'badge-warning'
                : 'badge-info',
            (offline || status === 'error') && 'badge-error',
          )}
        >
          {t(
            offline
              ? 'offline'
              : status || (dirty ? 'dirty' : published ? 'same' : 'pending'),
          )}
        </span>
      }
      action={
        <div className="flex max-w-full flex-wrap items-center gap-2 max-sm:[&>*]:btn-sm">
          <button
            className="btn btn-soft btn-primary btn-circle"
            aria-label={t('reset')}
            title={t('reset')}
            disabled={pending || published}
            onClick={() => restore(saved.published, 'reset')}
          >
            <RotateCcw size={18} aria-hidden />
          </button>
          {saved.previous && (
            <button
              className="btn btn-soft btn-primary btn-circle"
              aria-label={t('restore')}
              title={t('restore')}
              disabled={pending}
              onClick={() => restore(saved.previous!, 'restore')}
            >
              <RotateCw size={18} aria-hidden />
            </button>
          )}
          <AdminActionButton
            className="btn btn-soft btn-success rounded-full px-5"
            pending={pending && !publishing}
            pendingLabel={t('save')}
            icon={Save}
            disabled={pending || offline || !dirty}
            onClick={() => save(false)}
          >
            {t('save')}
          </AdminActionButton>
          <GradientButton
            type="button"
            aria-busy={pending && publishing}
            icon={
              pending && publishing ? (
                <span className="loading loading-spinner size-4 motion-reduce:animate-none" />
              ) : (
                <BsRocketTakeoff className="ltr:rotate-180" />
              )
            }
            disabled={
              pending || offline || published || !rows.some((m) => m.visible)
            }
            aria-haspopup="dialog"
            onClick={() =>
              ask({
                action: 'publish',
                message: t('sure'),
                run: () => save(true),
              })
            }
          >
            {t('publish')}
          </GradientButton>
        </div>
      }
    >
      <div className="mx-3 mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            className="btn btn-soft btn-primary btn-sm btn-circle"
            aria-label={t(collapsed ? 'expand' : 'collapse')}
            title={t(collapsed ? 'expand' : 'collapse')}
            aria-expanded={!collapsed}
            aria-controls="builder-modules"
            onClick={() => {
              if (!collapsed) hidePreview(false);
              collapse(!collapsed);
            }}
          >
            <PanelIcon size={18} className="rtl:-scale-x-100" />
          </button>
          <button
            className="btn btn-soft btn-primary btn-sm btn-circle"
            aria-label={t(previewHidden ? 'showPreview' : 'hidePreview')}
            title={t(previewHidden ? 'showPreview' : 'hidePreview')}
            aria-expanded={!previewHidden}
            aria-controls="builder-preview"
            onClick={() => {
              if (!previewHidden) collapse(false);
              hidePreview(!previewHidden);
            }}
          >
            <PreviewIcon size={18} />
          </button>
        </div>
        <div className="join overflow-hidden rounded-full">
          {devices.map(([key, w, Device]) => (
            <button
              key={key}
              aria-pressed={width === w}
              aria-label={t(key)}
              title={t(key)}
              className={cn(
                'btn join-item btn-sm',
                width === w ? 'btn-primary' : 'btn-ghost',
              )}
              onClick={() => {
                hidePreview(false);
                resize(w);
              }}
            >
              <Device size={16} />
            </button>
          ))}
        </div>
        <button
          className="btn btn-soft btn-primary btn-sm btn-circle"
          aria-label={t('refresh')}
          disabled={previewHidden}
          onClick={() => reload((v) => v + 1)}
        >
          <RefreshCw size={16} />
        </button>
      </div>
      <div
        className={cn(
          'grid min-w-0 gap-3 p-3',
          !collapsed &&
            !previewHidden &&
            'lg:grid-cols-[minmax(20rem,30%)_minmax(0,1fr)]',
        )}
      >
        <fieldset
          id="builder-modules"
          hidden={collapsed}
          disabled={pending}
          className="min-w-0 space-y-2 rounded-2xl border border-base-content/10 bg-base-100 p-3 lg:max-h-[76vh] lg:overflow-y-auto"
        >
          {rows.map((m, i) => {
            const Icon = icons[m.kind],
              open = selected === m.id;
            function patch(p: Partial<Block>) {
              update(rows.map((row) => (row === m ? { ...row, ...p } : row)));
            }
            const sliderId = m.sliderId ?? 'home';
            const availableSlides =
              m.kind === 'slider'
                ? (options.sliders.find((item) => item.id === sliderId)
                    ?.count ?? 0)
                : 0;
            const items = options[m.kind];
            return (
              <div
                id={'edit-' + m.id}
                key={m.id}
                data-builder-row
                className={cn(
                  drag === i && 'border-dashed border-primary bg-primary/5',
                  target === i &&
                    drag < i &&
                    'shadow-[0_3px_0_var(--color-primary)]',
                  target === i &&
                    drag > i &&
                    'shadow-[0_-3px_0_var(--color-primary)]',
                  'rounded-xl border border-base-content/10 p-2',
                  open && 'border-primary bg-primary/5',
                )}
              >
                <div
                  className={cn(
                    'flex cursor-grab select-none items-center gap-1 active:cursor-grabbing',
                    drag === i &&
                      'relative z-10 rounded-lg bg-base-100 shadow-lg ring-2 ring-primary',
                  )}
                  onPointerDown={(e) => {
                    if (
                      e.pointerType !== 'touch' ||
                      (e.target as Element).closest('[data-handle]')
                    )
                      begin(e, i);
                  }}
                >
                  <span
                    data-handle
                    className="touch-none cursor-grab flex h-9 w-6 shrink-0 items-center justify-center text-base-content/60"
                    title={t('drag')}
                  >
                    <GripVertical size={18} />
                  </span>
                  <button
                    aria-expanded={open}
                    aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown"
                    onKeyDown={(e) => {
                      if (
                        !e.altKey ||
                        !['ArrowUp', 'ArrowDown'].includes(e.key)
                      )
                        return;
                      e.preventDefault();
                      update(
                        moveBlock(rows, i, i + (e.key === 'ArrowUp' ? -1 : 1)),
                      );
                    }}
                    className="flex min-w-0 flex-1 cursor-grab items-center gap-1 text-start text-sm font-semibold active:cursor-grabbing"
                    onClick={() => {
                      select(open ? '' : m.id);
                      if (!open)
                        frame.current?.contentWindow?.postMessage(
                          { focus: m.id },
                          location.origin,
                        );
                    }}
                  >
                    <Icon size={17} className="shrink-0 text-primary" />
                    <span className="min-w-0 wrap-anywhere">
                      {(locale === 'fa' ? m.fa : m.en) || t(m.kind)}
                    </span>
                    <ChevronDown
                      size={14}
                      className={cn('ms-auto', open && 'rotate-180')}
                    />
                  </button>
                  <div
                    className="flex shrink-0 cursor-default gap-1"
                    onPointerDown={(e) => e.stopPropagation()}
                  >
                    <button
                      title={t(m.visible ? 'hide' : 'show')}
                      className="btn btn-soft btn-primary btn-sm btn-circle"
                      aria-label={t(m.visible ? 'hide' : 'show')}
                      onClick={() => patch({ visible: !m.visible })}
                    >
                      {m.visible ? <Eye size={16} /> : <EyeOff size={16} />}
                    </button>
                    <button
                      title={t('copy')}
                      aria-label={t('copy')}
                      className="btn btn-soft btn-secondary btn-sm btn-circle"
                      disabled={rows.length >= 24}
                      onClick={() =>
                        insert({ ...m, id: crypto.randomUUID() }, i + 1)
                      }
                    >
                      <Copy size={16} />
                    </button>
                    <button
                      title={t('remove')}
                      aria-label={t('remove')}
                      className="btn btn-soft btn-error btn-sm btn-circle"
                      aria-haspopup="dialog"
                      onClick={() =>
                        ask({
                          action: 'remove',
                          message: t('confirm'),
                          run: () => update(rows.filter((row) => row !== m)),
                        })
                      }
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                {open && (
                  <div className="space-y-3 px-1 py-2 text-sm">
                    {!['slider', 'showcase'].includes(m.kind) &&
                      (['fa', 'en'] as const).map((lang) => (
                        <label key={lang} className="block">
                          {t(lang)}
                          <input
                            dir={lang === 'fa' ? 'rtl' : 'ltr'}
                            className="input input-sm mt-1 w-full"
                            maxLength={80}
                            value={m[lang]}
                            onChange={(e) => patch({ [lang]: e.target.value })}
                          />
                        </label>
                      ))}
                    {m.kind === 'slider' && (
                      <>
                        <label className="block">
                          {t('chooseSlider')}
                          <select
                            className="select select-sm mt-1 w-full"
                            value={sliderId}
                            onChange={(e) =>
                              patch({
                                sliderId: e.target.value,
                                count:
                                  options.sliders.find(
                                    (item) => item.id === e.target.value,
                                  )?.count || sliderCounts.length,
                                ids: [],
                                custom: false,
                              })
                            }
                          >
                            {options.sliders.map((s) => (
                              <option
                                key={s.id}
                                value={s.id}
                                disabled={!s.available}
                              >
                                {s.label}
                                {!s.available ? ' · ' + t('emptySlider') : ''}
                              </option>
                            ))}
                          </select>
                        </label>
                        {availableSlides > 0 && (
                          <SizeSwitch
                            choices={sliderCounts.slice(0, availableSlides)}
                            label={sliderLabels('slideCount')}
                            value={Math.min(m.count, availableSlides)}
                            onChange={(count) => patch({ count })}
                          />
                        )}
                      </>
                    )}
                    {m.kind !== 'slider' && (
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          className="toggle toggle-primary toggle-sm"
                          checked={m.custom}
                          onChange={() => patch({ custom: !m.custom })}
                        />
                        {t('custom')}
                      </label>
                    )}
                    {m.kind !== 'slider' && m.custom && (
                      <>
                        {(m.kind === 'latest' || m.kind === 'showcase') && (
                          <label className="flex items-center justify-between">
                            {t('count')}
                            <select
                              className="select select-sm w-20"
                              value={m.count}
                              onChange={(e) =>
                                patch({ count: Number(e.target.value) })
                              }
                            >
                              {Array.from(
                                { length: m.kind === 'latest' ? 12 : 3 },
                                (_, j) => (
                                  <option key={j}>{j + 1}</option>
                                ),
                              )}
                            </select>
                          </label>
                        )}
                        <select
                          aria-label={t('choose')}
                          value=""
                          className="select select-sm w-full"
                          disabled={
                            m.ids.length >= (m.kind === 'showcase' ? 3 : 12)
                          }
                          onChange={(e) =>
                            patch({ ids: [...m.ids, e.target.value] })
                          }
                        >
                          <option disabled value="">
                            {t('choose')}
                          </option>
                          {items
                            .filter((x) => !m.ids.includes(x.id))
                            .map((x) => (
                              <option key={x.id} value={x.id}>
                                {x.label || x.id}
                              </option>
                            ))}
                        </select>
                        {m.ids.map((id, j) => (
                          <div className="flex items-center gap-1" key={id}>
                            <span className="min-w-0 flex-1 truncate">
                              {items.find((x) => x.id === id)?.label ||
                                t('missing')}
                            </span>
                            <select
                              className="select select-xs w-16"
                              aria-label={t('position')}
                              value={j}
                              onChange={(e) =>
                                patch({
                                  ids: moveBlock(
                                    m.ids,
                                    j,
                                    Number(e.target.value),
                                  ),
                                })
                              }
                            >
                              {m.ids.map((key, index) => (
                                <option key={key} value={index}>
                                  {index + 1}
                                </option>
                              ))}
                            </select>
                            <button
                              className="btn btn-ghost btn-xs"
                              aria-label={t('remove')}
                              onClick={() =>
                                patch({ ids: m.ids.filter((x) => x !== id) })
                              }
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        ))}
                      </>
                    )}
                    <a
                      className="btn btn-soft btn-primary w-full rounded-full"
                      href={
                        '/' +
                        locale +
                        '/admin/' +
                        registry[m.kind] +
                        (m.kind === 'slider'
                          ? '?slider=' + encodeURIComponent(sliderId)
                          : '')
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {t('edit')}
                      <ExternalLink size={14} />
                    </a>
                  </div>
                )}
              </div>
            );
          })}
          <button
            className="btn btn-primary btn-soft w-full rounded-full"
            disabled={rows.length >= 24}
            onClick={() => library.current?.showModal()}
          >
            <Plus size={16} />
            {t(rows.length >= 24 ? 'limit' : 'add')}
          </button>
        </fieldset>
        <section
          hidden={previewHidden}
          id="builder-preview"
          className="min-w-0 rounded-2xl border border-base-content/10 bg-base-100 p-3"
        >
          <div
            ref={stage}
            className="relative h-[63vh] overflow-hidden rounded-xl ring-1 ring-base-content/10"
          >
            <iframe
              key={refresh}
              ref={frame}
              title={t('preview')}
              src={'/' + locale + '/homepage-preview'}
              className="absolute left-1/2 origin-top border-0 bg-base-100"
              style={{
                width,
                height: 100 / scale + '%',
                transform: 'translateX(-50%) scale(' + scale + ')',
              }}
            />
          </div>
          <p className="mt-2 text-xs opacity-70">{t('hint')}</p>
        </section>
      </div>
      <dialog
        className="modal"
        ref={confirmation}
        aria-labelledby="builder-confirm-title"
        aria-describedby="builder-confirm-message"
        onClose={() => ask(null)}
      >
        {request && (
          <>
            <div className="modal-box">
              <DialogHeading
                id="builder-confirm-title"
                title={t(request.action)}
              />
              <p
                className="mt-4 text-sm leading-7 text-base-content/70"
                id="builder-confirm-message"
              >
                {request.message}
              </p>
              <div className="modal-action">
                <button
                  type="button"
                  className="btn btn-ghost rounded-full"
                  onClick={() => confirmation.current?.close()}
                >
                  {cancel('cancel')}
                </button>
                <button
                  type="button"
                  className={cn(
                    'btn rounded-full',
                    request.action === 'remove' ? 'btn-error' : 'btn-primary',
                  )}
                  disabled={pending}
                  onClick={() => {
                    confirmation.current?.close();
                    request.run();
                  }}
                >
                  {t(request.action)}
                </button>
              </div>
            </div>
            <Backdrop />
          </>
        )}
      </dialog>
      <dialog className="modal" ref={library}>
        <div className="modal-box">
          <h2 className="mb-4 text-lg font-bold">{t('add')}</h2>
          <div className="grid grid-cols-2 gap-3">
            {kinds.map((k) => {
              const Icon = icons[k];
              return (
                <button
                  key={k}
                  className="btn btn-soft h-24 flex-col rounded-2xl"
                  onClick={() => {
                    library.current?.close();
                    insert(createBlock(k, crypto.randomUUID()), rows.length);
                  }}
                >
                  <Icon className="text-primary" />
                  {t(k)}
                </button>
              );
            })}
          </div>
          <form method="dialog" className="modal-action">
            <button className="btn btn-soft rounded-full">{t('close')}</button>
          </form>
        </div>
        <form method="dialog" className="modal-backdrop">
          <button>{t('close')}</button>
        </form>
      </dialog>
    </AdminFrame>
  );
}
