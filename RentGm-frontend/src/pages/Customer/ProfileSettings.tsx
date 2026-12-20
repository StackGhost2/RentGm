import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound, LogOut, Mail, MapPin, Phone } from 'lucide-react';
import { clearDemoSession, updateDemoSessionProfile } from '../../data/demoSession';
import { changePassword } from '../../services/authApi';
import {
  fetchUserProfile,
  updateUserProfile,
  type UserProfile,
} from '../../services/userProfileApi';
import './CustomerPages.css';

const ProfileSettings = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSaved, setPasswordSaved] = useState(false);

  useEffect(() => {
    let active = true;
    fetchUserProfile()
      .then((loadedProfile) => {
        if (!active) return;
        setProfile(loadedProfile);
        setFullName(loadedProfile.fullName);
        setEmail(loadedProfile.email);
        setPhone(loadedProfile.phone);
        setLocation(loadedProfile.location);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : 'Could not load your profile.');
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [loadAttempt]);

  const resetForm = () => {
    if (!profile) return;
    setFullName(profile.fullName);
    setEmail(profile.email);
    setPhone(profile.phone);
    setLocation(profile.location);
    setError('');
    setSaved(false);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    setError('');
    setSaved(false);

    try {
      const updatedProfile = await updateUserProfile({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        location: location.trim(),
      });
      setProfile(updatedProfile);
      setFullName(updatedProfile.fullName);
      setEmail(updatedProfile.email);
      setPhone(updatedProfile.phone);
      setLocation(updatedProfile.location);
      updateDemoSessionProfile({
        name: updatedProfile.fullName,
        email: updatedProfile.email,
      });
      setSaved(true);
    } catch (saveError: unknown) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save your profile.');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPasswordError('');
    setPasswordSaved(false);
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    setIsChangingPassword(true);
    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordSaved(true);
    } catch (changeError: unknown) {
      setPasswordError(changeError instanceof Error ? changeError.message : 'Could not update your password.');
    } finally {
      setIsChangingPassword(false);
    }
  };

  if (isLoading) {
    return (
      <div className="customer-page profile-page">
        <p role="status">Loading your profile...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="customer-page profile-page">
        <div className="customer-page-header">
          <div>
            <h1>Profile settings</h1>
            <p>Manage your personal information and account settings.</p>
          </div>
        </div>
        <p className="profile-form-error" role="alert">{error || 'Could not load your profile.'}</p>
        <button
          type="button"
          className="customer-primary-btn"
          onClick={() => {
            setError('');
            setIsLoading(true);
            setLoadAttempt((attempt) => attempt + 1);
          }}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="customer-page profile-page">
      <div className="customer-page-header">
        <div>
          <h1>Profile settings</h1>
          <p>Manage your personal information and account settings.</p>
        </div>
      </div>

      <div className="profile-layout">
        <aside className="profile-summary">
          <div className="profile-avatar">
            {profile.fullName.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()}
          </div>

          <h2>{profile.fullName}</h2>
          <p>Renter</p>

          <div className="profile-summary-divider" />

          <div className="profile-summary-item">
            <span><Mail size={14} aria-hidden="true" />Email</span>
            <strong>{profile.email || 'Not provided'}</strong>
          </div>

          <div className="profile-summary-item">
            <span><Phone size={14} aria-hidden="true" />Phone</span>
            <strong>{profile.phone || 'Not provided'}</strong>
          </div>

          <div className="profile-summary-item">
            <span><MapPin size={14} aria-hidden="true" />Location</span>
            <strong>{profile.location || 'Not provided'}</strong>
          </div>
        </aside>

        <section className="profile-content">
          <div className="profile-card">
            <div className="profile-card-header">
              <div>
                <h2>Personal information</h2>
                <p>Update the information associated with your RentGM account.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              {error && <p className="profile-form-error" role="alert">{error}</p>}
              <div className="profile-form-grid">
                <div className="profile-form-group">
                  <label htmlFor="fullName">Full name</label>
                  <input
                    id="fullName"
                    type="text"
                    autoComplete="name"
                    maxLength={120}
                    required
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                  />
                </div>

                <div className="profile-form-group">
                  <label htmlFor="email">Email address</label>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    maxLength={254}
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                </div>

                <div className="profile-form-group">
                  <label htmlFor="phone">Phone number</label>
                  <input
                    id="phone"
                    type="tel"
                    autoComplete="tel"
                    maxLength={40}
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                  />
                </div>

                <div className="profile-form-group">
                  <label htmlFor="location">Location</label>
                  <input
                    id="location"
                    type="text"
                    autoComplete="address-level2"
                    maxLength={160}
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                  />
                </div>
              </div>

              <div className="profile-form-actions">
                <button
                  type="button"
                  className="profile-cancel-btn"
                  onClick={resetForm}
                  disabled={isSaving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="customer-primary-btn"
                  disabled={isSaving}
                >
                  {isSaving ? 'Saving...' : 'Save changes'}
                </button>
                {saved && <span role="status">Profile updated.</span>}
              </div>
            </form>
          </div>

          <div className="profile-card">
            <div className="profile-card-header">
              <div>
                <h2>Password &amp; security</h2>
                <p>Keep your RentGM account secure by using a strong password.</p>
              </div>
            </div>

            <div className="security-row">
              <div>
                <strong>Password</strong>
                <p>Use at least 8 characters that you don&apos;t use elsewhere.</p>
              </div>

              <button
                type="button"
                className="profile-secondary-btn"
                onClick={() => {
                  setShowPasswordForm((show) => !show);
                  setPasswordError('');
                  setPasswordSaved(false);
                }}
              >
                {showPasswordForm ? 'Cancel' : <><KeyRound size={16} aria-hidden="true" />Change password</>}
              </button>
            </div>
            {showPasswordForm && (
              <form className="profile-password-form" onSubmit={(event) => void handlePasswordSubmit(event)}>
                <label htmlFor="customer-current-password">Current password</label>
                <input
                  id="customer-current-password"
                  type="password"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  autoComplete="current-password"
                  maxLength={128}
                  required
                />
                <label htmlFor="customer-new-password">New password</label>
                <input
                  id="customer-new-password"
                  type="password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={128}
                  required
                />
                <label htmlFor="customer-confirm-password">Confirm new password</label>
                <input
                  id="customer-confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={128}
                  required
                />
                {passwordError && <p role="alert">{passwordError}</p>}
                {passwordSaved && <p role="status">Password updated. Other sessions have been signed out.</p>}
                <button type="submit" className="customer-primary-btn" disabled={isChangingPassword}>
                  {isChangingPassword ? 'Updating...' : 'Update password'}
                </button>
              </form>
            )}
          </div>

          <div className="profile-card danger-card">
            <div className="profile-card-header">
              <div>
                <h2>Account</h2>
                <p>Manage your RentGM account.</p>
              </div>
            </div>

            <div className="security-row">
              <div>
                <strong>Sign out</strong>
                <p>Sign out of your RentGM account on this device.</p>
              </div>

              <Link
                to="/login"
                className="profile-danger-btn"
                onClick={() => clearDemoSession()}
              >
                <LogOut size={16} aria-hidden="true" />
                Sign out
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default ProfileSettings;
