'use client';

import { Heart, Scale, ShoppingCart, UserRound } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useSkeletonPreview } from '@/components/dev-skeleton-preview';
import { AccountAvatar } from '@/components/store/account-avatar';
import { ImagePreview } from '@/components/ui/image-preview';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableViewport,
} from '@/components/ui/table';

const columns = [
  { key: 'cart', Icon: ShoppingCart, badge: 'badge-primary' },
  { key: 'favorite', Icon: Heart, badge: 'badge-error' },
  { key: 'compare', Icon: Scale, badge: 'badge-secondary' },
] as const;
const customerCellClass =
  'font-normal max-md:z-10 max-md:bg-base-200 md:static md:bg-transparent';

type Selection = {
  id: string;
  text: string;
  image: string | null;
  quantity?: number;
};
export type AdminSelectionRow = {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
} & Record<(typeof columns)[number]['key'], Selection[]>;

export function AdminSelectionsTable({ rows }: { rows?: AdminSelectionRow[] }) {
  const t = useTranslations('adminSelections');
  const locale = useLocale();
  const preview = useSkeletonPreview();
  const loading = !rows || preview;
  const number = new Intl.NumberFormat(locale);

  return (
    <TableViewport
      className="mx-3 mt-4 mb-3 sm:mx-5 sm:mb-5"
      aria-busy={loading}
    >
      <Table>
        <TableHeader>
          <tr>
            <TableHead>
              <span className="flex items-center gap-2">
                <UserRound size={16} aria-hidden="true" />
                {t('customer')}
              </span>
            </TableHead>
            {columns.map(({ key, Icon }) => (
              <TableHead key={key}>
                <span className="flex items-center gap-2">
                  <Icon size={16} aria-hidden="true" />
                  {t(key)}
                </span>
              </TableHead>
            ))}
          </tr>
        </TableHeader>
        <TableBody>
          {loading ? (
            Array.from(
              { length: Math.max(1, rows?.length ?? 4) },
              (_, index) => (
                <TableRow key={index}>
                  <TableHead scope="row" className={customerCellClass}>
                    <div className="skeleton h-10 w-4/5 motion-reduce:animate-none" />
                  </TableHead>
                  {columns.map(({ key }) => (
                    <TableCell key={key}>
                      <div className="skeleton h-8 w-3/4 motion-reduce:animate-none" />
                    </TableCell>
                  ))}
                </TableRow>
              ),
            )
          ) : rows.length ? (
            rows.map((user) => (
              <TableRow key={user.id}>
                <TableHead scope="row" className={customerCellClass}>
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="avatar size-10 shrink-0 rounded-full ring-1 ring-base-content/10">
                      <AccountAvatar
                        name={user.name}
                        image={user.image}
                        size={40}
                      />
                    </span>
                    <span className="min-w-0 wrap-anywhere">
                      {user.name && (
                        <span className="block font-semibold">{user.name}</span>
                      )}
                      {user.email && (
                        <bdi
                          dir="ltr"
                          className="block text-xs font-normal text-base-content/70"
                        >
                          {user.email}
                        </bdi>
                      )}
                    </span>
                  </div>
                </TableHead>
                {columns.map(({ key, badge }) => (
                  <TableCell key={key}>
                    {user[key].length ? (
                      <ul className="flex flex-wrap gap-2">
                        {user[key].map(({ id, text, image, quantity }) => (
                          <li key={id} className="relative">
                            <span className="tooltip tooltip-primary tooltip-top focus-within:tooltip-open">
                              <span
                                aria-hidden="true"
                                className="tooltip-content max-w-48 text-center whitespace-normal wrap-anywhere"
                              >
                                <bdi>{text}</bdi>
                              </span>
                              <span
                                tabIndex={0}
                                role="img"
                                aria-label={text}
                                className="block size-12 rounded-box border border-base-300 p-0.5 focus-visible:outline-2 focus-visible:outline-primary"
                              >
                                <ImagePreview image={image} size={48} />
                              </span>
                            </span>
                            {quantity !== undefined && (
                              <span
                                className={`badge badge-soft badge-xs pointer-events-none absolute -end-1 -bottom-1 ${badge}`}
                              >
                                {number.format(quantity)}
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <span className="text-sm text-base-content/60">
                        {t('empty')}
                      </span>
                    )}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell
                colSpan={4}
                className="py-12 text-center text-base-content/65"
              >
                {t('empty')}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableViewport>
  );
}
