import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Mail } from "lucide-react";
import RentGMLogo from "../../components/common/RentGMLogo";
import { requestPasswordReset } from "../../services/authApi";
import "./Auth.css";

const ForgotPassword = () => {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    setError("");
    setIsSubmitting(true);
    try {
      await requestPasswordReset(email);
      setSubmitted(true);
    } catch (requestError: unknown) {
      setError(requestError instanceof Error
        ? requestError.message
        : "Could not request a password reset.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-container">
        <div className="auth-brand-panel">
          <Link to="/" className="auth-logo"><RentGMLogo /></Link>
          <div className="auth-brand-content">
            <span className="auth-eyebrow">Account recovery</span>
            <h1>Get back to <span>RentGM.</span></h1>
            <p>Request a secure link to choose a new password for your account.</p>
          </div>
        </div>

        <div className="auth-form-panel">
          <div className="auth-form-container">
            <div className="auth-form-header">
              <h2>Forgot your password?</h2>
              <p>Enter the email address associated with your account.</p>
            </div>

            {submitted ? (
              <>
                <p className="auth-success" role="status">
                  If an account exists for that email, password reset instructions will be sent.
                </p>
                <p className="auth-switch"><Link to="/login">Return to sign in</Link></p>
              </>
            ) : (
              <form className="auth-form" onSubmit={handleSubmit}>
                <div className="form-group">
                  <label htmlFor="email">Email address</label>
                  <div className="input-wrapper">
                    <Mail size={17} />
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      required
                    />
                  </div>
                </div>
                <button className="auth-submit-button" type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Sending..." : "Send reset link"}
                  <ArrowRight size={17} />
                </button>
                {error && <p className="auth-error" role="alert">{error}</p>}
                <p className="auth-switch"><Link to="/login">Return to sign in</Link></p>
              </form>
            )}
          </div>
        </div>
      </section>
    </main>
  );
};

export default ForgotPassword;
