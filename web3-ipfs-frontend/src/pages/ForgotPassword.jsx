import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { HiOutlineMail, HiOutlinePaperAirplane } from 'react-icons/hi';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const { forgotPassword, loading } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await forgotPassword(email);
    if (result.success) {
      setSent(true);
      toast.success('Reset link sent!');
    } else {
      toast.error(result.message);
    }
  };

  return (
    <div className="auth-page">
      <div className="floating-particles">
        {[...Array(6)].map((_, i) => (
          <div key={i} className={`particle particle--${i + 1}`} />
        ))}
      </div>

      <div className="auth-card" id="forgot-password-card">
        <div className="auth-card__header">
          <h1 className="auth-card__title">Forgot Password</h1>
          <p className="auth-card__subtitle">
            {sent
              ? 'Check your email for the reset link'
              : 'Enter your email to receive a reset link'}
          </p>
        </div>

        {!sent ? (
          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="forgot-email" className="form-label">
                <HiOutlineMail /> Email
              </label>
              <input
                type="email"
                id="forgot-email"
                className="form-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={loading}
              id="forgot-submit"
            >
              {loading ? (
                <span className="btn-loading">Sending...</span>
              ) : (
                <>
                  <HiOutlinePaperAirplane /> Send Reset Link
                </>
              )}
            </button>
          </form>
        ) : (
          <div className="auth-success">
            <div className="auth-success__icon">✉️</div>
            <p>We've sent a password reset link to <strong>{email}</strong></p>
          </div>
        )}

        <div className="auth-card__footer">
          <Link to="/login" className="auth-link" id="back-to-login">
            ← Back to login
          </Link>
        </div>
      </div>
    </div>
  );
}
