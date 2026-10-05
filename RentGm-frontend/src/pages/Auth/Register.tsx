import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Home,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';

import './Auth.css';

const Register = () => {
  return (
    <main className="auth-page">

      <section className="auth-container">

        {/* Left panel */}

        <div className="auth-brand-panel">

          <Link to="/" className="auth-logo">
            <span className="auth-logo-icon">
              <Home size={18} />
            </span>

            <span>RentGM</span>
          </Link>

          <div className="auth-brand-content">

            <span className="auth-eyebrow">
              Join RentGM
            </span>

            <h1>
              Your next home
              <br />
              <span>starts here.</span>
            </h1>

            <p>
              Create an account and start discovering
              properties across The Gambia.
            </p>

            <div className="auth-trust">

              <div>
                <ShieldCheck size={17} />
                Discover properties
              </div>

              <div>
                <ShieldCheck size={17} />
                Request viewings
              </div>

              <div>
                <ShieldCheck size={17} />
                Connect with providers
              </div>

            </div>

          </div>

        </div>

        {/* Form */}

        <div className="auth-form-panel">

          <div className="auth-form-container">

            <div className="auth-mobile-logo">
              <Link to="/" className="auth-logo">
                <span className="auth-logo-icon">
                  <Home size={17} />
                </span>

                <span>RentGM</span>
              </Link>
            </div>

            <div className="auth-form-header">

              <h2>Create an account</h2>

              <p>
                Get started with RentGM today.
              </p>

            </div>

            <form className="auth-form">

              <div className="form-group">

                <label htmlFor="fullName">
                  Full name
                </label>

                <div className="input-wrapper">

                  <User size={17} />

                  <input
                    id="fullName"
                    type="text"
                    placeholder="Your full name"
                  />

                </div>

              </div>

              <div className="form-group">

                <label htmlFor="email">
                  Email address
                </label>

                <div className="input-wrapper">

                  <Mail size={17} />

                  <input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                  />

                </div>

              </div>

              <div className="form-group">

                <label htmlFor="phone">
                  Phone number
                </label>

                <div className="input-wrapper">

                  <Phone size={17} />

                  <input
                    id="phone"
                    type="tel"
                    placeholder="+220 XXX XXXX"
                  />

                </div>

              </div>

              <div className="form-group">

                <label htmlFor="role">
                  Account type
                </label>

                <div className="role-options">

                  <label className="role-option">

                    <input
                      type="radio"
                      name="role"
                      value="CUSTOMER"
                      defaultChecked
                    />

                    <span>
                      <strong>Property Seeker</strong>
                      Find and rent properties
                    </span>

                  </label>

                  <label className="role-option">

                    <input
                      type="radio"
                      name="role"
                      value="OWNER"
                    />

                    <span>
                      <strong>Property Owner</strong>
                      List and manage properties
                    </span>

                  </label>

                  <label className="role-option">

                    <input
                      type="radio"
                      name="role"
                      value="AGENT"
                    />

                    <span>
                      <strong>Property Agent</strong>
                      Manage listings for clients
                    </span>

                  </label>

                </div>

              </div>

              <div className="form-group">

                <label htmlFor="registerPassword">
                  Password
                </label>

                <div className="input-wrapper">

                  <Lock size={17} />

                  <input
                    id="registerPassword"
                    type="password"
                    placeholder="Create a password"
                  />

                </div>

              </div>

              <div className="terms-row">

                <input
                  id="terms"
                  type="checkbox"
                />

                <label htmlFor="terms">
                  I agree to the RentGM terms and conditions.
                </label>

              </div>

              <button
                type="submit"
                className="auth-submit-button"
              >
                Create Account
                <ArrowRight size={17} />
              </button>

            </form>

            <p className="auth-switch">

              Already have an account?

              <Link to="/login">
                Sign in
              </Link>

            </p>

          </div>

        </div>

      </section>

    </main>
  );
};

export default Register;