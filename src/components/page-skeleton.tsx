export function PageSkeleton() {
  return (
    <div className="animate-pulse space-y-5">
      <div className="h-3 w-32 rounded bg-gold/20" />
      <div className="h-12 w-2/3 rounded-lg bg-muted" />
      <div className="h-28 rounded-2xl bg-muted" />
      <div className="h-56 rounded-2xl bg-muted" />
    </div>
  );
}
