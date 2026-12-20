export default function DashboardLoading() {
  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <div className="skeleton" style={{ width: 'min(260px, 70%)', height: 38 }} />
      <div className="stats-grid">
        {[0, 1, 2, 3].map((x) => (
          <div key={x} className="skeleton" style={{ height: 116 }} />
        ))}
      </div>
      <div className="dashboard-pair">
        <div className="skeleton" style={{ height: 340 }} />
        <div className="skeleton" style={{ height: 340 }} />
      </div>
    </div>
  )
}
