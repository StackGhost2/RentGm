import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, Lock } from "lucide-react";
import RentGMLogo from "../../components/common/RentGMLogo";
import { resetPasswordWithToken } from "../../services/authApi";
import "./Auth.css";

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [isComplete, setIsComplete] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const password = String(formData.get("password") ?? "");
    const confirmPassword = String(formData.get("confirmPassword") ?? "");
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setError("");
    setIsSubmitting(true);
    try {
      await resetPasswordWithToken(token, password);
      setIsComplete(true);
    } catch (resetError: unknown) {
      setError(resetError instanceof Error
        ? resetError.message
        : "Could not reset your password.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const hasValidTokenShape = /^[a-f0-9]{64}$/i.test(token);

  return (
    <main className="auth-page">
      <section className="auth-container">
        <div className="auth-brand-panel">
          <Link to="/" className="auth-logo"><RentGMLogo /></Link>
          <div className="auth-brand-content">
            <span className="auth-eyebrow">Secure account</span>
            <h1>Choose a new <span>password.</span></h1>
            <p>Your reset link can only be used once and expires after 30 minutes.</p>
          </div>
        </div>

        <div className="auth-form-panel">
          <div className="auth-form-container">
            <div className="auth-form-header">
              <h2>Reset your password</h2>
              <p>Use at least 8 characters for your new password.</p>
            </div>

            {isComplete ? (
              <>
                <p className="auth-success" role="status">
                  Your password has been updated. Sign in with your new password.
                </p>
                <p className="auth-switch"><Link to="/login">Continue to sign in</Link></p>
              </>
            ) : !hasValidTokenShape ? (
              <>
                <p className="auth-error" role="alert">
                  This password reset link is invalid or expired. Request a new one to continue.
                </p>
                <p className="auth-switch"><Link to="/forgot-password">Request another link</Link></p>
              </>
            ) : (
              <form className="auth-form" onSubmit={handleSubmit}>
                <div className="form-group">
                  <label htmlFor="password">New password</label>
                  <div className="input-wrapper">
                    <Lock size={17} />
                    <input
                      id="password"
                      name="password"
                      type="password"
                      autoComplete="new-password"
                      minLength={8}
                      maxLength={128}
                      required
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="confirmPassword">Confirm new password</label>
                  <div className="input-wrapper">
                    <Lock size={17} />
                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type="password"
                      autoComplete="new-password"
                      minLength={8}
                      maxLength={128}
                      required
                    />
                  </div>
                </div>
                <button className="auth-submit-button" type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Updating..." : "Update password"}
                  <ArrowRight size={17} />
                </button>
                {error && <p className="auth-error" role="alert">{error}</p>}
              </form>
            )}
          </div>
        </div>
      </section>
    </main>
  );
};

export default ResetPassword;
