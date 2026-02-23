import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Pizza, LogOut, User, ShieldCheck } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white border-b border-stone-200 sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-orange-600 font-bold text-xl">
          <Pizza className="w-8 h-8" />
          <span>SliceMaster</span>
        </Link>

        <div className="flex items-center gap-6">
          {user ? (
            <>
              {user.role === 'admin' ? (
                <Link to="/admin" className="flex items-center gap-1 text-stone-600 hover:text-orange-600 transition-colors">
                  <ShieldCheck className="w-5 h-5" />
                  <span className="hidden sm:inline">Admin Panel</span>
                </Link>
              ) : (
                <>
                  <Link to="/dashboard" className="flex items-center gap-1 text-stone-600 hover:text-orange-600 transition-colors">
                    <User className="w-5 h-5" />
                    <span className="hidden sm:inline">My Orders</span>
                  </Link>
                  <Link to="/custom-pizza" className="bg-orange-600 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-orange-700 transition-colors">
                    Build Pizza
                  </Link>
                </>
              )}
              <button
                onClick={handleLogout}
                className="flex items-center gap-1 text-stone-600 hover:text-red-600 transition-colors"
              >
                <LogOut className="w-5 h-5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <div className="flex items-center gap-4">
              <Link to="/login" className="bg-orange-600 text-white px-6 py-2 rounded-full text-sm font-bold hover:bg-orange-700 transition-colors">
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
