import { SearchX } from "lucide-react";
import type { ReactNode } from "react";

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-white px-6 py-10 text-center">
      <SearchX className="mx-auto size-6 text-brand" aria-hidden="true" />
      <h2 className="mt-4 text-xl font-bold text-brand">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-secondary-text">{description}</p>
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}
