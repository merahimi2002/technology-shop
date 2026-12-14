'use client';

import {
  MessageCircle,
  Package,
  ShieldCheck,
  Star,
  UserRound,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { useSkeletonPreview } from '@/components/dev-skeleton-preview';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableViewport,
} from '@/components/ui/table';
import { DEFAULT_ADMIN_PAGE_SIZE } from '@/lib/pagination';

export function AdminReviewsTable({
  children,
  rowCount = DEFAULT_ADMIN_PAGE_SIZE,
}: {
  children?: ReactNode;
  rowCount?: number;
}) {
  const t = useTranslations('adminProducts');
  const labels = useTranslations('productDetails');
  const preview = useSkeletonPreview();
  const loading = !children || preview;

  return (
    <TableViewport
      aria-busy={loading || undefined}
      className="mx-3 mt-4 mb-3 motion-reduce:[&_.skeleton]:animate-none sm:mx-5 sm:mb-5"
    >
      {loading && (
        <span role="status" className="sr-only">
          {t('loadingReviews')}
        </span>
      )}
      <Table className="min-w-[54rem] max-md:min-w-[54rem]">
        <TableHeader>
          <tr>
            <TableHead className="w-[21%]">
              <span className="flex items-center gap-2">
                <Package size={16} aria-hidden="true" />
                {t('product')}
              </span>
            </TableHead>
            <TableHead className="w-[18%]">
              <span className="flex items-center gap-2">
                <UserRound size={16} aria-hidden="true" />
                {labels('reviewAuthor')}
              </span>
            </TableHead>
            <TableHead className="w-[14%]">
              <span className="flex items-center gap-2">
                <Star size={16} aria-hidden="true" />
                {t('rating')}
              </span>
            </TableHead>
            <TableHead className="w-[30%]">
              <span className="flex items-center gap-2">
                <MessageCircle size={16} aria-hidden="true" />
                {labels('reviews')}
              </span>
            </TableHead>
            <TableHead className="w-[17%]">
              <span className="flex items-center gap-2">
                <ShieldCheck size={16} aria-hidden="true" />
                {t('status')}
              </span>
            </TableHead>
          </tr>
        </TableHeader>
        <TableBody>
          {loading
            ? Array.from({ length: Math.max(1, rowCount) }, (_, index) => (
                <TableRow key={index} aria-hidden="true">
                  <TableHead
                    scope="row"
                    className="max-md:z-10 max-md:bg-base-200 md:static md:bg-transparent"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="skeleton size-10 shrink-0" />
                      <div className="skeleton h-4 w-24 max-w-full" />
                    </div>
                  </TableHead>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <div className="skeleton size-9 shrink-0 rounded-full" />
                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="skeleton h-3 w-3/4" />
                        <div className="skeleton h-2.5 w-1/2" />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="skeleton h-5 w-20 max-w-full rounded-full" />
                  </TableCell>
                  <TableCell>
                    <div className="space-y-2">
                      <div className="skeleton h-3 w-full" />
                      <div className="skeleton h-3 w-2/3" />
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <div className="skeleton h-8 w-1/3 rounded-box" />
                      <div className="skeleton h-8 w-1/3 rounded-box" />
                      <div className="skeleton h-8 w-1/3 rounded-box" />
                    </div>
                  </TableCell>
                </TableRow>
              ))
            : children}
        </TableBody>
      </Table>
    </TableViewport>
  );
}
