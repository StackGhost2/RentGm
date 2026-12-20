import {
  BadgeCheck,
  CheckCircle2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { ProviderProperty } from '../../data/providerDatabase';
import { updateDemoSessionProfile } from '../../data/demoSession';
import { useConversations } from '../../data/conversations';
import { useViewings } from '../../data/viewings';
import { changePassword } from '../../services/authApi';
import { fetchOwnedProperties } from '../../services/propertiesApi';
import { fetchUserProfile, updateUserProfile } from '../../services/userProfileApi';

const ProviderProfile = () => {
  const navigate = useNavigate();
  const viewings = useViewings();
  const conversations = useConversations();
  const [properties, setProperties] = useState<ProviderProperty[]>([]);
  const [propertiesLoadError, setPropertiesLoadError] = useState('');
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    accountType: 'Property Owner',
    bio: '',
  });
  const [isProfileLoading, setIsProfileLoading] = useState(true);
  const [profileLoadError, setProfileLoadError] = useState('');
  const [profileLoadAttempt, setProfileLoadAttempt] = useState(0);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [passwordNotice, setPasswordNotice] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  useEffect(() => {
    let active = true;
    fetchOwnedProperties()
      .then((items) => {
        if (active) setProperties(items);
      })
      .catch((error: unknown) => {
        if (active) setPropertiesLoadError(error instanceof Error ? error.message : 'Could not load your listings.');
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    fetchUserProfile()
      .then((profile) => {
        if (!active) return;
        setFormData({
          fullName: profile.fullName,
          email: profile.email,
          phone: profile.phone,
          accountType: 'Property Owner',
          bio: profile.bio,
        });
        setProfileLoadError('');
      })
      .catch((error: unknown) => {
        if (active) {
          setProfileLoadError(error instanceof Error ? error.message : 'Could not load your profile.');
        }
      })
      .finally(() => {
        if (active) setIsProfileLoading(false);
      });
    return () => { active = false; };
  }, [profileLoadAttempt]);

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

  const handleProfileSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSavingProfile(true);
    setSaveError('');
    setSaved(false);
    try {
      const updatedProfile = await updateUserProfile({
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        bio: formData.bio.trim(),
      });
      setFormData((current) => ({
        ...current,
        fullName: updatedProfile.fullName,
        email: updatedProfile.email,
        phone: updatedProfile.phone,
        bio: updatedProfile.bio,
      }));
      updateDemoSessionProfile({
        name: updatedProfile.fullName,
        email: updatedProfile.email,
      });
      setSaved(true);
    } catch (error: unknown) {
      setSaved(false);
      setSaveError(error instanceof Error ? error.message : 'Could not save your profile.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (passwordData.newPassword.length < 8) {
      setPasswordNotice('New password must be at least 8 characters.');
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordNotice('New passwords do not match.');
      return;
    }

    setIsChangingPassword(true);
    setPasswordNotice('');
    try {
      await changePassword(passwordData.currentPassword, passwordData.newPassword);
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setPasswordNotice('Password updated. Other sessions have been signed out.');
    } catch (error: unknown) {
      setPasswordNotice(error instanceof Error ? error.message : 'Could not update your password.');
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
      <main className="provider-main">
        <header className="provider-header">
          <div>
            <h1>Profile Settings</h1>
            <p>
              Manage your provider account and personal information.
            </p>
          </div>

        </header>

        <div className="provider-profile-content">
          {/* Profile Header */}
          <section className="provider-profile-card provider-profile-header-card">
            <div className="provider-large-avatar">SJ</div>

            <div className="provider-profile-header-info">
              <h2>{formData.fullName || 'Provider profile'}</h2>
              <p>{formData.accountType}</p>

              <span className="provider-profile-status">
                <BadgeCheck size={14} aria-hidden="true" />
                Active provider
              </span>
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

            {isProfileLoading && <p role="status">Loading your profile...</p>}
            {profileLoadError && (
              <div className="provider-action-error" role="alert">
                <span>{profileLoadError}</span>
                <button
                  type="button"
                  onClick={() => {
                    setProfileLoadError('');
                    setIsProfileLoading(true);
                    setProfileLoadAttempt((attempt) => attempt + 1);
                  }}
                >
                  Retry
                </button>
              </div>
            )}
            <form
              className="provider-profile-form"
              onSubmit={(event) => void handleProfileSubmit(event)}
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
                    required
                    maxLength={120}
                    disabled={isProfileLoading || Boolean(profileLoadError) || isSavingProfile}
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
                    required
                    maxLength={254}
                    disabled={isProfileLoading || Boolean(profileLoadError) || isSavingProfile}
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
                    maxLength={40}
                    disabled={isProfileLoading || Boolean(profileLoadError) || isSavingProfile}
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
                    maxLength={2000}
                    disabled={isProfileLoading || Boolean(profileLoadError) || isSavingProfile}
                  />
                </div>
              </div>

              <div className="provider-profile-actions">
                {saveError && <span className="provider-action-error" role="alert">{saveError}</span>}
                {saved && (
                  <span className="provider-save-success">
                    <CheckCircle2 size={16} aria-hidden="true" />
                    Changes saved
                  </span>
                )}

                <button
                  type="submit"
                  className="provider-primary-button"
                  disabled={isProfileLoading || Boolean(profileLoadError) || isSavingProfile}
                >
                  {isSavingProfile ? 'Saving...' : 'Save Changes'}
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
              {propertiesLoadError && <p className="provider-action-error" role="alert">{propertiesLoadError}</p>}
              <div className="provider-profile-stat">
                <span>Properties</span>
                <strong>{properties.length}</strong>
                <small>Total listings</small>
              </div>

              <div className="provider-profile-stat">
                <span>Active Listings</span>
                <strong>{properties.filter((property) => property.status === 'Active').length}</strong>
                <small>Currently available</small>
              </div>

              <div className="provider-profile-stat">
                <span>Viewings</span>
                <strong>{viewings.length}</strong>
                <small>Total requests</small>
              </div>

              <div className="provider-profile-stat">
                <span>Messages</span>
                <strong>{conversations.length}</strong>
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
                  required
                  maxLength={128}
                  autoComplete="current-password"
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
                    required
                    minLength={8}
                    maxLength={128}
                    autoComplete="new-password"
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
                    required
                    minLength={8}
                    maxLength={128}
                    autoComplete="new-password"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="provider-secondary-button"
                disabled={isChangingPassword}
              >
                {isChangingPassword ? 'Updating...' : 'Update Password'}
              </button>
              {passwordNotice && <p className="provider-action-error" role="status">{passwordNotice}</p>}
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
                  navigate('/login');
                }
              }}
            >
              Sign Out
            </button>
          </section>
        </div>
      </main>
  );
};

export default ProviderProfile;