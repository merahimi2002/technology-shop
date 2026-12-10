import { MessageCircle } from 'lucide-react';
import { AccountAvatar } from './account-avatar';

export function ProductFeedbackAuthor({
  name,
  fallbackName,
  image,
}: {
  name: string | null;
  fallbackName: string;
  image?: string | null;
}) {
  return (
    <span className="inline-flex min-w-0 items-center gap-2">
      <span className="size-8 shrink-0">
        <AccountAvatar name={name} image={image} size={32} />
      </span>
      <bdi className="font-semibold wrap-anywhere">
        {name?.trim() || fallbackName}
      </bdi>
    </span>
  );
}

export function ProductFeedbackEmpty({ message }: { message: string }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-base-300 bg-base-100 p-5">
      <MessageCircle
        size={20}
        aria-hidden="true"
        className="shrink-0 text-secondary"
      />
      <p className="text-sm text-base-content/80">{message}</p>
    </div>
  );
}
