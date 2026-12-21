export default function DashboardLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-20 rounded-md border border-border bg-card" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-28 rounded-md border border-border bg-card"
          />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="h-64 rounded-md border border-border bg-card"
          />
        ))}
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-52 rounded-md border border-border bg-card"
          />
        ))}
      </div>
    </div>
  );
}
