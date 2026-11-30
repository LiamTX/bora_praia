export function LoadingState({ label = "Consultando as condições das praias" }: { label?: string }) {
  return (
    <div role="status" aria-live="polite" className="rounded-2xl border border-border bg-white p-6">
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="animate-pulse space-y-4 motion-reduce:animate-none">
        <div className="h-4 w-32 rounded bg-muted" />
        <div className="h-9 w-3/4 rounded bg-muted" />
        <div className="h-4 w-full rounded bg-muted" />
        <div className="grid grid-cols-3 gap-3 pt-2">
          <div className="h-20 rounded-xl bg-muted" />
          <div className="h-20 rounded-xl bg-muted" />
          <div className="h-20 rounded-xl bg-muted" />
        </div>
      </div>
    </div>
  );
}
