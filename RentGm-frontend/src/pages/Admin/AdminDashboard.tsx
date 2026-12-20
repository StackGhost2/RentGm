
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  ChevronRight,
  ClipboardCheck,
  Flag,
  UsersRound,
  type LucideIcon,
} from 'lucide-react';
import { formatAdminDate } from './adminFormat';
import { useEffect, useState } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import type { AdminProperty, AdminReport, AdminUser } from '../../data/adminDatabase';
import { fetchAdminReports, fetchAdminUsers } from '../../services/adminApi';
import { fetchAdminProperties } from '../../services/adminPropertiesApi';

const AdminDashboard = () => {
  const [properties, setProperties] = useState<AdminProperty[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [loadError, setLoadError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  useEffect(() => {
    let isCurrent = true;
    Promise.all([fetchAdminProperties(), fetchAdminUsers(), fetchAdminReports()])
      .then(([adminProperties, adminUsers, adminReports]) => {
        if (!isCurrent) return;
        setProperties(adminProperties);
        setUsers(adminUsers);
        setReports(adminReports);
        setLoadError('');
      })
      .catch((error: unknown) => {
        if (isCurrent) {
          setLoadError(error instanceof Error ? error.message : 'Could not load admin dashboard data.');
        }
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });
    return () => {
      isCurrent = false;
    };
  }, [reloadKey]);
  const recentUsers = users.slice(0, 4);
  const pendingProperties = properties
    .filter((property) => property.status === 'Pending')
    .map((property) => ({
      ...property,
      price: `D${property.price.toLocaleString('en-GM')}/month`,
    }));
  const recentReports = reports.slice(0, 3).map((report) => ({
    id: report.id,
    property: report.propertyTitle,
    reason: report.reason,
    reporter: report.reportedBy,
    priority: report.status === 'Open' ? 'High' : 'Medium',
  }));
  const statDefinitions: { label: string; icon: LucideIcon; color: string }[] = [
    { label: 'Total Users', icon: UsersRound, color: 'blue' },
    { label: 'Total Properties', icon: Building2, color: 'green' },
    { label: 'Pending Approvals', icon: ClipboardCheck, color: 'orange' },
    { label: 'Unresolved Reports', icon: Flag, color: 'red' },
  ];
  const stats = statDefinitions.map((stat) => {
    const valueByLabel: Record<string, number> = {
      'Total Users': users.length,
      'Total Properties': properties.length,
      'Pending Approvals': properties.filter(
        (property) => property.status === 'Pending',
      ).length,
      'Unresolved Reports': reports.filter(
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
        {loadError && (
          <div className="admin-notice" role="alert">
            <span>{loadError}</span>
            <button type="button" onClick={() => {
              setIsLoading(true);
              setLoadError('');
              setReloadKey((key) => key + 1);
            }}>Retry</button>
          </div>
        )}
        {isLoading && <p className="admin-loading" role="status">Loading dashboard data…</p>}
        <header className="admin-page-header">
          <div>
            <span className="ui-eyebrow">Overview</span>
            <h1>Welcome back</h1>
            <p>Monitor activity, review property listings and keep RentGM running smoothly.</p>
          </div>
          <Link to="/admin/properties" className="ui-btn ui-btn--primary">
            <ClipboardCheck size={18} aria-hidden="true" />
            Review listings
          </Link>
        </header>

        <section className="admin-stats-grid">
          {/*
            Summary cards make the dashboard readable at a glance. They expose the
            most important operational patterns without forcing the admin to drill
            into lower-level data screens.
          */}
          {stats.map((stat) => (
            <article className="admin-stat-card" key={stat.label}>
              <div className={`admin-stat-icon ${stat.color}`}>
                <stat.icon size={22} aria-hidden="true" />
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

              <Link to="/admin/users" className="admin-panel-link">View all <ArrowRight size={16} aria-hidden="true" /></Link>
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

                      <td>{formatAdminDate(user.joined)}</td>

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
                <span className="admin-quick-icon blue"><Building2 size={20} aria-hidden="true" /></span>
                <div>
                  <strong>Review Properties</strong>
                  <small>Approve or reject listings</small>
                </div>
                <ChevronRight className="arrow" size={18} aria-hidden="true" />
              </Link>

              <Link to="/admin/users" className="admin-quick-action">
                <span className="admin-quick-icon green"><UsersRound size={20} aria-hidden="true" /></span>
                <div>
                  <strong>Manage Users</strong>
                  <small>View and manage accounts</small>
                </div>
                <ChevronRight className="arrow" size={18} aria-hidden="true" />
              </Link>

              <Link to="/admin/verifications" className="admin-quick-action">
                <span className="admin-quick-icon orange"><BadgeCheck size={20} aria-hidden="true" /></span>
                <div>
                  <strong>Verify Listings</strong>
                  <small>Review pending verifications</small>
                </div>
                <ChevronRight className="arrow" size={18} aria-hidden="true" />
              </Link>

              <Link to="/admin/reports" className="admin-quick-action">
                <span className="admin-quick-icon red"><Flag size={20} aria-hidden="true" /></span>
                <div>
                  <strong>Investigate Reports</strong>
                  <small>Resolve reported issues</small>
                </div>
                <ChevronRight className="arrow" size={18} aria-hidden="true" />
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

            <Link to="/admin/properties" className="admin-panel-link">View all properties <ArrowRight size={16} aria-hidden="true" /></Link>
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
                {!isLoading && pendingProperties.length === 0 && (
                  <tr>
                    <td colSpan={6} className="admin-table-empty">No listings are waiting for review.</td>
                  </tr>
                )}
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

            <Link to="/admin/reports" className="admin-panel-link">Manage reports <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>

          <div className="admin-report-list">
            {!isLoading && recentReports.length === 0 && (
              <p className="admin-table-empty">No reports have been submitted.</p>
            )}
            {recentReports.map((report) => (
              <div className="admin-report-item" key={report.id}>
                <div className="admin-report-icon"><Flag size={18} aria-hidden="true" /></div>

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
          <span>© {new Date().getFullYear()} RentGM Administration</span>
          <span>Admin portal</span>
        </footer>
    </AdminLayout>
  );
};

export default AdminDashboard;
