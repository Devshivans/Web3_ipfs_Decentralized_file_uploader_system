import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { HiOutlineCube, HiOutlineLogout } from 'react-icons/hi';

export default function Navbar() {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <HiOutlineCube className="navbar-icon" />
        <span className="navbar-title">IPFS Vault</span>
      </Link>

      <div className="navbar-actions">
        {isAuthenticated ? (
          <button className="btn btn-ghost" onClick={handleLogout} id="logout-btn">
            <HiOutlineLogout />
            <span>Logout</span>
          </button>
        ) : (
          <div className="navbar-links">
            <Link to="/login" className="btn btn-ghost" id="login-link">
              Login
            </Link>
            <Link to="/register" className="btn btn-primary" id="register-link">
              Register
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}
