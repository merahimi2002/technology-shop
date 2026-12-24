'use client';
import { CustomerCards } from './customer-results';
import { useCatalogView } from './catalog-view';

import {
  MessageCircle,
  Reply,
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

export function AdminFeedbackTable({
  kind = 'review',
  children,
  empty,
  rowCount = DEFAULT_ADMIN_PAGE_SIZE,
}: {
  kind?: 'review' | 'question';
  children?: ReactNode;
  empty?: string;
  rowCount?: number;
}) {
  const t = useTranslations('adminProducts');
  const labels = useTranslations('productDetails');
  const preview = useSkeletonPreview();
  const loading = children == null || preview;
  const questions = kind === 'question';

  if (useCatalogView() === 'cards')
    return (
      <>
        {loading && (
          <span role="status" className="sr-only">
            {t(questions ? 'loadingQuestions' : 'loadingReviews')}
          </span>
        )}
        <CustomerCards
          label={labels(questions ? 'questions' : 'reviews')}
          count={rowCount}
          loading={loading}
        >
          {rowCount ? (
            children
          ) : (
            <li className="col-span-full py-12 text-center">{empty}</li>
          )}
        </CustomerCards>
      </>
    );
  const textHeading = (
    <TableHead className={questions ? 'w-[23%]' : 'w-[30%]'}>
      <span className="flex items-center gap-2">
        <MessageCircle size={16} aria-hidden="true" />
        {labels(kind === 'review' ? 'reviews' : 'questions')}
      </span>
    </TableHead>
  );
  const statusHeading = (
    <TableHead className={questions ? 'w-[30%]' : 'w-[17%]'}>
      <span className="flex items-center gap-2">
        <ShieldCheck size={16} aria-hidden="true" />
        {t('status')}
      </span>
    </TableHead>
  );
  const textSkeleton = (
    <TableCell>
      <div className="space-y-2">
        <div className="skeleton h-3 w-full" />
        <div className="skeleton h-3 w-2/3" />
      </div>
    </TableCell>
  );
  const statusSkeleton = (
    <TableCell>
      <div className="flex gap-2">
        <div className="skeleton size-8 rounded-box" />
        {questions && <div className="skeleton size-8 rounded-box" />}
        <div className="skeleton size-8 rounded-box" />
        <div className="skeleton size-8 rounded-box" />
      </div>
    </TableCell>
  );

  return (
    <TableViewport
      aria-busy={loading || undefined}
      className="mx-3 mt-4 mb-3 motion-reduce:[&_.skeleton]:animate-none sm:mx-5 sm:mb-5"
    >
      {loading && (
        <span role="status" className="sr-only">
          {t(kind === 'review' ? 'loadingReviews' : 'loadingQuestions')}
        </span>
      )}
      <Table
        className={
          questions
            ? 'min-w-[60rem] max-md:min-w-[60rem]'
            : 'min-w-[54rem] max-md:min-w-[54rem]'
        }
      >
        <TableHeader>
          <tr>
            <TableHead className={questions ? 'w-[18%]' : 'w-[21%]'}>
              <span className="flex items-center gap-2">
                <Package size={16} aria-hidden="true" />
                {t('product')}
              </span>
            </TableHead>
            <TableHead className={questions ? 'w-[16%]' : 'w-[18%]'}>
              <span className="flex items-center gap-2">
                <UserRound size={16} aria-hidden="true" />
                {labels('reviewAuthor')}
              </span>
            </TableHead>
            {questions && textHeading}
            <TableHead className={questions ? 'w-[13%]' : 'w-[14%]'}>
              <span className="flex items-center gap-2">
                {kind === 'review' ? (
                  <Star size={16} aria-hidden="true" />
                ) : (
                  <Reply size={16} aria-hidden="true" />
                )}
                {t(questions ? 'questionAnswerStatus' : 'rating')}
              </span>
            </TableHead>
            {questions ? statusHeading : textHeading}
            {!questions && statusHeading}
          </tr>
        </TableHeader>
        <TableBody>
          {loading ? (
            Array.from({ length: Math.max(1, rowCount) }, (_, index) => (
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
                {questions && textSkeleton}
                <TableCell>
                  <div className="skeleton h-5 w-20 max-w-full rounded-full" />
                </TableCell>
                {questions ? statusSkeleton : textSkeleton}
                {!questions && statusSkeleton}
              </TableRow>
            ))
          ) : rowCount ? (
            children
          ) : (
            <TableRow>
              <TableCell
                colSpan={5}
                className="text-center text-base-content/65"
              >
                {empty}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableViewport>
  );
}
