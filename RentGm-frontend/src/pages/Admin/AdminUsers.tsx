
import { useEffect, useMemo, useState } from 'react';
import { Ban, Clock, Search, SearchX, UserCheck, UsersRound, X } from 'lucide-react';
import { formatAdminDate } from './adminFormat';
import AdminLayout from '../../components/admin/AdminLayout';
import type { AdminUser, UserStatus } from '../../data/adminDatabase';
import { fetchAdminUsers, updateAdminUser } from '../../services/adminApi';

/*
  AdminUsers page
  --------------
  This screen lets the admin review registered users, filter them by role or
  status, and change account states such as Active, Pending, or Suspended.
*/

const AdminUsers = () => {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    fetchAdminUsers()
      .then((items) => {
        if (active) setUsers(items);
      })
      .catch((error: unknown) => {
        if (active) setLoadError(error instanceof Error ? error.message : 'Could not load users.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => { active = false; };
  }, [reloadKey]);

  // Filter users by text search plus role/status dropdown selections.
  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const searchMatch =
        user.name.toLowerCase().includes(search.toLowerCase()) ||
        user.email.toLowerCase().includes(search.toLowerCase()) ||
        user.phone.toLowerCase().includes(search.toLowerCase());

      const roleMatch =
        roleFilter === 'All' || user.role === roleFilter;

      const statusMatch =
        statusFilter === 'All' || user.status === statusFilter;

      return searchMatch && roleMatch && statusMatch;
    });
  }, [users, search, roleFilter, statusFilter]);

  // Quick summary counters for the top stat cards.
  const activeCount = users.filter(
    (user) => user.status === 'Active'
  ).length;

  const pendingCount = users.filter(
    (user) => user.status === 'Pending'
  ).length;

  const suspendedCount = users.filter(
    (user) => user.status === 'Suspended'
  ).length;

  // Updates a user status after confirming the action and protecting admin accounts.
  const updateUserStatus = async (
    userId: string,
    newStatus: UserStatus
  ) => {
    const user = users.find((item) => item.id === userId);

    if (!user) return;

    if (user.role === 'Admin') {
      setNotice('Administrator accounts cannot be changed here.');
      return;
    }

    const action =
      newStatus === 'Suspended'
        ? 'suspend'
        : newStatus === 'Active'
          ? 'activate'
          : 'mark as pending';

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${user.name}'s account?`
    );

    if (!confirmed) return;

    try {
      await updateAdminUser(userId, newStatus);
    } catch (error: unknown) {
      setNotice(error instanceof Error ? error.message : 'Could not update user status.');
      return;
    }

    setUsers((current) => current.map((item) =>
      item.id === userId ? { ...item, status: newStatus } : item,
    ));

    setSelectedUser((current) =>
      current?.id === userId
        ? { ...current, status: newStatus }
        : current
    );

    setNotice(`${user.name}'s status was changed to ${newStatus}.`);
  };

  return (
    <AdminLayout>
        <header className="admin-page-header">
          <div>
            <span className="ui-eyebrow">Management</span>
            <h1>Users</h1>
            <p>Review registered accounts and manage their access to RentGM.</p>
          </div>
        </header>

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
        {isLoading && <p className="admin-loading" role="status">Loading users…</p>}

        {/* Toast-style notice shown after account changes. */}
        {notice && (
          <div className="admin-notice" role="status">
            <span>{notice}</span>
            <button
              onClick={() => setNotice('')}
              aria-label="Dismiss notification"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Summary cards show counts for all, active, pending, and suspended users. */}
        <section className="admin-stats-grid admin-user-stats">
          <article className="admin-stat-card">
            <div className="admin-stat-icon blue"><UsersRound size={22} aria-hidden="true" /></div>
            <div className="admin-stat-content">
              <span>Total Users</span>
              <h2>{users.length}</h2>
              <small className="blue">Registered accounts</small>
            </div>
          </article>

          <article className="admin-stat-card">
            <div className="admin-stat-icon green"><UserCheck size={22} aria-hidden="true" /></div>
            <div className="admin-stat-content">
              <span>Active Accounts</span>
              <h2>{activeCount}</h2>
              <small className="green">Currently active</small>
            </div>
          </article>

          <article className="admin-stat-card">
            <div className="admin-stat-icon orange"><Clock size={22} aria-hidden="true" /></div>
            <div className="admin-stat-content">
              <span>Pending Accounts</span>
              <h2>{pendingCount}</h2>
              <small className="orange">Awaiting review</small>
            </div>
          </article>

          <article className="admin-stat-card">
            <div className="admin-stat-icon red"><Ban size={22} aria-hidden="true" /></div>
            <div className="admin-stat-content">
              <span>Suspended Accounts</span>
              <h2>{suspendedCount}</h2>
              <small className="red">Restricted accounts</small>
            </div>
          </article>
        </section>

        {/* Listing panel for searching and updating user records. */}
        <section className="admin-panel admin-users-panel">
          <div className="admin-panel-heading">
            <div>
              <h2>Registered Users</h2>
              <p>
                Search accounts, filter by role, and manage account status.
              </p>
            </div>
          </div>

          <div className="admin-user-filters">
            <div className="admin-user-search">
              <Search size={17} aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name, email or phone..."
                aria-label="Search users"
              />
            </div>

            <select
              value={roleFilter}
              onChange={(event) => setRoleFilter(event.target.value)}
              aria-label="Filter users by role"
            >
              <option value="All">All Roles</option>
              <option value="Customer">Customer</option>
              <option value="Property Owner">Property Owner</option>
              <option value="Agent">Agent</option>
              <option value="Admin">Admin</option>
            </select>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter users by status"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Pending">Pending</option>
              <option value="Suspended">Suspended</option>
            </select>

            <button
              className="admin-reset-button"
              onClick={() => {
                setSearch('');
                setRoleFilter('All');
                setStatusFilter('All');
              }}
            >
              Reset
            </button>
          </div>

          <div className="admin-users-result-count">
            Showing {filteredUsers.length} of {users.length} users
          </div>

          <div className="admin-table-wrapper">
            <table className="admin-table admin-users-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Date Joined</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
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

                    <td>{user.phone}</td>

                    <td>
                      <span className="admin-role-label">
                        {user.role}
                      </span>
                    </td>

                    <td>{formatAdminDate(user.joined)}</td>

                    <td>
                      <span
                        className={`admin-status ${
                          user.status === 'Active'
                            ? 'success'
                            : user.status === 'Pending'
                              ? 'warning'
                              : 'danger'
                        }`}
                      >
                        {user.status}
                      </span>
                    </td>

                    <td>
                      <div className="admin-user-actions">
                        <button
                          className="admin-view-user-button"
                          onClick={() => setSelectedUser(user)}
                        >
                          View
                        </button>

                        {user.role !== 'Admin' &&
                          (user.status === 'Suspended' ? (
                            <button
                              className="admin-activate-button"
                              onClick={() =>
                                updateUserStatus(user.id, 'Active')
                              }
                            >
                              Activate
                            </button>
                          ) : (
                            <button
                              className="admin-suspend-button"
                              onClick={() =>
                                updateUserStatus(user.id, 'Suspended')
                              }
                            >
                              Suspend
                            </button>
                          ))}
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredUsers.length === 0 && (
                  <tr>
                    <td colSpan={6}>
                      <div className="admin-empty-users">
                        <SearchX size={26} aria-hidden="true" />
                        <strong>No users found</strong>
                        <p>Try changing your search or filters.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {selectedUser && (
          <div
            className="admin-modal-overlay"
            onClick={() => setSelectedUser(null)}
          >
            <section
              className="admin-user-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="admin-user-modal-title"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="admin-user-modal-header">
                <div>
                  <h2 id="admin-user-modal-title">User Details</h2>
                  <p>Account information and current status.</p>
                </div>

                <button
                  className="admin-modal-close"
                  onClick={() => setSelectedUser(null)}
                  aria-label="Close user details"
                >
                  <X size={20} aria-hidden="true" />
                </button>
              </div>

              <div className="admin-user-modal-profile">
                <div className="admin-modal-avatar">
                  {selectedUser.initials}
                </div>
                <h3>{selectedUser.name}</h3>
                <span>{selectedUser.role}</span>
              </div>

              <div className="admin-user-details-list">
                <div>
                  <span>Email</span>
                  <strong>{selectedUser.email}</strong>
                </div>
                <div>
                  <span>Phone</span>
                  <strong>{selectedUser.phone}</strong>
                </div>
                <div>
                  <span>Date Joined</span>
                  <strong>{formatAdminDate(selectedUser.joined)}</strong>
                </div>
                <div>
                  <span>Account Status</span>
                  <strong>{selectedUser.status}</strong>
                </div>
              </div>

              <div className="admin-user-modal-actions">
                <button
                  className="admin-reset-button"
                  onClick={() => setSelectedUser(null)}
                >
                  Close
                </button>

                {selectedUser.role !== 'Admin' &&
                  (selectedUser.status === 'Suspended' ? (
                    <button
                      className="admin-activate-button"
                      onClick={() =>
                        updateUserStatus(selectedUser.id, 'Active')
                      }
                    >
                      Activate Account
                    </button>
                  ) : (
                    <button
                      className="admin-suspend-button"
                      onClick={() =>
                        updateUserStatus(
                          selectedUser.id,
                          'Suspended'
                        )
                      }
                    >
                      Suspend Account
                    </button>
                  ))}
              </div>
            </section>
          </div>
        )}
    </AdminLayout>
  );
};

export default AdminUsers;
