import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { Logo } from './Logo';
import {
  LayoutDashboard,
  Coins,
  Users,
  FolderClosed,
  Settings as SettingsIcon,
  Sun,
  Moon,
  Bell,
  Globe,
  CheckCircle2,
  ChevronRight,
  Menu,
  LogOut,
  User as UserIcon
} from 'lucide-react';

export const Layout: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const { theme, toggleTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const [langOpen, setLangOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => localStorage.getItem('sidebar-collapsed') === 'true');
  const [avatarOpen, setAvatarOpen] = useState(false);

  const langRef = useRef<HTMLDivElement>(null);
  const avatarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(event.target as Node)) {
        setLangOpen(false);
      }
      if (avatarRef.current && !avatarRef.current.contains(event.target as Node)) {
        setAvatarOpen(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, []);

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'U';
  };

  const toggleSidebar = () => {
    const nextState = !sidebarCollapsed;
    setSidebarCollapsed(nextState);
    localStorage.setItem('sidebar-collapsed', String(nextState));
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="app-container">
      <aside className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <Link to="/dashboard" className="logo-container">
          <Logo size={32} />
          <span className="logo-text">Adl 5:8</span>
        </Link>

        <nav className="nav-links">
          <NavLink to="/dashboard" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} end>
            <LayoutDashboard size={20} />
            <span>{t('dashboard')}</span>
          </NavLink>
          
          <NavLink to="/debts" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <Coins size={20} />
            <span>{t('debts')}</span>
          </NavLink>

          <NavLink to="/contacts" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <Users size={20} />
            <span>{t('contacts')}</span>
          </NavLink>

          <NavLink to="/folders" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <FolderClosed size={20} />
            <span>{t('folders')}</span>
          </NavLink>

          <NavLink to="/settings" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <SettingsIcon size={20} />
            <span>{t('settings')}</span>
          </NavLink>
        </nav>

        {user && (
          <div
            onClick={() => setAvatarOpen(!avatarOpen)}
            className="user-profile-nav"
            style={{ cursor: 'pointer', transition: 'background-color 0.2s ease', borderRadius: 'var(--radius-md)', padding: '0.5rem 0.25rem' }}
          >
            <div className="user-avatar">
              {getInitials(user.name)}
            </div>
            <div className="user-info">
              <span className="user-name" title={user.name} style={{ fontWeight: 600 }}>{user.name}</span>
              <span className="user-email">Owner</span>
            </div>
            <div className="chevron-icon-sidebar" style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', color: 'rgba(255, 255, 255, 0.4)' }}>
              <ChevronRight size={16} />
            </div>
          </div>
        )}
      </aside>

      <nav className="mobile-nav">
        <NavLink to="/dashboard" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`} end>
          <LayoutDashboard size={22} />
          <span>{t('dashboard')}</span>
        </NavLink>

        <NavLink to="/debts" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
          <Coins size={22} />
          <span>{t('debts')}</span>
        </NavLink>

        <NavLink to="/contacts" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
          <Users size={22} />
          <span>{t('contacts')}</span>
        </NavLink>

        <NavLink to="/folders" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
          <FolderClosed size={22} />
          <span>{t('folders')}</span>
        </NavLink>

        <NavLink to="/settings" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
          <SettingsIcon size={22} />
          <span>{t('settings')}</span>
        </NavLink>
      </nav>

      <main className={`main-content ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        <header className="top-header">
          <button onClick={toggleSidebar} className="icon-button" title="Toggle Sidebar" style={{ marginRight: '1rem' }}>
            <Menu size={20} style={{ color: 'var(--text-primary)' }} />
          </button>

          <div className="top-header-controls">
            <button onClick={toggleTheme} className="icon-button" title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}>
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            
            <div ref={langRef} style={{ position: 'relative' }}>
              <button
                onClick={() => setLangOpen(!langOpen)}
                className="icon-button"
                title="Select Language"
                style={{ display: 'flex', alignItems: 'center', gap: '2px' }}
              >
                <Globe size={18} />
                <span style={{ fontSize: '0.7rem', fontWeight: 700, marginLeft: '2px', color: 'var(--text-primary)' }}>{language}</span>
              </button>

              {langOpen && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="glass-card animate-scale-in"
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: '44px',
                    padding: '0.35rem',
                    minWidth: '130px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.2rem',
                    zIndex: 999,
                    boxShadow: 'var(--shadow-lg)',
                    border: '1px solid var(--glass-border)',
                    backgroundColor: 'var(--bg-secondary)',
                  }}
                >
                  {(['TJ', 'RU', 'EN'] as const).map((lang) => (
                    <button
                      key={lang}
                      onClick={() => {
                        setLanguage(lang);
                        setLangOpen(false);
                      }}
                      className="dropdown-item"
                      style={{
                        background: language === lang ? 'linear-gradient(135deg, rgba(0, 242, 254, 0.12), rgba(112, 0, 255, 0.04))' : 'none',
                        border: language === lang ? '1px solid rgba(0, 242, 254, 0.2)' : '1px solid transparent',
                        color: language === lang ? 'var(--accent-cyan)' : 'var(--text-primary)',
                        padding: '0.4rem 0.6rem',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        textAlign: 'left',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        width: '100%',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontFamily: 'var(--font-display)',
                      }}
                    >
                      <span>{lang === 'TJ' ? 'Тоҷикӣ' : lang === 'RU' ? 'Русский' : 'English'}</span>
                      <span style={{ fontSize: '0.65rem', opacity: 0.5 }}>{lang}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button className="icon-button" title="Services Verified" style={{ color: 'var(--color-success)' }}>
              <CheckCircle2 size={18} />
            </button>

            <button className="icon-button" title="Notification Log">
              <Bell size={18} />
              <span className="badge-dot"></span>
            </button>
            
            {user && (
              <div ref={avatarRef} className="avatar-popover-container" style={{ position: 'relative' }}>
                <div
                  onClick={() => setAvatarOpen(!avatarOpen)}
                  className="user-avatar"
                  style={{ width: '32px', height: '32px', fontSize: '0.8rem', marginLeft: '0.5rem', cursor: 'pointer' }}
                >
                  {getInitials(user.name)}
                </div>

                {avatarOpen && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="avatar-popover animate-scale-in"
                    style={{ zIndex: 999 }}
                  >
                    <div className="avatar-popover-header">
                      <span className="avatar-popover-name">{user.name}</span>
                      <span className="avatar-popover-email">{user.email}</span>
                    </div>
                    <button
                      onClick={() => {
                        setAvatarOpen(false);
                        navigate('/settings');
                      }}
                      className="avatar-popover-item"
                    >
                      <UserIcon size={16} />
                      <span>{t('settings')}</span>
                    </button>
                    <button
                      onClick={handleLogout}
                      className="avatar-popover-item danger"
                    >
                      <LogOut size={16} />
                      <span>{t('logout')}</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </header>

        <Outlet />
      </main>
    </div>
  );
};
export default Layout;
