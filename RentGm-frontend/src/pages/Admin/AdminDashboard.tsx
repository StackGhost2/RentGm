
import { Link } from 'react-router-dom';
import AdminLayout from '../../components/admin/AdminLayout';
import { useAdminDatabase } from '../../data/useAdminDatabase';
import { useProviderDatabase } from '../../data/providerDatabase';

const AdminDashboard = () => {
  const database = useAdminDatabase();
  const providerDatabase = useProviderDatabase();
  const recentUsers = database.users.slice(0, 4);
  const pendingProperties = providerDatabase.properties
    .filter((property) => property.status === 'Pending')
    .map((property) => ({
      ...property,
      owner: providerDatabase.profile.fullName,
      price: `D${property.price.toLocaleString('en-GM')}/month`,
    }));
  const recentReports = database.reports.slice(0, 3).map((report) => ({
    id: report.id,
    property: report.propertyTitle,
    reason: report.reason,
    reporter: report.reportedBy,
    priority: report.status === 'Open' ? 'High' : 'Medium',
  }));
  const stats = database.dashboardStats.map((stat) => {
    const valueByLabel: Record<string, number> = {
      'Total Users': database.users.length,
      'Total Properties': providerDatabase.properties.length,
      'Pending Approvals': providerDatabase.properties.filter(
        (property) => property.status === 'Pending',
      ).length,
      'Unresolved Reports': database.reports.filter(
        (report) => report.status === 'Open' || report.status === 'Investigating',
      ).length,
    };

    const changeByLabel: Record<string, string> = {
      'Total Users': 'Registered accounts',
      'Total Properties': 'All listings',
      'Pending Approvals': 'Needs review',
      'Unresolved Reports': 'Needs attention',
    };

    return {
      ...stat,
      value: String(valueByLabel[stat.label] ?? 0),
      change: changeByLabel[stat.label] ?? '',
    };
  });

  return (
    <AdminLayout>
        <section className="admin-welcome">
          {/*
            Welcome banner gives the page a human-friendly introduction and frames
            the dashboard as a control center for moderation and oversight.
          */}
          <div>
            <h2>Welcome back, Admin!</h2>
            <p>
              Monitor activity, review property listings, and keep
              RentGM running smoothly.
            </p>
          </div>

          <div className="admin-welcome-icon">⌂</div>
        </section>

        <section className="admin-stats-grid">
          {/*
            Summary cards make the dashboard readable at a glance. They expose the
            most important operational patterns without forcing the admin to drill
            into lower-level data screens.
          */}
          {stats.map((stat) => (
            <article className="admin-stat-card" key={stat.label}>
              <div className={`admin-stat-icon ${stat.color}`}>
                {stat.icon}
              </div>

              <div className="admin-stat-content">
                <span>{stat.label}</span>
                <h2>{stat.value}</h2>
                <small className={stat.color}>{stat.change}</small>
              </div>
            </article>
          ))}
        </section>

        <section className="admin-content-grid">
          {/*
            The activity panel and quick-action panel form the operational side of
            the dashboard. One surfaces recent platform activity; the other gives
            direct entry points to admin workflows.
          */}
          <article className="admin-panel admin-activity-panel">
            <div className="admin-panel-heading">
              <div>
                <h2>Recent Registrations</h2>
                <p>Recently registered platform users.</p>
              </div>

              <Link to="/admin/users">View all</Link>
            </div>

            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>Date Joined</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {recentUsers.map((user) => (
                    <tr key={user.email}>
                      <td>
                        <div className="admin-user-cell">
                          <div className="admin-user-avatar">
                            {user.initials}
                          </div>

                          <div>
                            <strong>{user.name}</strong>
                            <span>{user.email}</span>
                          </div>
                        </div>
                      </td>

                      <td>{user.role}</td>

                      <td>{user.joined}</td>

                      <td>
                        <span
                          className={`admin-status ${
                            user.status === 'Active'
                              ? 'success'
                              : 'warning'
                          }`}
                        >
                          {user.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          {/*
            Quick actions reduce friction by giving admins one-click navigation to
            their most frequent tasks instead of relying on the sidebar alone.
          */}
          <article className="admin-panel admin-quick-panel">
            <div className="admin-panel-heading">
              <div>
                <h2>Quick Actions</h2>
                <p>Common administration tasks.</p>
              </div>
            </div>

            <div className="admin-quick-actions">
              <Link to="/admin/properties" className="admin-quick-action">
                <span className="blue">⌂</span>
                <div>
                  <strong>Review Properties</strong>
                  <small>Approve or reject listings</small>
                </div>
                <span className="arrow">›</span>
              </Link>

              <Link to="/admin/users" className="admin-quick-action">
                <span className="green">♙</span>
                <div>
                  <strong>Manage Users</strong>
                  <small>View and manage accounts</small>
                </div>
                <span className="arrow">›</span>
              </Link>

              <Link to="/admin/verifications" className="admin-quick-action">
                <span className="orange">✓</span>
                <div>
                  <strong>Verify Listings</strong>
                  <small>Review pending verifications</small>
                </div>
                <span className="arrow">›</span>
              </Link>

              <Link to="/admin/reports" className="admin-quick-action">
                <span className="red">⚑</span>
                <div>
                  <strong>Investigate Reports</strong>
                  <small>Resolve reported issues</small>
                </div>
                <span className="arrow">›</span>
              </Link>
            </div>
          </article>
        </section>

        <section className="admin-panel admin-pending-panel">
          {/*
            Moderation backlog for listings awaiting human approval. This gives the
            admin a direct queue without forcing them to navigate into the full
            properties page.
          */}
          <div className="admin-panel-heading">
            <div>
              <h2>Properties Awaiting Review</h2>
              <p>Listings that may need administrator approval.</p>
            </div>

            <Link to="/admin/properties">View all properties</Link>
          </div>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Property</th>
                  <th>Location</th>
                  <th>Monthly Rent</th>
                  <th>Submitted By</th>
                  <th>Type</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {pendingProperties.map((property) => (
                  <tr key={property.id}>
                    <td>
                      <strong>{property.title}</strong>
                    </td>
                    <td>{property.location}</td>
                    <td>{property.price}</td>
                    <td>{property.owner}</td>
                    <td>{property.type}</td>
                    <td>
                      <span className="admin-status warning">
                        Pending
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="admin-panel admin-reports-panel">
          {/*
            Report queue surfaces issues that users have flagged so admins can take
            follow-up action in a single place.
          */}
          <div className="admin-panel-heading">
            <div>
              <h2>Recent Reports</h2>
              <p>Reported listings requiring attention.</p>
            </div>

            <Link to="/admin/reports">Manage reports</Link>
          </div>

          <div className="admin-report-list">
            {recentReports.map((report) => (
              <div className="admin-report-item" key={report.id}>
                <div className="admin-report-icon">⚑</div>

                <div className="admin-report-info">
                  <strong>{report.property}</strong>
                  <p>
                    {report.reason} · Reported by {report.reporter}
                  </p>
                </div>

                <span
                  className={`admin-status ${
                    report.priority === 'High' ? 'danger' : 'warning'
                  }`}
                >
                  {report.priority}
                </span>

                <Link
                  to="/admin/reports"
                  className="admin-review-link"
                >
                  Review
                </Link>
              </div>
            ))}
          </div>
        </section>

        <footer className="admin-footer">
          {/*
            Footer metadata identifies the portal as an admin-only context and also
            signals that the current data is demo content rather than production data.
          */}
          <span>© 2026 RentGM Administration</span>
          <span>Admin Portal · Demo data</span>
        </footer>
    </AdminLayout>
  );
};

export default AdminDashboard;
