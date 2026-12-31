// Summary cards computed by the server's /issues/stats endpoint.
export default function StatsBar({ stats }) {
  if (!stats) return null;
  const cards = [
    ['Total', stats.total],
    ['Unresolved', stats.unresolved],
    ['Resolved', stats.byStatus.resolved],
    ['Critical', stats.byPriority.critical],
  ];
  return (
    <section className="stats">
      {cards.map(([label, value]) => (
        <div className="card" key={label}>
          <span>{label}</span>
          <strong>{value}</strong>
        </div>
      ))}
    </section>
  );
}
