import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  BookOpen, 
  ArrowUpCircle, 
  Library, 
  Settings, 
  Bell, 
  LogOut,
  Menu,
  X,
  GraduationCap,
  ShieldCheck
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';

interface LayoutProps {
  children: React.ReactNode;
}

const navItems = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Admin', path: '/admin', icon: ShieldCheck, adminOnly: true },
  { name: 'My Courses', path: '/courses', icon: BookOpen },
  { name: 'Educator Tools', path: '/educator', icon: ArrowUpCircle },
  { name: 'Settings', path: '/settings', icon: Settings },
];

export default function Layout({ children }: LayoutProps) {
  const { user, profile, isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      navigate('/login');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  if (location.pathname === '/login') {
    return <>{children}</>;
  }

  const visibleNavItems = navItems.filter(item => !item.adminOnly || isAdmin);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Bar */}
      <header className="fixed top-0 w-full z-50 glass-panel border-b border-outline-variant/10 shadow-sm">
        <div className="flex justify-between items-center px-6 h-16 max-w-[1600px] mx-auto">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2">
              <GraduationCap className="w-8 h-8 text-primary" />
              <span className="text-xl font-bold text-primary tracking-tighter">NMRSW Student Buddy</span>
            </Link>
            <nav className="hidden md:flex items-center gap-1">
              {visibleNavItems.slice(0, 4).map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    "px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                    location.pathname === item.path 
                      ? "text-primary font-bold" 
                      : "text-secondary hover:bg-primary/5 hover:text-primary"
                  )}
                >
                  {item.name}
                </Link>
              ))}
            </nav>
          </div>
          
          <div className="flex items-center gap-4">
            <button className="p-2 text-secondary hover:bg-primary/5 rounded-full transition-colors relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full border-2 border-white"></span>
            </button>
            <div className="h-10 w-10 rounded-full overflow-hidden border-2 border-primary/10 cursor-pointer bg-surface-container-low" onClick={() => navigate('/settings')}>
              <img 
                src={profile?.photoURL || user?.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile?.displayName || user?.displayName || 'User')}&background=random`} 
                alt="User profile" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <button 
              className="md:hidden p-2 text-secondary"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 pt-16 pb-20 md:pb-0">
        {/* Sidebar - Desktop */}
        <aside className="hidden lg:flex h-[calc(100vh-64px)] w-64 fixed left-0 top-16 flex-col gap-2 pr-4 bg-surface-container-low/50 z-40">
          <div className="px-6 py-6 mb-2">
            <h2 className="text-lg font-black text-primary tracking-tight">ระบบ Student Buddy</h2>
            <p className="text-xs text-on-surface-variant font-medium opacity-70 uppercase tracking-widest">คณะกรรมการนักเรียน</p>
          </div>
          <nav className="flex flex-col gap-1">
            {visibleNavItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center gap-3 px-6 py-3 transition-all duration-200 group",
                  location.pathname === item.path
                    ? "text-primary bg-white rounded-r-full shadow-sm border-l-4 border-primary"
                    : "text-secondary hover:text-primary hover:translate-x-1"
                )}
              >
                <item.icon className={cn("w-5 h-5", location.pathname === item.path ? "fill-primary/10" : "")} />
                <span className="font-medium text-sm">{item.name}</span>
              </Link>
            ))}
          </nav>
          
          <div className="mt-auto p-4">
            <button 
              onClick={handleSignOut}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-outline-variant/30 text-error hover:bg-error/5 transition-colors font-semibold text-sm"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </aside>

        {/* Mobile Bottom Navigation */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-t border-outline-variant/10 px-6 py-3 flex justify-between items-center z-50 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
          {visibleNavItems.slice(0, 4).map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex flex-col items-center gap-1 transition-all",
                location.pathname === item.path ? "text-primary scale-110" : "text-secondary opacity-60"
              )}
            >
              <item.icon className={cn("w-6 h-6", location.pathname === item.path ? "fill-primary/10" : "")} />
              <span className="text-[10px] font-black uppercase tracking-tighter">{item.name.split(' ')[0]}</span>
            </Link>
          ))}
          <button 
            onClick={() => navigate('/settings')}
            className={cn(
              "flex flex-col items-center gap-1 transition-all",
              location.pathname === '/settings' ? "text-primary scale-110" : "text-secondary opacity-60"
            )}
          >
            <Settings className="w-6 h-6" />
            <span className="text-[10px] font-black uppercase tracking-tighter">Settings</span>
          </button>
        </nav>

        {/* Mobile Menu Overlay */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, x: -100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              className="fixed inset-0 z-50 bg-white md:hidden pt-16"
            >
              <nav className="flex flex-col p-6 gap-4">
                {visibleNavItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={cn(
                      "flex items-center gap-4 p-4 rounded-xl text-lg font-bold",
                      location.pathname === item.path ? "bg-primary/10 text-primary" : "text-secondary"
                    )}
                  >
                    <item.icon className="w-6 h-6" />
                    {item.name}
                  </Link>
                ))}
                <button 
                  onClick={handleSignOut}
                  className="flex items-center gap-4 p-4 rounded-xl text-lg font-bold text-error mt-4"
                >
                  <LogOut className="w-6 h-6" />
                  Sign Out
                </button>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Content */}
        <main className={cn(
          "flex-1 transition-all duration-300",
          "lg:ml-64 p-6 md:p-10 max-w-7xl mx-auto w-full"
        )}>
          {children}
        </main>
      </div>

      {/* Footer */}
      <footer className="w-full py-8 bg-white border-t border-outline-variant/10 mt-auto">
        <div className="flex flex-col md:flex-row justify-between items-center px-8 max-w-7xl mx-auto gap-4">
          <div className="flex flex-col items-center md:items-start gap-1">
            <span className="font-bold text-primary">NMRSW Student Buddy</span>
            <p className="text-on-surface-variant text-[10px] uppercase tracking-widest font-bold opacity-60">
              © 2024 NMRSW Student Buddy. ระบบ Student Buddy คณะกรรมการนักเรียน
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-6">
            {[
              { name: 'Privacy Policy', path: '/privacy' },
              { name: 'Terms of Service', path: '/terms' },
              { name: 'ผู้จัดทำ', path: '/creators' },
              { name: 'Support', path: '/support' }
            ].map((link) => (
              <Link 
                key={link.name} 
                to={link.path} 
                className="text-secondary text-[10px] uppercase tracking-widest font-bold hover:text-primary transition-colors"
              >
                {link.name}
              </Link>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
