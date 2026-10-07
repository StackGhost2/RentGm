import { useState } from 'react';
import { Link } from 'react-router-dom';

const ProviderProfile = () => {
  const [formData, setFormData] = useState({
    fullName: 'Sarah Jallow',
    email: 'sarah.jallow@example.com',
    phone: '+220 777 4455',
    accountType: 'Property Owner',
    bio: 'Property owner providing quality residential properties in The Gambia.',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [saved, setSaved] = useState(false);

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setSaved(false);
  };

  const handlePasswordChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = event.target;

    setPasswordData((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleProfileSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    console.log('Updated provider profile:', formData);

    setSaved(true);

    setTimeout(() => {
      setSaved(false);
    }, 3000);
  };

  const handlePasswordSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    if (
      !passwordData.currentPassword ||
      !passwordData.newPassword ||
      !passwordData.confirmPassword
    ) {
      alert('Please fill in all password fields.');
      return;
    }

    if (
      passwordData.newPassword !== passwordData.confirmPassword
    ) {
      alert('New passwords do not match.');
      return;
    }

    console.log('Password update:', passwordData);

    alert('Password updated successfully.');

    setPasswordData({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    });
  };

  return (
    <div className="provider-page">
      {/* Sidebar */}
      <aside className="provider-sidebar">
        <div className="provider-sidebar-header">
          <div className="provider-logo">RentGM</div>
          <p>Provider Portal</p>
        </div>

        <div className="provider-profile">
          <div className="provider-avatar">SJ</div>

          <div>
            <h3>Sarah Jallow</h3>
            <span>Property Owner</span>
          </div>
        </div>

        <nav className="provider-sidebar-nav">
          <Link
            to="/provider/dashboard"
            className="provider-nav-item"
          >
            <span>▦</span>
            Dashboard
          </Link>

          <Link
            to="/provider/properties"
            className="provider-nav-item"
          >
            <span>⌂</span>
            My Properties
          </Link>

          <Link
            to="/provider/properties/add"
            className="provider-nav-item"
          >
            <span>＋</span>
            Add Property
          </Link>

          <Link
            to="/provider/viewings"
            className="provider-nav-item"
          >
            <span>◷</span>
            Viewing Requests
            <span className="provider-nav-badge">2</span>
          </Link>

          <Link
            to="/provider/messages"
            className="provider-nav-item"
          >
            <span>✉</span>
            Messages
            <span className="provider-nav-badge">3</span>
          </Link>

          <Link
            to="/provider/profile"
            className="provider-nav-item active"
          >
            <span>◯</span>
            Profile
          </Link>
        </nav>

        <div className="provider-sidebar-bottom">
          <Link
            to="/properties"
            className="provider-browse-link"
          >
            <span>⌕</span>
            Browse Properties
          </Link>

          <button className="provider-signout">
            <span>↪</span>
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="provider-main">
        <header className="provider-topbar">
          <div>
            <h1>Profile Settings</h1>
            <p>
              Manage your provider account and personal information.
            </p>
          </div>

          <button className="provider-notification">
            ♧
            <span></span>
          </button>
        </header>

        <div className="provider-profile-content">
          {/* Profile Header */}
          <section className="provider-profile-card provider-profile-header-card">
            <div className="provider-large-avatar">SJ</div>

            <div className="provider-profile-header-info">
              <h2>Sarah Jallow</h2>
              <p>Property Owner</p>

              <span className="provider-profile-status">
                ● Active Provider
              </span>
            </div>

            <div className="provider-profile-header-meta">
              <span>Member since</span>
              <strong>January 2026</strong>
            </div>
          </section>

          {/* Personal Information */}
          <section className="provider-profile-card">
            <div className="provider-section-heading">
              <div>
                <h2>Personal Information</h2>
                <p>
                  Update your contact and profile information.
                </p>
              </div>
            </div>

            <form
              className="provider-profile-form"
              onSubmit={handleProfileSubmit}
            >
              <div className="provider-form-grid">
                <div className="provider-form-group">
                  <label htmlFor="fullName">Full Name</label>

                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    value={formData.fullName}
                    onChange={handleChange}
                  />
                </div>

                <div className="provider-form-group">
                  <label htmlFor="email">Email Address</label>

                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>

                <div className="provider-form-group">
                  <label htmlFor="phone">Phone Number</label>

                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </div>

                <div className="provider-form-group">
                  <label htmlFor="accountType">
                    Account Type
                  </label>

                  <input
                    id="accountType"
                    type="text"
                    value={formData.accountType}
                    disabled
                  />

                  <small>
                    Contact RentGM support if you need to change
                    your account type.
                  </small>
                </div>

                <div className="provider-form-group provider-form-full">
                  <label htmlFor="bio">About You</label>

                  <textarea
                    id="bio"
                    name="bio"
                    rows={4}
                    value={formData.bio}
                    onChange={handleChange}
                    placeholder="Tell property seekers a little about yourself..."
                  />
                </div>
              </div>

              <div className="provider-profile-actions">
                {saved && (
                  <span className="provider-save-success">
                    ✓ Changes saved successfully
                  </span>
                )}

                <button
                  type="submit"
                  className="provider-primary-button"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </section>

          {/* Account Statistics */}
          <section className="provider-profile-card">
            <div className="provider-section-heading">
              <div>
                <h2>Account Overview</h2>
                <p>Your RentGM provider activity.</p>
              </div>
            </div>

            <div className="provider-profile-stats">
              <div className="provider-profile-stat">
                <span>Properties</span>
                <strong>8</strong>
                <small>Total listings</small>
              </div>

              <div className="provider-profile-stat">
                <span>Active Listings</span>
                <strong>6</strong>
                <small>Currently available</small>
              </div>

              <div className="provider-profile-stat">
                <span>Viewings</span>
                <strong>24</strong>
                <small>Total requests</small>
              </div>

              <div className="provider-profile-stat">
                <span>Messages</span>
                <strong>47</strong>
                <small>Conversations</small>
              </div>
            </div>
          </section>

          {/* Password */}
          <section className="provider-profile-card">
            <div className="provider-section-heading">
              <div>
                <h2>Password & Security</h2>
                <p>
                  Keep your account secure by using a strong password.
                </p>
              </div>
            </div>

            <form
              className="provider-password-form"
              onSubmit={handlePasswordSubmit}
            >
              <div className="provider-form-group">
                <label htmlFor="currentPassword">
                  Current Password
                </label>

                <input
                  id="currentPassword"
                  name="currentPassword"
                  type="password"
                  value={passwordData.currentPassword}
                  onChange={handlePasswordChange}
                  placeholder="Enter current password"
                />
              </div>

              <div className="provider-form-grid">
                <div className="provider-form-group">
                  <label htmlFor="newPassword">
                    New Password
                  </label>

                  <input
                    id="newPassword"
                    name="newPassword"
                    type="password"
                    value={passwordData.newPassword}
                    onChange={handlePasswordChange}
                    placeholder="Enter new password"
                  />
                </div>

                <div className="provider-form-group">
                  <label htmlFor="confirmPassword">
                    Confirm New Password
                  </label>

                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    value={passwordData.confirmPassword}
                    onChange={handlePasswordChange}
                    placeholder="Confirm new password"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="provider-secondary-button"
              >
                Update Password
              </button>
            </form>
          </section>

          {/* Danger Zone */}
          <section className="provider-profile-card provider-danger-card">
            <div>
              <h2>Account Actions</h2>

              <p>
                Signing out will end your current RentGM session.
              </p>
            </div>

            <button
              className="provider-danger-button"
              onClick={() => {
                const confirmed = window.confirm(
                  'Are you sure you want to sign out?'
                );

                if (confirmed) {
                  console.log('Provider signed out');
                }
              }}
            >
              Sign Out
            </button>
          </section>
        </div>
      </main>
    </div>
  );
};

export default ProviderProfile;