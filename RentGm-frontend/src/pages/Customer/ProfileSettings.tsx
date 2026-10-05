import { useState } from 'react';
import { Link } from 'react-router-dom';
import './CustomerPages.css';

const ProfileSettings = () => {
  const [fullName, setFullName] = useState('Sarah Jaiteh');
  const [email, setEmail] = useState('sarah@example.com');
  const [phone, setPhone] = useState('+220 777 1234');
  const [location, setLocation] = useState('Kanifing, The Gambia');

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    // Profile API will be connected here later.
    console.log({
      fullName,
      email,
      phone,
      location,
    });
  };

  return (
    <div className="customer-page profile-page">
      <div className="customer-page-header">
        <div>
          <h1>Profile Settings</h1>
          <p>
            Manage your personal information and account settings.
          </p>
        </div>
      </div>

      <div className="profile-layout">
        {/* Profile summary */}
        <aside className="profile-summary">
          <div className="profile-avatar">
            SJ
          </div>

          <h2>Sarah Jaiteh</h2>
          <p>Property Seeker</p>

          <div className="profile-summary-divider" />

          <div className="profile-summary-item">
            <span>Email</span>
            <strong>{email}</strong>
          </div>

          <div className="profile-summary-item">
            <span>Phone</span>
            <strong>{phone}</strong>
          </div>

          <div className="profile-summary-item">
            <span>Location</span>
            <strong>{location}</strong>
          </div>
        </aside>

        {/* Profile form */}
        <section className="profile-content">
          <div className="profile-card">
            <div className="profile-card-header">
              <div>
                <h2>Personal Information</h2>
                <p>
                  Update the information associated with your
                  RentGM account.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="profile-form-grid">
                <div className="profile-form-group">
                  <label htmlFor="fullName">
                    Full Name
                  </label>

                  <input
                    id="fullName"
                    type="text"
                    value={fullName}
                    onChange={(event) =>
                      setFullName(event.target.value)
                    }
                  />
                </div>

                <div className="profile-form-group">
                  <label htmlFor="email">
                    Email Address
                  </label>

                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(event) =>
                      setEmail(event.target.value)
                    }
                  />
                </div>

                <div className="profile-form-group">
                  <label htmlFor="phone">
                    Phone Number
                  </label>

                  <input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(event) =>
                      setPhone(event.target.value)
                    }
                  />
                </div>

                <div className="profile-form-group">
                  <label htmlFor="location">
                    Location
                  </label>

                  <input
                    id="location"
                    type="text"
                    value={location}
                    onChange={(event) =>
                      setLocation(event.target.value)
                    }
                  />
                </div>
              </div>

              <div className="profile-form-actions">
                <button
                  type="button"
                  className="profile-cancel-btn"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="customer-primary-btn"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>

          {/* Password */}
          <div className="profile-card">
            <div className="profile-card-header">
              <div>
                <h2>Password & Security</h2>
                <p>
                  Keep your RentGM account secure by using a
                  strong password.
                </p>
              </div>
            </div>

            <div className="security-row">
              <div>
                <strong>Password</strong>
                <p>
                  Last updated recently
                </p>
              </div>

              <button
                type="button"
                className="profile-secondary-btn"
              >
                Change Password
              </button>
            </div>
          </div>

          {/* Account */}
          <div className="profile-card danger-card">
            <div className="profile-card-header">
              <div>
                <h2>Account</h2>
                <p>
                  Manage your RentGM account.
                </p>
              </div>
            </div>

            <div className="security-row">
              <div>
                <strong>Sign out</strong>
                <p>
                  Sign out of your RentGM account on this
                  device.
                </p>
              </div>

              <Link
                to="/login"
                className="profile-danger-btn"
              >
                Sign Out
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default ProfileSettings;