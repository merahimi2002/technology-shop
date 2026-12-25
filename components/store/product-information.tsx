'use client';

import { useId, useState, type KeyboardEvent, type ReactNode } from 'react';
import {
  ClipboardList,
  FileText,
  MessageCircle,
  MessageCircleQuestionMark,
} from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableViewport,
} from '@/components/ui/table';
import { readProductSpecification } from '@/lib/product-specification';
import type en from '@/messages/en.json';
import { useProductMotion } from './home-motion';
import productEntry from './product-entry.module.css';

export function ProductInformation({
  description,
  features,
  labels,
  reviews,
  questions,
  initialTab,
}: {
  description: string;
  features: readonly string[];
  labels: typeof en.productDetails;
  reviews: ReactNode;
  questions: ReactNode;
  initialTab: 'reviews' | 'questions' | 'overview';
}) {
  const id = useId();
  const [active, setActive] = useState(
    initialTab === 'questions' ? 3 : initialTab === 'reviews' ? 2 : 0,
  );
  const rows = [...new Set(features)].map((entry) => ({
    entry,
    ...readProductSpecification(entry),
  }));
  const specifications = rows.filter(({ title }) => title);
  const tableRows = specifications.length ? specifications : rows;
  const tabs = [
    {
      label: labels.overview,
      icon: FileText,
      content: (
        <p className="rounded-2xl border border-base-content/10 border-s-4 border-s-primary/65 bg-base-100 px-5 py-5 text-sm leading-loose whitespace-pre-line text-base-content wrap-break-word sm:px-8 sm:py-7 sm:text-base">
          {description.trim() || labels.noDescription}
        </p>
      ),
    },
    {
      label: labels.technicalReview,
      icon: ClipboardList,
      content: (
        <TableViewport className="max-h-none min-h-0 overflow-clip overscroll-auto border-base-300 bg-base-100">
          <Table aria-label={labels.technicalReview} className="max-md:min-w-0">
            <TableHeader className="from-primary/24 to-secondary/20 max-md:[&_th:first-child]:static max-md:[&_th:first-child]:bg-transparent">
              <TableRow>
                <TableHead className="w-2/5">
                  {labels.specificationName}
                </TableHead>
                <TableHead>{labels.specificationValue}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tableRows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={2}>{labels.noFeatures}</TableCell>
                </TableRow>
              )}
              {tableRows.map(({ entry, title, value }) => (
                <TableRow key={entry} className="even:bg-primary/4">
                  <TableHead
                    scope="row"
                    className="static bg-transparent font-semibold wrap-break-word"
                  >
                    {title || labels.specificationFeature}
                  </TableHead>
                  <TableCell className="wrap-break-word text-base-content/80">
                    {value}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableViewport>
      ),
    },
    {
      label: labels.reviews,
      icon: MessageCircle,
      content: reviews,
    },
    {
      label: labels.questions,
      icon: MessageCircleQuestionMark,
      content: questions,
    },
  ];

  function moveFocus(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
    let next;
    switch (event.key) {
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = tabs.length - 1;
        break;
      case 'ArrowLeft':
      case 'ArrowRight': {
        const forward = event.key === (rtl ? 'ArrowLeft' : 'ArrowRight');
        next = (index + (forward ? 1 : -1) + tabs.length) % tabs.length;
        break;
      }
      default:
        return;
    }
    event.preventDefault();
    setActive(next);
    document.getElementById(`${id}-tab-${next}`)?.focus();
  }

  const motion = useProductMotion();
  return (
    <section
      ref={motion}
      data-home-reveal="information"
      id="customer-reviews"
      className={`mx-auto mt-10 max-w-[76rem] scroll-mt-24 rounded-3xl border border-base-300 bg-linear-to-br from-primary/8 via-base-200/50 to-secondary/8 p-2 text-start sm:mt-14 sm:p-4 ${productEntry.enter} delay-300`}
    >
      <div
        role="tablist"
        aria-label={labels.information}
        className="tabs tabs-box grid grid-cols-4 gap-1 rounded-2xl border border-base-content/10 bg-base-100/85 p-1 sm:gap-2 sm:p-1.5"
      >
        {tabs.map(({ label, icon: Icon }, index) => (
          <button
            key={label}
            id={`${id}-tab-${index}`}
            type="button"
            role="tab"
            className="tab h-auto min-h-14 min-w-0 flex-col flex-nowrap gap-1 rounded-xl px-1 py-2 text-xs leading-tight font-semibold text-base-content/80 hover:bg-primary/10 focus-visible:outline-primary aria-selected:bg-primary aria-selected:text-primary-content aria-selected:shadow-sm motion-safe:transition-colors sm:min-h-12 sm:flex-row sm:gap-2 sm:px-4 sm:text-sm"
            aria-selected={active === index}
            aria-controls={`${id}-panel-${index}`}
            tabIndex={active === index ? 0 : -1}
            onClick={() => setActive(index)}
            onKeyDown={(event) => moveFocus(event, index)}
          >
            <span className="grid size-6 shrink-0 place-items-center rounded-lg bg-current/10 sm:size-7">
              <Icon aria-hidden="true" size={15} />
            </span>
            <span>{label}</span>
          </button>
        ))}
      </div>
      {tabs.map(({ label, content }, index) => {
        const selected = active === index;
        return (
          <div
            key={label}
            id={`${id}-panel-${index}`}
            role="tabpanel"
            aria-labelledby={`${id}-tab-${index}`}
            aria-hidden={!selected}
            inert={!selected}
            tabIndex={selected ? 0 : -1}
            className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out motion-reduce:transition-none ${selected ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
          >
            <div className="min-h-0 min-w-0 overflow-clip">
              <div className="pt-2 sm:pt-3">{content}</div>
            </div>
          </div>
        );
      })}
    </section>
  );
}
