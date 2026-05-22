import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { HiOutlineLockClosed, HiOutlineShieldCheck } from 'react-icons/hi';

export default function ResetPassword() {
  const { token } = useParams();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [success, setSuccess] = useState(false);
  const { resetPassword, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    const result = await resetPassword(token, password);
    if (result.success) {
      setSuccess(true);
      toast.success('Password reset successful!');
      setTimeout(() => navigate('/login'), 3000);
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

      <div className="auth-card" id="reset-password-card">
        <div className="auth-card__header">
          <h1 className="auth-card__title">Reset Password</h1>
          <p className="auth-card__subtitle">
            {success ? 'Your password has been updated' : 'Enter your new password'}
          </p>
        </div>

        {!success ? (
          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="reset-password" className="form-label">
                <HiOutlineLockClosed /> New Password
              </label>
              <input
                type="password"
                id="reset-password"
                className="form-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="new-password"
              />
            </div>

            <div className="form-group">
              <label htmlFor="reset-confirm" className="form-label">
                <HiOutlineLockClosed /> Confirm Password
              </label>
              <input
                type="password"
                id="reset-confirm"
                className="form-input"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                autoComplete="new-password"
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={loading}
              id="reset-submit"
            >
              {loading ? (
                <span className="btn-loading">Resetting...</span>
              ) : (
                <>
                  <HiOutlineShieldCheck /> Reset Password
                </>
              )}
            </button>
          </form>
        ) : (
          <div className="auth-success">
            <div className="auth-success__icon">🔒</div>
            <p>Password updated! Redirecting to login...</p>
          </div>
        )}

        <div className="auth-card__footer">
          <Link to="/login" className="auth-link" id="back-to-login-reset">
            ← Back to login
          </Link>
        </div>
      </div>
    </div>
  );
}
