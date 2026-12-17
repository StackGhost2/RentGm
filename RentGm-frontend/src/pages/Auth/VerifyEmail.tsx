import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Mail, ShieldCheck } from 'lucide-react';

import RentGMLogo from '../../components/common/RentGMLogo';
import {
  resendEmailVerification,
  verifyEmailAddress,
} from '../../services/authApi';
import './Auth.css';

const VerifyEmail = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const initialEmail = (location.state as { email?: unknown } | null)?.email;
  const [email, setEmail] = useState(typeof initialEmail === 'string' ? initialEmail : '');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const handleVerify = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setIsSubmitting(true);
    try {
      await verifyEmailAddress(email.trim(), code);
      navigate('/login', {
        replace: true,
        state: { message: 'Your email is verified. You can now sign in.' },
      });
    } catch (verificationError: unknown) {
      setError(verificationError instanceof Error
        ? verificationError.message
        : 'Could not verify your email address.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    setError('');
    setMessage('');
    setIsResending(true);
    try {
      await resendEmailVerification(email.trim());
      setMessage('If this account needs verification, a new code will be sent.');
    } catch (resendError: unknown) {
      setError(resendError instanceof Error ? resendError.message : 'Could not resend the code.');
    } finally {
      setIsResending(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-container">
        <div className="auth-brand-panel">
          <Link to="/" className="auth-logo">
            <RentGMLogo />
          </Link>
          <div className="auth-brand-content">
            <span className="auth-eyebrow">One more step</span>
            <h1>Verify your<br /><span>email address.</span></h1>
            <p>Enter the six-digit code we sent you to activate your RentGM account.</p>
            <div className="auth-trust">
              <div><ShieldCheck size={17} />Secure account verification</div>
            </div>
          </div>
        </div>

        <div className="auth-form-panel">
          <div className="auth-form-container">
            <div className="auth-mobile-logo">
              <Link to="/" className="auth-logo"><RentGMLogo /></Link>
            </div>
            <div className="auth-form-header">
              <h2>Check your email</h2>
              <p>Your verification code is valid for 10 minutes.</p>
            </div>

            <form className="auth-form" onSubmit={handleVerify}>
              <div className="form-group">
                <label htmlFor="verificationEmail">Email address</label>
                <div className="input-wrapper">
                  <Mail size={17} />
                  <input
                    id="verificationEmail"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="verificationCode">Verification code</label>
                <div className="input-wrapper">
                  <ShieldCheck size={17} />
                  <input
                    id="verificationCode"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    placeholder="6-digit code"
                    value={code}
                    onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
                    required
                  />
                </div>
              </div>

              <button type="submit" className="auth-submit-button" disabled={isSubmitting}>
                {isSubmitting ? 'Verifying...' : 'Verify email'}
                <ArrowRight size={17} />
              </button>
              {error && <p className="auth-error" role="alert">{error}</p>}
              {message && <p className="auth-success" role="status">{message}</p>}
            </form>

            <p className="auth-switch">
              Didn't receive a code?
              <button
                type="button"
                className="auth-text-button"
                onClick={() => void handleResend()}
                disabled={isResending || !email.trim()}
              >
                {isResending ? 'Sending...' : 'Resend code'}
              </button>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
};

export default VerifyEmail;
