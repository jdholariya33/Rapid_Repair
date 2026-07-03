import { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuthStore } from '../../store/authStore';
import { LogOut, Bell } from 'lucide-react';
import toast from 'react-hot-toast';

interface NavItem { label: string; path: string; icon: string }

const USER_NAV: NavItem[] = [
  { label: 'Home', path: '/dashboard', icon: '🏠' },
  { label: 'New Job', path: '/new-job', icon: '➕' },
  { label: 'Self-Help', path: '/self-help', icon: '💡' },
];

const WORKER_NAV: NavItem[] = [
  { label: 'Dashboard', path: '/worker', icon: '📡' },
  { label: 'Earnings', path: '/worker/earnings', icon: '💰' },
];

export default function AppShell({ children }: { children: ReactNode }) {
  const { user, clearAuth } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();
  const nav = user?.role === 'WORKER' ? WORKER_NAV : USER_NAV;

  function handleLogout() {
    clearAuth();
    toast.success('Logged out');
    navigate('/');
  }

  return (
    <div className="min-h-screen bg-surface flex flex-col">
      {/* Top Nav */}
      <header className="glass-strong sticky top-0 z-50 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-bold text-lg">
            <span className="text-2xl">⚡</span>
            <span className="text-gradient">Rapid Repair</span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {nav.map(item => (
              <Link key={item.path} to={item.path}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all
                  ${location.pathname === item.path
                    ? 'bg-brand-600 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
                <span>{item.icon}</span> {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <button className="relative p-2 text-gray-400 hover:text-white transition-colors">
              <Bell size={20} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-brand-500 rounded-full" />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center text-sm font-bold">
                {user?.fullName?.charAt(0).toUpperCase()}
              </div>
              <span className="hidden md:block text-sm font-medium text-gray-300">{user?.fullName}</span>
            </div>
            <button onClick={handleLogout}
              className="p-2 text-gray-400 hover:text-red-400 transition-colors" title="Logout">
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* Page content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {children}
        </motion.div>
      </main>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 glass-strong border-t border-border z-50">
        <div className="flex">
          {nav.map(item => (
            <Link key={item.path} to={item.path}
              className={`flex-1 flex flex-col items-center gap-1 py-3 text-xs font-medium transition-colors
                ${location.pathname === item.path ? 'text-brand-400' : 'text-gray-500'}`}>
              <span className="text-xl">{item.icon}</span>
              {item.label}
            </Link>
          ))}
          <button onClick={handleLogout}
            className="flex-1 flex flex-col items-center gap-1 py-3 text-xs font-medium text-gray-500">
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </nav>
    </div>
  );
}
