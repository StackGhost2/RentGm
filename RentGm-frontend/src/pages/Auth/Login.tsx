import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Home,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';

import './Auth.css';

const Login = () => {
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
                <span className="auth-logo-icon">
                  <Home size={17} />
                </span>
                <span>RentGM</span>
              </Link>
            </div>

            <div className="auth-form-header">

              <h2>Welcome back</h2>

              <p>
                Enter your details to access your account.
              </p>

            </div>

            <form className="auth-form">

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
                    type="password"
                    placeholder="Enter your password"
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
              >
                Sign In
                <ArrowRight size={17} />
              </button>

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