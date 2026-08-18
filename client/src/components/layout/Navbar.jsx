import { Link, useNavigate } from 'react-router-dom';
import { Map, LogIn, LogOut, User, Shield } from 'lucide-react';
import useAuthStore from '../../store/useAuthStore.js';
import { logout } from '../../api/auth.js';
import toast from 'react-hot-toast';
import Badge from '../ui/Badge.jsx';

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, clearUser } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
    } catch {
      // ignore server errors on logout
    } finally {
      clearUser();
      toast.success('Logged out successfully.');
      navigate('/');
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <div className="navbar-logo-icon">
            <Map size={18} />
          </div>
          Medi Maps
        </Link>

        {/* Actions */}
        <div className="navbar-actions">
          {isAuthenticated ? (
            <>
              {isAdmin && (
                <Link to="/admin">
                  <button
                    className="btn btn-secondary btn-sm"
                    style={{ gap: '6px' }}
                  >
                    <Shield size={14} />
                    Admin
                  </button>
                </Link>
              )}
              <div className="navbar-user">
                <User size={14} />
                <span>{user?.name?.split(' ')[0] || 'User'}</span>
                {isAdmin && (
                  <Badge color="purple" style={{ fontSize: '10px' }}>
                    Admin
                  </Badge>
                )}
              </div>
              <button
                className="btn btn-ghost btn-sm"
                onClick={handleLogout}
              >
                <LogOut size={15} />
                Logout
              </button>
            </>
          ) : (
            <Link to="/login">
              <button className="btn btn-primary btn-sm">
                <LogIn size={15} />
                Login
              </button>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
