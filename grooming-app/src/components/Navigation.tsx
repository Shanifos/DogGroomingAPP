import { NavLink, useLocation } from 'react-router-dom';
import { ProfileRole } from '../context/AuthContext';

type NavigationProps = {
  onSignOut: () => Promise<void>;
  userRole?: ProfileRole;
  isAuthenticated: boolean;
};

const linkClasses = ({ isActive }: { isActive: boolean }) =>
  [
    'rounded-md px-3 py-2 text-sm font-medium transition-colors',
    isActive
      ? 'bg-brand text-white shadow-sm'
      : 'text-slate-600 hover:bg-slate-200 hover:text-slate-900',
  ].join(' ');

export default function Navigation({
  onSignOut,
  userRole,
  isAuthenticated,
}: NavigationProps) {
  const location = useLocation();

  const showLogout = isAuthenticated && location.pathname !== '/login';

  return (
    <header className="border-b border-slate-200 bg-white shadow-sm">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4">
        <NavLink to="/" className="text-lg font-semibold text-brand-dark">
          Grooming Scheduler
        </NavLink>
        <nav className="flex items-center gap-2">
          {isAuthenticated && (
            <>
              <NavLink to="/" className={linkClasses}>
                Customer Portal
              </NavLink>
              {(userRole === 'employee' || userRole === 'admin') && (
                <NavLink to="/employee" className={linkClasses}>
                  Employee Portal
                </NavLink>
              )}
              {userRole === 'admin' && (
                <NavLink to="/admin" className={linkClasses}>
                  Admin Portal
                </NavLink>
              )}
            </>
          )}
          {!isAuthenticated && (
            <NavLink to="/login" className={linkClasses}>
              Login
            </NavLink>
          )}
          {showLogout && (
            <button
              onClick={onSignOut}
              className="rounded-md bg-slate-900 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-slate-700"
            >
              Sign Out
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}

