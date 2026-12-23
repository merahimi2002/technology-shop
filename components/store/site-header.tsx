'use client';

import { useSkeletonPreview } from '@/components/dev-skeleton-preview';
import { useTranslations } from 'next-intl';

import Link from 'next/link';
import { signOut, useSession } from 'next-auth/react';
import { useLocale } from 'next-intl';
import { PiShoppingCartFill, PiShoppingCartLight } from 'react-icons/pi';
import { TbScale, TbScaleFilled } from 'react-icons/tb';
import {
  Suspense,
  use,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type RefObject,
} from 'react';
import {
  ArrowUpLeft,
  ChevronDown,
  Ellipsis,
  UserRound,
  Heart,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Menu,
  Search,
  Palette,
  Pencil,
} from 'lucide-react';
import { ModalCloseButton } from '@/components/modal-close-button';
import { AccountAvatar } from '@/components/store/account-avatar';
import { AccountRoleBadge } from '@/components/store/account-role-badge';
import { canAccessAdmin } from '@/lib/auth/admin-access';
import { minimumComparisonProducts } from '@/lib/product-comparison';
import { GradientButton } from '@/components/gradient-button';
import { Logo } from '@/components/logo';
import { LanguageSwitcher } from '@/components/language-switcher';
import { ThemeSwitcher } from '@/components/theme-switcher';
import { ThemeToggle } from '@/components/theme-toggle';
import { ImagePreview } from '@/components/ui/image-preview';
import { usePathname, useRouter } from 'next/navigation';
import { StorefrontSelectionList } from './storefront-selection-list';
import {
  useStorefrontSelections,
  type StorefrontCollection,
} from './storefront-selections';

const actionButtonClass =
  'btn btn-ghost btn-circle h-8 min-h-8 w-8 border-0 bg-base-content/7 p-0 shadow-none [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[conic-gradient(from_90deg,var(--color-primary)_0%,var(--color-secondary)_50%,var(--color-primary)_100%)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-primary-content';

const selectionButtonClass =
  'group/selection btn btn-soft btn-circle relative size-8 min-h-8 border-0 p-0 shadow-none hover:text-white!';

const selectionPreviewLimit = 3;

function SelectionBadge({ count, color }: { count: number; color: string }) {
  const locale = useLocale();
  if (!count) return null;

  return (
    <span
      aria-hidden="true"
      className={`badge badge-xs pointer-events-none absolute -end-1 -top-1 min-w-4 rounded-full px-0.5 tabular-nums group-hover/selection:text-white! ${color}`}
    >
      {new Intl.NumberFormat(locale).format(count)}
    </span>
  );
}

function SearchForm({
  inputRef,
  onSearch,
}: {
  inputRef?: RefObject<HTMLInputElement | null>;
  onSearch: (query: string) => void;
}) {
  const t = useTranslations();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const query = String(data.get('q') ?? '').trim();
    if (query) onSearch(query);
  }
  return (
    <form
      role="search"
      onSubmit={submit}
      className="header-search border border-base-content/8 bg-base-200/66 shadow-none focus-within:outline-2 focus-within:outline-secondary [&_input::placeholder]:text-base-content/48 [&_input:focus]:outline-none flex w-full h-12 gap-3 px-[16px_5px] rounded-[13px] outline-offset-[3px] [&_input]:min-w-0 [&_input]:w-full [&_input]:h-full [&_input]:text-[13px] [@media(max-width:1023px)]:h-11 input"
    >
      <Search
        size={20}
        className="shrink-0 text-secondary"
        aria-hidden="true"
      />
      <input
        ref={inputRef}
        name="q"
        type="search"
        maxLength={120}
        required
        aria-label={t('search.title')}
        placeholder={t('search.placeholder')}
        autoComplete="off"
      />
      <kbd className="hidden text-base-content/40 lg:block" aria-hidden="true">
        {t('search.shortcut')}
      </kbd>
      <button
        className="search-submit min-h-9 h-9 w-9 rounded-[9px] btn btn-ghost btn-square"
        type="submit"
        aria-label={t('search.submit')}
      >
        <ArrowUpLeft className="ltr:rotate-90" size={19} />
      </button>
    </form>
  );
}

