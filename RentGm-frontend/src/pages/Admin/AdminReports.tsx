import { useMemo, useState } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import {
  saveAdminDatabase,
  type AdminReport,
  type ReportStatus,
} from '../../data/adminDatabase';
import { useAdminDatabase } from '../../data/useAdminDatabase';

const formatReportDate = (date: string) => date;

const AdminReports = () => {
  const database = useAdminDatabase();
  const reports = database.reports;
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [reasonFilter, setReasonFilter] = useState('All');
  const [selectedReport, setSelectedReport] =
    useState<AdminReport | null>(null);
  const [adminNote, setAdminNote] = useState('');

  const filteredReports = useMemo(() => {
    const query = search.trim().toLowerCase();

    return reports.filter((report) => {
      const matchesSearch =
        report.reference.toLowerCase().includes(query) ||
        report.propertyTitle.toLowerCase().includes(query) ||
        report.location.toLowerCase().includes(query) ||
        report.reportedBy.toLowerCase().includes(query) ||
        report.reportedUser.toLowerCase().includes(query) ||
        report.reason.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === 'All' || report.status === statusFilter;

      const matchesReason =
        reasonFilter === 'All' || report.reason === reasonFilter;

      return matchesSearch && matchesStatus && matchesReason;
    });
  }, [reports, search, statusFilter, reasonFilter]);

  const counts = {
    total: reports.length,
    open: reports.filter((report) => report.status === 'Open').length,
    investigating: reports.filter(
      (report) => report.status === 'Investigating',
    ).length,
    resolved: reports.filter(
      (report) => report.status === 'Resolved',
    ).length,
  };

  const updateReport = (
    reportId: number,
    status: ReportStatus,
    note: string,
  ) => {
    const savedNote = note.trim();

    saveAdminDatabase({
      ...database,
      reports: reports.map((report) =>
        report.id === reportId
          ? {
              ...report,
              status,
              adminNote: savedNote || report.adminNote,
            }
          : report,
      ),
    });

    setSelectedReport((current) =>
      current?.id === reportId
        ? {
            ...current,
            status,
            adminNote: savedNote || current.adminNote,
          }
        : current,
    );

    setAdminNote('');
  };

  const handleAction = (
    report: AdminReport,
    status: ReportStatus,
  ) => {
    const actionLabels: Record<ReportStatus, string> = {
      Open: 'reopen',
      Investigating: 'mark as investigating',
      Resolved: 'resolve',
      Dismissed: 'dismiss',
    };

    const action = actionLabels[status];

    if (
      !window.confirm(
        `Are you sure you want to ${action} report ${report.reference}?`,
      )
    ) {
      return;
    }

    updateReport(report.id, status, adminNote);
  };

  const openDetails = (report: AdminReport) => {
    setSelectedReport(report);
    setAdminNote(report.adminNote);
  };

  const closeDetails = () => {
    setSelectedReport(null);
    setAdminNote('');
  };

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setReasonFilter('All');
  };

  return (
    <AdminLayout>

        <section>
          <div className="admin-page-heading">
            <div>
              <h2>Reported Listings and Issues</h2>
              <p>
                Review concerns submitted by users and record
                appropriate administrative decisions.
              </p>
            </div>
          </div>

          <div className="admin-report-stats">
            <div className="admin-report-stat">
              <span className="admin-report-stat-icon">⚑</span>
              <div>
                <p>Total Reports</p>
                <strong>{counts.total}</strong>
              </div>
            </div>

            <div className="admin-report-stat">
              <span className="admin-report-stat-icon open">!</span>
              <div>
                <p>Open Reports</p>
                <strong>{counts.open}</strong>
              </div>
            </div>

            <div className="admin-report-stat">
              <span className="admin-report-stat-icon investigating">
                ◷
              </span>
              <div>
                <p>Investigating</p>
                <strong>{counts.investigating}</strong>
              </div>
            </div>

            <div className="admin-report-stat">
              <span className="admin-report-stat-icon resolved">✓</span>
              <div>
                <p>Resolved</p>
                <strong>{counts.resolved}</strong>
              </div>
            </div>
          </div>

          <section className="admin-reports-panel">
            <div className="admin-reports-heading">
              <div>
                <h3>All Reports</h3>
                <p>
                  Search reports, inspect evidence descriptions and
                  manage their status.
                </p>
              </div>

              <span className="admin-report-result-count">
                {filteredReports.length} result
                {filteredReports.length === 1 ? '' : 's'}
              </span>
            </div>

            <div className="admin-report-filters">
              <div className="admin-report-search">
                <span>⌕</span>
                <input
                  type="search"
                  placeholder="Search reference, property or user..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>

              <select
                aria-label="Filter reports by status"
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value)
                }
              >
                <option value="All">All statuses</option>
                <option value="Open">Open</option>
                <option value="Investigating">Investigating</option>
                <option value="Resolved">Resolved</option>
                <option value="Dismissed">Dismissed</option>
              </select>

              <select
                aria-label="Filter reports by reason"
                value={reasonFilter}
                onChange={(event) =>
                  setReasonFilter(event.target.value)
                }
              >
                <option value="All">All reasons</option>
                <option value="Suspected scam">Suspected scam</option>
                <option value="Incorrect information">
                  Incorrect information
                </option>
                <option value="Duplicate listing">
                  Duplicate listing
                </option>
                <option value="Inappropriate content">
                  Inappropriate content
                </option>
                <option value="Other">Other</option>
              </select>

              <button
                type="button"
                className="admin-report-reset"
                onClick={resetFilters}
              >
                Reset
              </button>
            </div>

            <div className="admin-reports-table-wrap">
              <table className="admin-reports-table">
                <thead>
                  <tr>
                    <th>Reference</th>
                    <th>Reported Property</th>
                    <th>Reason</th>
                    <th>Reported By</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredReports.map((report) => (
                    <tr key={report.id}>
                      <td>
                        <span className="admin-report-reference">
                          {report.reference}
                        </span>
                      </td>

                      <td>
                        <div className="admin-report-property">
                          <strong>{report.propertyTitle}</strong>
                          <span>{report.location}</span>
                        </div>
                      </td>

                      <td>
                        <span className="admin-report-reason">
                          {report.reason}
                        </span>
                      </td>

                      <td>
                        <div className="admin-report-reporter">
                          <strong>{report.reportedBy}</strong>
                          <span>{report.reporterEmail}</span>
                        </div>
                      </td>

                      <td>{formatReportDate(report.submittedDate)}</td>

                      <td>
                        <span
                          className={`admin-report-status report-${report.status.toLowerCase()}`}
                        >
                          {report.status}
                        </span>
                      </td>

                      <td>
                        <button
                          type="button"
                          className="admin-report-review"
                          onClick={() => openDetails(report)}
                        >
                          Review
                        </button>
                      </td>
                    </tr>
                  ))}

                  {filteredReports.length === 0 && (
                    <tr>
                      <td colSpan={7}>
                        <div className="admin-report-empty">
                          <strong>No reports found</strong>
                          <p>
                            Try changing your search or filter options.
                          </p>
                          <button
                            type="button"
                            onClick={resetFilters}
                          >
                            Clear filters
                          </button>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <p className="admin-report-demo-note">
            Report updates are saved in this browser only, not to a
            server. Changing a report's status does not automatically
            remove or modify a property listing.
          </p>
        </section>

      {selectedReport && (
        <div
          className="admin-report-modal-overlay"
          onClick={closeDetails}
        >
          <section
            className="admin-report-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-report-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-report-modal-header">
              <div>
                <span className="admin-report-eyebrow">
                  REPORT REVIEW
                </span>
                <h2 id="admin-report-modal-title">
                  {selectedReport.reference}
                </h2>
                <p>{selectedReport.propertyTitle}</p>
              </div>

              <button
                type="button"
                className="admin-report-modal-close"
                aria-label="Close report details"
                onClick={closeDetails}
              >
                ×
              </button>
            </div>

            <div className="admin-report-modal-body">
              <div className="admin-report-detail-status">
                <span>Current status</span>
                <span
                  className={`admin-report-status report-${selectedReport.status.toLowerCase()}`}
                >
                  {selectedReport.status}
                </span>
              </div>

              <section className="admin-report-detail-section">
                <h3>Report Information</h3>

                <div className="admin-report-detail-grid">
                  <div>
                    <span>Reason</span>
                    <strong>{selectedReport.reason}</strong>
                  </div>

                  <div>
                    <span>Date submitted</span>
                    <strong>{selectedReport.submittedDate}</strong>
                  </div>

                  <div>
                    <span>Property</span>
                    <strong>{selectedReport.propertyTitle}</strong>
                  </div>

                  <div>
                    <span>Location</span>
                    <strong>{selectedReport.location}</strong>
                  </div>
                </div>
              </section>

              <section className="admin-report-detail-section">
                <h3>Reporter Information</h3>

                <div className="admin-report-detail-grid">
                  <div>
                    <span>Reported by</span>
                    <strong>{selectedReport.reportedBy}</strong>
                  </div>

                  <div>
                    <span>Reporter email</span>
                    <strong>{selectedReport.reporterEmail}</strong>
                  </div>

                  <div>
                    <span>Reported listing provider</span>
                    <strong>{selectedReport.reportedUser}</strong>
                  </div>
                </div>
              </section>

              <section className="admin-report-detail-section">
                <h3>Description of the Issue</h3>
                <p className="admin-report-description">
                  {selectedReport.description}
                </p>
              </section>

              <section className="admin-report-detail-section">
                <h3>Administrative Notes</h3>
                <p className="admin-report-note-hint">
                  Record what was reviewed, any follow-up required, or
                  why the report was dismissed or resolved.
                </p>

                <label className="admin-report-note-label">
                  Internal note
                  <textarea
                    rows={4}
                    value={adminNote}
                    onChange={(event) =>
                      setAdminNote(event.target.value)
                    }
                    placeholder="Enter your review notes..."
                  />
                </label>
              </section>
            </div>

            <div className="admin-report-modal-footer">
              <button
                type="button"
                className="admin-report-cancel"
                onClick={closeDetails}
              >
                Close
              </button>

              {selectedReport.status !== 'Investigating' && (
                <button
                  type="button"
                  className="admin-report-investigate"
                  onClick={() =>
                    handleAction(selectedReport, 'Investigating')
                  }
                >
                  Investigate
                </button>
              )}

              {selectedReport.status !== 'Resolved' && (
                <button
                  type="button"
                  className="admin-report-resolve"
                  onClick={() =>
                    handleAction(selectedReport, 'Resolved')
                  }
                >
                  Resolve
                </button>
              )}

              {selectedReport.status !== 'Dismissed' && (
                <button
                  type="button"
                  className="admin-report-dismiss"
                  onClick={() =>
                    handleAction(selectedReport, 'Dismissed')
                  }
                >
                  Dismiss Report
                </button>
              )}
            </div>
          </section>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminReports;