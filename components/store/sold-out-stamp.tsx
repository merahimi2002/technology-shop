export function SoldOutStamp({ label }: { label: string }) {
  return (
    <span className="badge badge-outline badge-error h-auto -rotate-9 rounded-lg border-[3px] bg-base-100/85 px-4 py-1 text-center text-xl font-black uppercase">
      {label}
    </span>
  );
}