type StoreCategories =
  { id: string; href: string; name: string; image: string | null }[] | null;

function CategoryMenuItems({
  categories,
  close,
  mobile = false,
}: {
  categories: Promise<StoreCategories>;
  close: () => void;
  mobile?: boolean;
}) {
  const t = useTranslations('categories');
  const items = use(categories);
  if (!items?.length)
    return (
      <li className="px-3 py-2 text-sm text-base-content/70">
        {t(items === null ? 'unavailable' : 'empty')}
      </li>
    );
  return items.map((item) => (
    <li key={item.id}>
      <Link
        href={item.href}
        prefetch={false}
        onNavigate={close}
        className={mobile ? 'min-h-12' : undefined}
      >
        <span className="size-8 shrink-0" aria-hidden="true">
          <ImagePreview image={item.image} size={32} />
        </span>
        <span>{item.name}</span>
        <ArrowUpLeft
          size={mobile ? 16 : 15}
          className="ms-auto text-base-content/40 ltr:rotate-90"
        />
      </Link>
    </li>
  ));
}

export function SiteHeader({
  categories,
  routeLocale,
}: {
  categories: Promise<StoreCategories>;
  routeLocale: string;
}) {
  const locale = useLocale();
  const pathname = usePathname();
  const t = useTranslations();
  const { selections } = useStorefrontSelections();
  const CompareIcon = selections.compare.length ? TbScaleFilled : TbScale;
  const CartIcon = selections.cart.length
    ? PiShoppingCartFill
    : PiShoppingCartLight;
  const selectionLabel = (label: string, count: number) =>
    count ? t('productSelections.countLabel', { label, count }) : label;
  const skeletonPreview = useSkeletonPreview();
  const { data: session, status } = useSession();
  const accountUser =
    !skeletonPreview && status === 'authenticated' ? session?.user : undefined;
  const showAdminLink = accountUser ? canAccessAdmin(accountUser.role) : false;
  const catalogLinks = [
    {
      key: 'store-all-products',
      href: `/${locale}/products`,
      label: t('navigation.allProducts'),
    },
    {
      key: 'store-new-arrivals',
      href: `/${locale}#latest-products`,
      label: t('navigation.newArrivals'),
    },
    {
      key: 'store-special-offers',
      href: `/${locale}/offers`,
      label: t('navigation.specialOffers'),
    },
    {
      key: 'store-articles',
      href: `/${locale}/articles`,
      label: t('articles.archive'),
    },
  ];
  const accountHref = `/${locale}/account`;
  const account = useRef<HTMLDialogElement>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutFailed, setSignOutFailed] = useState(false);
  const mobileMenu = useRef<HTMLDialogElement>(null);
  const preferences = useRef<HTMLDialogElement>(null);
  const cart = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const results = useRef<HTMLDialogElement>(null);
  const searchDialog = useRef<HTMLDialogElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const categoryMenu = useRef<HTMLDetailsElement>(null);
  const [result, setResult] = useState<{
    title: string;
    detail: string;
    collection?: Exclude<StorefrontCollection, 'cart'>;
  }>({
    title: t('navigation.products'),
    detail: '',
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('account') === 'signin') {
      const callbackUrl = params.get('callbackUrl');
      const query = callbackUrl
        ? `?${new URLSearchParams({ callbackUrl })}`
        : '';
      router.replace(`/${locale}/account${query}`);
    }
    function shortcuts(event: KeyboardEvent) {
      if (event.key === 'Escape' && categoryMenu.current)
        categoryMenu.current.open = false;
      const target = event.target;
      if (
        event.key !== '/' ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        document.querySelector('dialog[open]') ||
        (target instanceof HTMLElement &&
          (target.isContentEditable ||
            target.closest('input, textarea, select')))
      )
        return;
      event.preventDefault();
      searchDialog.current?.showModal();
      searchInput.current?.focus();
    }
    document.addEventListener('keydown', shortcuts);
    return () => document.removeEventListener('keydown', shortcuts);
  }, [locale, router]);

  function showResults(
    title: string,
    detail: string,
    collection?: Exclude<StorefrontCollection, 'cart'>,
  ) {
    setResult({ title, detail, collection });
    categoryMenu.current?.removeAttribute('open');
    mobileMenu.current?.close();
    searchDialog.current?.close();
    results.current?.showModal();
  }
  const search = (query: string) =>
    showResults(t('search.resultsTitle', { query }), t('search.empty'));

  function closeCategoryMenus() {
    categoryMenu.current?.removeAttribute('open');
    mobileMenu.current?.close();
  }

  async function logout() {
    setSigningOut(true);
    setSignOutFailed(false);
    try {
      await signOut({ redirect: false });
      account.current?.close();
    } catch {
      setSignOutFailed(true);
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <>
      <a
        href="#main-content"
        className="skip-link focus:top-3 fixed -top-[100px] start-6 z-[100] btn btn-primary"
      >
        {t('common.skipToContent')}
      </a>
      <header
        data-store-header-locale={routeLocale}
        className="store-header sticky top-5 z-[30] w-[calc(100%_-_64px)] [margin:24px_auto_0] [@media(max-width:1023px)]:top-3 [@media(max-width:1023px)]:w-[calc(100%_-_40px)] [@media(max-width:1023px)]:mt-4"
        aria-label={t('header.label')}
      >
        <div className="glass-header rounded-[24px] [@media(max-width:1023px)]:rounded-[20px]">
          <div className="navbar header-main flex-wrap gap-4 xl:flex-nowrap xl:gap-7 min-h-[98px] px-7 py-4 [@media(max-width:1023px)]:gap-2.5 [@media(max-width:1023px)]:min-h-[82px] [@media(max-width:1023px)]:px-4 [@media(max-width:1023px)]:py-3 [@media(max-width:390px)]:px-[10px] [@media(max-width:390px)]:gap-0.5">
            <button
              className="btn btn-ghost btn-square lg:hidden"
              type="button"
              aria-label={t('navigation.openMenu')}
              aria-controls="store-mobile-menu"
              onClick={() => mobileMenu.current?.showModal()}
            >
              <Menu size={23} strokeWidth={1.7} />
            </button>
            <Link
              href={locale === 'en' ? '/en' : '/'}
              data-locale-motion="store-brand"
              className="brand-link flex items-center gap-0.5 shrink-0 no-underline [@media(max-width:1023px)]:me-auto [@media(max-width:1023px)]:[&_svg]:w-[49px] [@media(max-width:1023px)]:[&_svg]:h-[49px] [@media(max-width:390px)]:gap-0 [@media(max-width:390px)]:[&_svg]:w-[42px] [@media(max-width:390px)]:[&_svg]:h-[42px]"
              aria-label={t('brand.homeLabel')}
            >
              <Logo
                label={t('brand.name')}
                width={62}
                height={62}
                aria-hidden="true"
              />
              <span className="brand-type flex flex-col gap-0.5 [&_strong]:text-[26px] [&_strong]:font-bold [&_strong]:leading-[1.2] [&_strong]:tracking-[-1px] [&_strong]:whitespace-nowrap [&>_span]:text-[9px] [&>_span]:font-semibold [&>_span]:tracking-[3px] [@media(max-width:1023px)]:[&_strong]:text-[23px] [@media(max-width:1023px)]:[&>_span]:text-[7px] [@media(max-width:1023px)]:[&>_span]:tracking-[2px] [@media(max-width:390px)]:[&_strong]:text-[21px]">
                <strong>
                  {t('brand.name')}
                  <span className="brand-dot text-secondary">
                    {t('brand.dot')}
                  </span>
                </strong>
              </span>
            </Link>
            <div
              data-locale-motion="store-navigation"
              className="header-nav order-last flex w-full min-w-0 items-center justify-center xl:order-none xl:w-auto xl:flex-1 xl:justify-start"
            >
              <nav
                aria-label={t('navigation.label')}
                className="nav-links flex min-w-0 flex-wrap items-center justify-center gap-x-3 sm:gap-x-5 xl:flex-nowrap xl:gap-x-6"
              >
                <details
                  ref={categoryMenu}
                  className="dropdown category-dropdown hidden shrink-0 lg:block"
                  data-locale-motion="store-categories"
                  onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget))
                      event.currentTarget.open = false;
                  }}
                >
                  <summary className="btn btn-ghost category-trigger border-0 bg-transparent shadow-none [&::marker]:hidden [&::-webkit-details-marker]:hidden [&>svg:last-child]:ms-1 h-[38px] min-h-[38px] p-0 gap-[9px] text-[13px] font-semibold text-secondary">
                    <LayoutGrid size={18} />
                    <span>{t('navigation.categories')}</span>
                    <ChevronDown size={15} />
                  </summary>
                  <ul
                    className="dropdown-content menu category-menu max-h-[min(65vh,28rem)] flex-nowrap overflow-y-auto border border-base-300 [&_a>svg:first-child]:text-secondary min-w-70 mt-[17px] p-2.5 rounded-[16px] bg-base-100 [&_a]:min-h-12 [&_a]:gap-3.5 [&_a]:text-[13px]"
                    aria-label={t('navigation.categories')}
                  >
                    <Suspense
                      fallback={
                        <li className="px-3 py-2 text-sm text-base-content/70">
                          {t('categories.loading')}
                        </li>
                      }
                    >
                      <CategoryMenuItems
                        categories={categories}
                        close={closeCategoryMenus}
                      />
                    </Suspense>
                  </ul>
                </details>
                <span
                  className="nav-divider hidden h-[17px] w-px bg-base-content/12 lg:block"
                  aria-hidden="true"
                />
                {catalogLinks.map(({ key, href, label }) => (
                  <Link
                    key={key}
                    href={href}
                    data-locale-motion={key}
                    aria-current={pathname === href ? 'page' : undefined}
                    className="nav-link flex min-h-9 items-center gap-1.5 whitespace-nowrap text-xs hover:text-secondary aria-[current=page]:font-semibold aria-[current=page]:text-secondary sm:text-[13px]"
                  >
                    {label}
                    {key === 'store-special-offers' && (
                      <span
                        className="offer-dot h-[5px] w-[5px] rounded-full bg-secondary"
                        aria-hidden="true"
                      />
                    )}
                  </Link>
                ))}
              </nav>
            </div>
            <div
              data-locale-motion="store-actions"
              className="header-actions ms-auto flex shrink-0 flex-wrap items-center justify-end gap-0.5 max-lg:w-full"
            >
              <LanguageSwitcher />
              <ThemeToggle />
              <button
                type="button"
                className={`appearance-button ${actionButtonClass}`}
                onClick={() => preferences.current?.showModal()}
                aria-label={t('theme.title')}
                title={t('theme.title')}
              >
                <Palette size={18} strokeWidth={1.7} />
              </button>
              {skeletonPreview || status === 'loading' || accountUser ? (
                <button
                  type="button"
                  className={`${actionButtonClass}${accountUser ? ' avatar avatar-online' : ''}`}
                  aria-label={t('account.title')}
                  title={t('account.title')}
                  aria-haspopup={accountUser ? 'dialog' : undefined}
                  aria-controls={accountUser ? 'store-account' : undefined}
                  disabled={skeletonPreview || status === 'loading'}
                  onClick={() => {
                    setSignOutFailed(false);
                    account.current?.showModal();
                  }}
                >
                  {accountUser ? (
                    <AccountAvatar
                      key={accountUser.image}
                      image={accountUser.image}
                      name={accountUser.name}
                      size={32}
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="skeleton size-8 rounded-full motion-reduce:animate-none"
                    />
                  )}
                </button>
              ) : (
                <Link
                  href={accountHref}
                  className={actionButtonClass}
                  aria-label={t('account.signIn')}
                  title={t('account.signIn')}
                >
                  <UserRound size={18} strokeWidth={1.7} aria-hidden="true" />
                </Link>
              )}
              <button
                type="button"
                className={actionButtonClass}
                aria-label={t('search.open')}
                title={t('search.submit')}
                onClick={() => {
                  searchDialog.current?.showModal();
                  searchInput.current?.focus();
                }}
              >
                <Search size={18} strokeWidth={1.7} />
              </button>
              <button
                type="button"
                className={`compare-button ${selectionButtonClass} btn-secondary`}
                onClick={() =>
                  showResults(
                    t('comparison.title'),
                    t('comparison.empty'),
                    'compare',
                  )
                }
                aria-label={selectionLabel(
                  t('comparison.title'),
                  selections.compare.length,
                )}
                title={t('comparison.title')}
              >
                <CompareIcon size={19} aria-hidden="true" />
                <SelectionBadge
                  count={selections.compare.length}
                  color="badge-secondary"
                />
              </button>
              <button
                type="button"
                className={`cart-button ${selectionButtonClass} btn-primary`}
                onClick={() => cart.current?.showModal()}
                aria-label={selectionLabel(
                  t(selections.cart.length ? 'cart.title' : 'cart.emptyLabel'),
                  selections.cart.length,
                )}
                title={t('cart.title')}
              >
                <CartIcon size={19} aria-hidden="true" />
                <SelectionBadge
                  count={selections.cart.length}
                  color="badge-primary"
                />
              </button>
              <button
                type="button"
                className={`favorites-button ${selectionButtonClass} btn-error`}
                onClick={() =>
                  showResults(
                    t('wishlist.title'),
                    t('wishlist.empty'),
                    'favorite',
                  )
                }
                aria-label={selectionLabel(
                  t('wishlist.title'),
                  selections.favorite.length,
                )}
                title={t('wishlist.title')}
              >
                <Heart
                  size={19}
                  aria-hidden="true"
                  className={
                    selections.favorite.length ? 'fill-current' : undefined
                  }
                />
                <SelectionBadge
                  count={selections.favorite.length}
                  color="badge-error"
                />
              </button>
            </div>
          </div>
        </div>
      </header>

      <dialog
        id="store-mobile-menu"
        ref={mobileMenu}
        className="modal mobile-menu-dialog"
        aria-labelledby="mobile-menu-title"
      >
        <div className="modal-box mobile-sheet absolute inset-y-0 start-0 m-0 w-[min(88vw,_360px)] max-h-[100dvh] h-[100dvh] p-6 rounded-none overscroll-contain">
          <div className="flex items-center justify-between">
            <h2 id="mobile-menu-title" className="text-xl font-bold">
              {t('brand.name')}
              <span className="text-secondary">{t('brand.dot')}</span>
            </h2>
            <ModalCloseButton label={t('navigation.closeMenu')} />{' '}
          </div>
          <ul
            className="menu mt-5 w-full gap-2 p-0"
            aria-label={t('navigation.label')}
          >
            {catalogLinks.map(({ key, href, label }) => (
              <li key={key}>
                <Link href={href} onClick={closeCategoryMenus}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-7 mb-3 text-sm text-base-content/55">
            {t('navigation.categories')}
          </p>
          <ul className="menu w-full gap-2 p-0">
            <Suspense
              fallback={
                <li className="px-3 py-2 text-sm text-base-content/70">
                  {t('categories.loading')}
                </li>
              }
            >
              <CategoryMenuItems
                categories={categories}
                close={closeCategoryMenus}
                mobile
              />
            </Suspense>
          </ul>
        </div>
        <form method="dialog" className="modal-backdrop">
          <button aria-label={t('navigation.closeStoreMenu')}>
            {t('common.close')}
          </button>
        </form>
      </dialog>

      <dialog
        ref={searchDialog}
        className="modal"
        aria-labelledby="search-title"
      >
        <div className="modal-box">
          <DialogHeading id="search-title" title={t('search.title')} />
          <div className="mt-5">
            <SearchForm inputRef={searchInput} onSearch={search} />
          </div>
        </div>
        <Backdrop />
      </dialog>

      <dialog
        ref={preferences}
        className="modal"
        aria-labelledby="appearance-title"
      >
        <div className="modal-box w-[min(440px,calc(100vw-32px))] max-w-none p-5">
          <DialogHeading id="appearance-title" title={t('theme.title')} />
          <ThemeSwitcher />
        </div>
        <Backdrop />
      </dialog>
      {accountUser && (
        <dialog
          id="store-account"
          ref={account}
          className="modal"
          aria-labelledby="store-account-title"
        >
          <div className="modal-box max-w-sm max-[360px]:px-3">
            <DialogHeading
              id="store-account-title"
              title={t('account.title')}
            />
            <div className="mt-5 flex items-center gap-3">
              <div className="avatar size-14 shrink-0 text-xl">
                <AccountAvatar
                  key={accountUser.image}
                  image={accountUser.image}
                  name={accountUser.name}
                  size={56}
                />
              </div>
              <div className="min-w-0 flex-1 text-start">
                <p
                  className="truncate font-semibold"
                  title={accountUser.name || undefined}
                >
                  <bdi>{accountUser.name || t('account.accountSubtitle')}</bdi>
                </p>
                {accountUser.email && (
                  <p
                    className="mt-1 truncate text-sm text-base-content/70"
                    title={accountUser.email}
                  >
                    <bdi dir="ltr">{accountUser.email}</bdi>
                  </p>
                )}
              </div>
              <div className="shrink-0">
                <AccountRoleBadge role={accountUser.role} />
              </div>
            </div>
            <div className="modal-action flex-wrap justify-start gap-2">
              {showAdminLink && (
                <Link
                  href={`/${locale}/admin`}
                  className="btn btn-soft btn-primary rounded-full gap-2"
                  aria-label={t('account.adminPanel')}
                  onNavigate={() => account.current?.close()}
                >
                  <LayoutDashboard
                    aria-hidden="true"
                    className="shrink-0 size-4"
                  />
                  <span className="max-[360px]:hidden">
                    {t('account.adminPanel')}
                  </span>
                  <span className="min-[361px]:hidden">
                    {t('account.adminPanelShort')}
                  </span>
                </Link>
              )}
              <GradientButton
                disabled={signingOut}
                onClick={() => {
                  account.current?.close();
                  router.push(`${accountHref}?tab=edit`);
                }}
              >
                <Pencil aria-hidden="true" className="shrink-0 size-4" />
                {t('account.profile.editShort')}
              </GradientButton>
              <button
                type="button"
                className="btn btn-soft btn-error rounded-full gap-2"
                disabled={signingOut}
                onClick={logout}
              >
                <LogOut
                  aria-hidden="true"
                  className="shrink-0 rtl:rotate-180 size-4"
                />
                {signingOut
                  ? t('account.loading')
                  : t(
                      showAdminLink
                        ? 'account.signOutShort'
                        : 'account.signOut',
                    )}
              </button>
            </div>
            {signOutFailed && (
              <p role="alert" className="mt-3 text-sm text-error">
                {t('account.unavailable')}
              </p>
            )}
          </div>
          <Backdrop />
        </dialog>
      )}
      <dialog ref={cart} className="modal" aria-labelledby="cart-title">
        <div className="modal-box">
          <DialogHeading id="cart-title" title={t('cart.title')} />
          {selections.cart.length ? (
            <>
              <StorefrontSelectionList
                collection="cart"
                onNavigate={() => cart.current?.close()}
                limit={selectionPreviewLimit}
              />
              <SelectionOverflow
                overflow={selections.cart.length > selectionPreviewLimit}
              >
                <GradientButton
                  href={`/${locale}/cart`}
                  icon={<PiShoppingCartLight />}
                  onNavigate={() => cart.current?.close()}
                >
                  {t('cart.viewAll')}
                </GradientButton>
              </SelectionOverflow>
            </>
          ) : (
            <div className="empty-state [&_p]:text-base-content/65 flex items-center flex-col gap-3.5 [padding:36px_10px_20px] text-center [&_h3]:text-lg [&_h3]:font-semibold [&_p]:text-sm [&_p]:leading-[1.8]">
              <PiShoppingCartLight
                size={38}
                strokeWidth={1.3}
                className="text-primary"
                aria-hidden="true"
              />
              <p>{t('cart.emptyDescription')}</p>
            </div>
          )}
        </div>
        <Backdrop />
      </dialog>
      <dialog ref={results} className="modal" aria-labelledby="results-title">
        <div className="modal-box">
          <div className="flex items-center justify-between gap-4">
            <h2
              id="results-title"
              className="min-w-0 break-words text-lg font-bold"
            >
              {result.title}
            </h2>
            <CloseButton />
          </div>
          {result.collection && selections[result.collection].length ? (
            <StorefrontSelectionList
              collection={result.collection}
              limit={selectionPreviewLimit}
              onNavigate={() => results.current?.close()}
            />
          ) : (
            <div className="empty-state [&_p]:text-base-content/65 flex items-center flex-col gap-3.5 [padding:36px_10px_20px] text-center [&_h3]:text-lg [&_h3]:font-semibold [&_p]:text-sm [&_p]:leading-[1.8]">
              {result.collection === 'compare' ? (
                <TbScale
                  size={38}
                  className="text-secondary"
                  aria-hidden="true"
                />
              ) : result.collection === 'favorite' ? (
                <Heart size={38} className="text-error" aria-hidden="true" />
              ) : (
                <Search
                  size={38}
                  strokeWidth={1.3}
                  className="text-secondary"
                />
              )}
              <p>{result.detail}</p>
            </div>
          )}
          {result.collection &&
            selections[result.collection].length > selectionPreviewLimit && (
              <SelectionOverflow>
                <GradientButton
                  href={`/${locale}/${result.collection === 'compare' ? 'compare' : 'wishlist'}`}
                  icon={
                    result.collection === 'compare' ? <TbScale /> : <Heart />
                  }
                  onNavigate={() => results.current?.close()}
                >
                  {t(
                    result.collection === 'compare'
                      ? 'comparison.open'
                      : 'wishlist.viewAll',
                  )}
                </GradientButton>
              </SelectionOverflow>
            )}
          {result.collection === 'compare' &&
            selections.compare.length > 0 &&
            selections.compare.length <= selectionPreviewLimit && (
              <div className="mt-4 flex justify-end">
                {selections.compare.length >= minimumComparisonProducts ? (
                  <GradientButton
                    href={`/${locale}/compare`}
                    icon={<TbScale />}
                    onNavigate={() => results.current?.close()}
                  >
                    {t('comparison.open')}
                  </GradientButton>
                ) : (
                  <p className="text-sm text-base-content/70">
                    {t('comparison.minimum', {
                      count: minimumComparisonProducts,
                    })}
                  </p>
                )}
              </div>
            )}
        </div>
        <Backdrop />
      </dialog>
    </>
  );
}

function SelectionOverflow({
  children,
  overflow = true,
}: {
  children: React.ReactNode;
  overflow?: boolean;
}) {
  return (
    <div
      className={
        overflow
          ? 'flex items-center justify-between gap-3 border-t border-base-300 py-3'
          : 'mt-4 flex justify-end'
      }
    >
      {overflow && (
        <span
          aria-hidden="true"
          className="rounded-box grid size-12 shrink-0 place-items-center bg-base-200 text-base-content/60"
        >
          <Ellipsis size={24} />
        </span>
      )}
      {children}
    </div>
  );
}

function CloseButton() {
  const t = useTranslations();
  return <ModalCloseButton label={t('common.closeDialog')} />;
}
function DialogHeading({ id, title }: { id: string; title: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <h2 id={id} className="text-lg font-bold">
        {title}
      </h2>
      <CloseButton />
    </div>
  );
}
function Backdrop() {
  const t = useTranslations();
  return (
    <form method="dialog" className="modal-backdrop">
      <button aria-label={t('common.closeDialog')}>{t('common.close')}</button>
    </form>
  );
}
