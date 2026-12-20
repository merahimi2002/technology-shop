import type { ComponentPropsWithoutRef } from 'react';
import { Check, type LucideIcon } from 'lucide-react';

type Props = ComponentPropsWithoutRef<'button'> & {
  icon?: LucideIcon;
  pending: boolean;
  pendingLabel: string;
};

export function AdminActionButton({
  pending,
  pendingLabel,
  disabled,
  icon: Icon = Check,
  children,
  ...props
}: Props) {
  return (
    <button
      {...props}
      disabled={pending || disabled}
      aria-busy={pending}
      aria-label={pending ? pendingLabel : props['aria-label']}
    >
      {pending ? (
        <span
          aria-hidden="true"
          className="loading loading-spinner size-4 motion-reduce:animate-none"
        />
      ) : (
        <Icon size={16} aria-hidden="true" />
      )}
      {children}
    </button>
  );
}
