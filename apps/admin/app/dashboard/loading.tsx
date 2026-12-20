export default function DashboardLoading() {
  return (
    <div className="dashboard-page" aria-busy="true" aria-label="Loading dashboard">
      <div className="dashboard-heading">
        <div style={{ display: 'grid', gap: 8, flex: 1 }}>
          <div className="skeleton" style={{ width: 'min(260px, 70%)', height: 34 }} />
          <div className="skeleton" style={{ width: 'min(340px, 85%)', height: 16 }} />
        </div>
        <div className="skeleton date-card" style={{ width: 220, height: 60, border: 0 }} />
      </div>
      <div className="stats-grid">
        {[0, 1, 2, 3].map((x) => (
          <div key={x} className="skeleton" style={{ height: 118, borderRadius: 12 }} />
        ))}
      </div>
      <div className="dashboard-pair">
        <div className="skeleton" style={{ height: 320, borderRadius: 12 }} />
        <div className="skeleton" style={{ height: 320, borderRadius: 12 }} />
      </div>
      <div className="dashboard-bottom">
        <div className="skeleton" style={{ height: 280, borderRadius: 12 }} />
        <div className="skeleton" style={{ height: 280, borderRadius: 12 }} />
        <div className="skeleton" style={{ height: 280, borderRadius: 12 }} />
      </div>
    </div>
  )
}
