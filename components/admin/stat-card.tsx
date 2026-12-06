export function StatCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5">
      <dt className="text-sm font-medium">{label}</dt>
      <dd className="mt-1 font-heading text-4xl font-semibold text-navy">{value}</dd>
      {hint && <p className="mt-1 text-xs">{hint}</p>}
    </div>
  );
}
