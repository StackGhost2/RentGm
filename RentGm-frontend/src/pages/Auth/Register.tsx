import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';

import RentGMLogo from '../../components/common/RentGMLogo';
import { registerAccount } from '../../services/authApi';
import './Auth.css';

const Register = () => {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get('fullName') ?? '').trim();
    const email = String(data.get('email') ?? '').trim();
    const phone = String(data.get('phone') ?? '').trim();
    const roleValue = String(data.get('role') ?? 'CUSTOMER');
    if (!name || !email || !phone || String(data.get('password') ?? '').length < 8) {
      setError('Complete all required fields and use a password with at least 8 characters.');
      return;
    }
    setError('');
    setIsSubmitting(true);
    try {
      await registerAccount({
        fullName: name,
        email,
        phone,
        password: String(data.get('password') ?? ''),
        role: roleValue === 'CUSTOMER' ? 'CUSTOMER' : 'PROVIDER',
      });
      navigate('/verify-email', { state: { email } });
    } catch (registrationError: unknown) {
      setError(registrationError instanceof Error ? registrationError.message : 'Could not create an account.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="auth-page">

      <section className="auth-container">

        {/* Left panel */}

        <div className="auth-brand-panel">

          <Link to="/" className="auth-logo">
            <RentGMLogo />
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
                <RentGMLogo />
              </Link>
            </div>

            <div className="auth-form-header">

              <h2>Create an account</h2>

              <p>
                Get started with RentGM today.
              </p>

            </div>

            <form className="auth-form" onSubmit={handleSubmit}>
              <p className="auth-demo-notice">
                Create a customer or provider account. Admin accounts are created separately.
              </p>

              <div className="form-group">

                <label htmlFor="fullName">
                  Full name
                </label>

                <div className="input-wrapper">

                  <User size={17} />

                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    placeholder="Your full name"
                    required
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
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    required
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
                    name="phone"
                    type="tel"
                    placeholder="+220 XXX XXXX"
                    required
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
                      required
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
                    name="password"
                    type="password"
                    placeholder="Create a password"
                    minLength={8}
                    required
                  />

                </div>

              </div>

              <div className="terms-row">

                <input
                  id="terms"
                  type="checkbox"
                  required
                />

                <label htmlFor="terms">
                  I agree to the RentGM terms and conditions.
                </label>

              </div>

              <button
                type="submit"
                className="auth-submit-button"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Sending verification code...' : 'Create Account'}
                <ArrowRight size={17} />
              </button>
              {error && <p className="auth-error" role="alert">{error}</p>}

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