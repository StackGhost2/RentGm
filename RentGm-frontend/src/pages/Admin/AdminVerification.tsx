import { useMemo, useState } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import {
  saveAdminDatabase,
  type AdminVerification,
  type VerificationStatus,
} from '../../data/adminDatabase';
import { useAdminDatabase } from '../../data/useAdminDatabase';

/*
  AdminVerification page
  ---------------------
  This screen handles property verification submissions and lets the admin
  approve or reject them after reviewing supporting documentation.
*/

const AdminVerifications = () => {
  const database = useAdminDatabase();
  const verifications = database.verifications;
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedVerification, setSelectedVerification] =
    useState<AdminVerification | null>(null);
  const [decisionNote, setDecisionNote] = useState('');

  // Search and filter verification records by owner, property, location, or status.
  const filteredVerifications = useMemo(() => {
    const query = search.trim().toLowerCase();

    return verifications.filter((verification) => {
      const matchesSearch =
        verification.propertyTitle.toLowerCase().includes(query) ||
        verification.ownerName.toLowerCase().includes(query) ||
        verification.ownerEmail.toLowerCase().includes(query) ||
        verification.location.toLowerCase().includes(query) ||
        verification.referenceNumber.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === 'All' ||
        verification.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [verifications, search, statusFilter]);

  // Totals used by the stat cards at the top of the verification dashboard.
  const counts = {
    total: verifications.length,
    pending: verifications.filter(
      (item) => item.status === 'Pending',
    ).length,
    verified: verifications.filter(
      (item) => item.status === 'Verified',
    ).length,
    rejected: verifications.filter(
      (item) => item.status === 'Rejected',
    ).length,
  };

  // Record a verification decision and preserve the admin note when applicable.
  const updateVerification = (
    id: number,
    status: VerificationStatus,
  ) => {
    saveAdminDatabase({
      ...database,
      verifications: verifications.map((item) =>
        item.id === id
          ? {
              ...item,
              status,
              notes: decisionNote.trim() || item.notes,
            }
          : item,
      ),
    });

    setSelectedVerification((current) =>
      current?.id === id
        ? {
            ...current,
            status,
            notes: decisionNote.trim() || current.notes,
          }
        : current,
    );

    setDecisionNote('');
  };

  const handleDecision = (
    verification: AdminVerification,
    status: 'Verified' | 'Rejected',
  ) => {
    const action = status === 'Verified' ? 'approve' : 'reject';

    if (
      !window.confirm(
        `Are you sure you want to ${action} verification for "${verification.propertyTitle}"?`,
      )
    ) {
      return;
    }

    updateVerification(verification.id, status);
  };

  const openDetails = (verification: AdminVerification) => {
    setSelectedVerification(verification);
    setDecisionNote('');
  };

  const closeDetails = () => {
    setSelectedVerification(null);
    setDecisionNote('');
  };

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('All');
  };

  return (
    <AdminLayout>

        {/* Verification stats and the review queue are grouped here. */}
        <section>
          <div className="admin-page-heading">
            <div>
              <h2>Property Verification</h2>
              <p>
                Review verification submissions and record decisions
                on property information.
              </p>
            </div>
          </div>

          <div className="admin-verification-stats">
            <div className="admin-verification-stat">
              <span className="admin-verification-stat-icon">▤</span>
              <div>
                <p>Total Submissions</p>
                <strong>{counts.total}</strong>
              </div>
            </div>

            <div className="admin-verification-stat">
              <span className="admin-verification-stat-icon pending">
                ◷
              </span>
              <div>
                <p>Awaiting Review</p>
                <strong>{counts.pending}</strong>
              </div>
            </div>

            <div className="admin-verification-stat">
              <span className="admin-verification-stat-icon verified">
                ✓
              </span>
              <div>
                <p>Verified</p>
                <strong>{counts.verified}</strong>
              </div>
            </div>

            <div className="admin-verification-stat">
              <span className="admin-verification-stat-icon rejected">
                !
              </span>
              <div>
                <p>Rejected</p>
                <strong>{counts.rejected}</strong>
              </div>
            </div>
          </div>

          <section className="admin-verifications-panel">
            <div className="admin-verifications-heading">
              <div>
                <h3>Verification Submissions</h3>
                <p>
                  Check the available evidence before deciding on a
                  submission.
                </p>
              </div>

              <span className="admin-verification-result-count">
                {filteredVerifications.length} result
                {filteredVerifications.length === 1 ? '' : 's'}
              </span>
            </div>

            <div className="admin-verification-filters">
              <div className="admin-verification-search">
                <span>⌕</span>
                <input
                  type="search"
                  placeholder="Search property, owner or reference..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>

              <select
                aria-label="Filter by verification status"
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value)
                }
              >
                <option value="All">All statuses</option>
                <option value="Pending">Pending</option>
                <option value="Verified">Verified</option>
                <option value="Rejected">Rejected</option>
              </select>

              <button
                type="button"
                className="admin-verification-reset"
                onClick={resetFilters}
              >
                Reset
              </button>
            </div>

            <div className="admin-verifications-table-wrap">
              <table className="admin-verifications-table">
                <thead>
                  <tr>
                    <th>Reference</th>
                    <th>Property</th>
                    <th>Submitted By</th>
                    <th>Date Submitted</th>
                    <th>Status</th>
                    <th>Review</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredVerifications.map((verification) => (
                    <tr key={verification.id}>
                      <td>
                        <span className="admin-verification-reference">
                          {verification.referenceNumber}
                        </span>
                      </td>

                      <td>
                        <div className="admin-verification-property">
                          <strong>{verification.propertyTitle}</strong>
                          <span>{verification.location}</span>
                          <small>{verification.propertyType}</small>
                        </div>
                      </td>

                      <td>
                        <div className="admin-verification-owner">
                          <strong>{verification.ownerName}</strong>
                          <span>{verification.ownerEmail}</span>
                        </div>
                      </td>

                      <td>{verification.submittedDate}</td>

                      <td>
                        <span
                          className={`admin-verification-status verification-${verification.status.toLowerCase()}`}
                        >
                          {verification.status}
                        </span>
                      </td>

                      <td>
                        <button
                          type="button"
                          className="admin-verification-review"
                          onClick={() => openDetails(verification)}
                        >
                          Review Details
                        </button>
                      </td>
                    </tr>
                  ))}

                  {filteredVerifications.length === 0 && (
                    <tr>
                      <td colSpan={6}>
                        <div className="admin-verification-empty">
                          <strong>No submissions found</strong>
                          <p>
                            Try a different search term or status filter.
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

          <p className="admin-verification-demo-note">
            Verification updates are saved in this browser only, not to
            a server. No documents are actually attached.
          </p>
        </section>

      {selectedVerification && (
        <div
          className="admin-verification-modal-overlay"
          onClick={closeDetails}
        >
          <section
            className="admin-verification-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-verification-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-verification-modal-header">
              <div>
                <span className="admin-verification-eyebrow">
                  VERIFICATION REVIEW
                </span>
                <h2 id="admin-verification-modal-title">
                  {selectedVerification.propertyTitle}
                </h2>
                <p>{selectedVerification.referenceNumber}</p>
              </div>

              <button
                type="button"
                className="admin-verification-modal-close"
                aria-label="Close verification details"
                onClick={closeDetails}
              >
                ×
              </button>
            </div>

            <div className="admin-verification-modal-body">
              <div className="admin-verification-detail-status">
                <span>Current status</span>
                <span
                  className={`admin-verification-status verification-${selectedVerification.status.toLowerCase()}`}
                >
                  {selectedVerification.status}
                </span>
              </div>

              <section className="admin-verification-detail-section">
                <h3>Property Information</h3>

                <div className="admin-verification-detail-grid">
                  <div>
                    <span>Property name</span>
                    <strong>{selectedVerification.propertyTitle}</strong>
                  </div>
                  <div>
                    <span>Property type</span>
                    <strong>{selectedVerification.propertyType}</strong>
                  </div>
                  <div>
                    <span>Location</span>
                    <strong>{selectedVerification.location}</strong>
                  </div>
                  <div>
                    <span>Submission date</span>
                    <strong>{selectedVerification.submittedDate}</strong>
                  </div>
                </div>
              </section>

              <section className="admin-verification-detail-section">
                <h3>Owner / Agent Information</h3>

                <div className="admin-verification-detail-grid">
                  <div>
                    <span>Name</span>
                    <strong>{selectedVerification.ownerName}</strong>
                  </div>
                  <div>
                    <span>Email</span>
                    <strong>{selectedVerification.ownerEmail}</strong>
                  </div>
                  <div>
                    <span>Phone</span>
                    <strong>{selectedVerification.ownerPhone}</strong>
                  </div>
                </div>
              </section>

              <section className="admin-verification-detail-section">
                <h3>Submitted Evidence</h3>
                <p className="admin-verification-document-warning">
                  These are sample document labels only. Actual document
                  files and their authenticity must be checked once
                  document uploads are implemented.
                </p>

                <ul className="admin-verification-document-list">
                  {selectedVerification.documents.map((document) => (
                    <li key={document}>
                      <span className="admin-verification-document-icon">
                        ▤
                      </span>
                      <span>{document}</span>
                      <span className="admin-verification-document-label">
                        Listed
                      </span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="admin-verification-detail-section">
                <h3>Review Notes</h3>
                <p className="admin-verification-existing-note">
                  {selectedVerification.notes}
                </p>

                {selectedVerification.status === 'Pending' && (
                  <label className="admin-verification-note-label">
                    Decision note (optional)
                    <textarea
                      rows={3}
                      value={decisionNote}
                      onChange={(event) =>
                        setDecisionNote(event.target.value)
                      }
                      placeholder="Explain your decision or request additional evidence..."
                    />
                  </label>
                )}
              </section>
            </div>

            <div className="admin-verification-modal-footer">
              <button
                type="button"
                className="admin-verification-cancel"
                onClick={closeDetails}
              >
                Close
              </button>

              {selectedVerification.status === 'Pending' && (
                <>
                  <button
                    type="button"
                    className="admin-verification-reject"
                    onClick={() =>
                      handleDecision(selectedVerification, 'Rejected')
                    }
                  >
                    Reject Submission
                  </button>

                  <button
                    type="button"
                    className="admin-verification-approve"
                    onClick={() =>
                      handleDecision(selectedVerification, 'Verified')
                    }
                  >
                    Approve Verification
                  </button>
                </>
              )}
            </div>
          </section>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminVerifications;