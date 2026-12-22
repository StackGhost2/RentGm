import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';

import RentGMLogo from '../../components/common/RentGMLogo';
import { setDemoSession } from '../../data/demoSession';
import { initializeAccountData } from '../../data/initializeAccountData';
import { loginWithPassword } from '../../services/authApi';
import './Auth.css';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const loginMessage = (location.state as { message?: unknown } | null)?.message;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;
    const data = new FormData(event.currentTarget);
    const email = String(data.get('email') ?? '').trim();
    const password = String(data.get('password') ?? '');
    setError('');
    setIsSubmitting(true);
    try {
      const session = await loginWithPassword(email, password);
      setDemoSession(session);
      void initializeAccountData(session);
      // Only honor a deep link inside the authenticated user's own portal.
      const requestedPath = (location.state as { from?: unknown } | null)?.from;
      const target = typeof requestedPath === 'string' && requestedPath.startsWith(`/${session.role}/`)
        ? requestedPath
        : `/${session.role}`;
      navigate(target);
    } catch (loginError: unknown) {
      setError(loginError instanceof Error ? loginError.message : 'Could not sign in.');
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
              Welcome back
            </span>

            <h1>
              Find your next
              <br />
              <span>home in The Gambia.</span>
            </h1>

            <p>
              Sign in to discover properties, manage
              your saved listings and request viewings.
            </p>

            <div className="auth-trust">

              <div>
                <ShieldCheck size={17} />
                Trusted property listings
              </div>

              <div>
                <Lock size={17} />
                Secure account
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

              <h2>Welcome back</h2>

              <p>
                Enter your details to access your account.
              </p>

            </div>

            <form className="auth-form" onSubmit={handleSubmit}>
              {typeof loginMessage === 'string' && (
                <p className="auth-success" role="status">{loginMessage}</p>
              )}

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

                <div className="form-label-row">

                  <label htmlFor="password">
                    Password
                  </label>

                  <Link to="/forgot-password">
                    Forgot password?
                  </Link>

                </div>

                <div className="input-wrapper">

                  <Lock size={17} />

                  <input
                    id="password"
                    name="password"
                    type="password"
                    placeholder="Enter your password"
                    required
                  />

                </div>

              </div>

              <label className="remember-me">

                <input type="checkbox" />

                <span>
                  Remember me
                </span>

              </label>

              <button
                type="submit"
                className="auth-submit-button"
                disabled={isSubmitting}
                aria-busy={isSubmitting}
              >
                {isSubmitting ? 'Signing in...' : 'Sign In'}
                {isSubmitting
                  ? <span className="auth-submit-spinner" aria-hidden="true" />
                  : <ArrowRight size={17} />}
              </button>
              {error && <p className="auth-error" role="alert">{error}</p>}

            </form>

            <div className="auth-divider">
              <span>or</span>
            </div>

            <p className="auth-switch">

              Don't have an account?

              <Link to="/register">
                Create an account
              </Link>

            </p>

          </div>

        </div>

      </section>

    </main>
  );
};

export default Login;