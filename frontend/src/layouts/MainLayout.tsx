import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, LogOut, Menu, Moon, Plus, Settings, Sun } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ORG_LOGO, ORG_NAME } from '../lib/branding';
import { displayName, initials } from '../lib/user';
import { UploadJDModal } from '../components/UploadJDModal';
import { ToastProvider } from '../components/ui/Toast';

type Theme = 'light' | 'dark';
const THEME_KEY = 'ihmcl_theme';

/** Light is always the default; dark is only the manual toggle, remembered here. */
function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => {
    try { return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light'; } catch { return 'light'; }
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem(THEME_KEY, theme); } catch { /* ignore */ }
  }, [theme]);
  return [theme, () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))] as const;
}

export const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [theme, toggleTheme] = useTheme();
  const [menu, setMenu] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [jd, setJd] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => { setMenu(false); setMobile(false); window.scrollTo(0, 0); }, [location.pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    const onDoc = (e: MouseEvent) => { if (wrap.current && !wrap.current.contains(e.target as Node)) setMenu(false); };
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('mousedown', onDoc);
    return () => { window.removeEventListener('scroll', onScroll); document.removeEventListener('mousedown', onDoc); };
  }, []);

  const dark = theme === 'dark';
  const accountItems = (
    <>
      <div className="menu-head"><span className="avatar">{initials(user?.email)}</span><span><b>{displayName(user?.email)}</b><small>{user?.email}</small></span></div>
      <div className="menu-sep" role="separator" />
      <Link className="menu-item" role="menuitem" to="/settings"><Settings className="ic ic-sm" /><span>Preferences</span></Link>
      <button className="menu-item" role="menuitemcheckbox" aria-checked={dark} type="button" onClick={toggleTheme}>
        {dark ? <Sun className="ic ic-sm" /> : <Moon className="ic ic-sm" />}<span>Dark mode</span><span className="switch" aria-hidden="true"><i /></span>
      </button>
      <div className="menu-sep" role="separator" />
      <button className="menu-item danger" role="menuitem" type="button" onClick={() => logout()}><LogOut className="ic ic-sm" /><span>Sign out</span></button>
    </>
  );
  const pill = ({ isActive }: { isActive: boolean }) => 'nav-pill' + (isActive ? ' active' : '');

  return (
    <ToastProvider>
      <div id="shell">
        <header className={`nav ${scrolled ? 'scrolled' : ''}`} id="nav">
          <div className="nav-inner">
            <Link className="nav-brand" to="/" aria-label="RecruitAI home">
              {ORG_LOGO ? <img src={ORG_LOGO} alt="" className="logo-tile" /> : <span className="logo-tile" aria-hidden="true">{ORG_NAME.slice(0, 3).toUpperCase()}</span>}
              <span>RecruitAI</span>
            </Link>
            <nav className="nav-links" aria-label="Main">
              <NavLink className={pill} to="/" end>Home</NavLink>
              <NavLink className={pill} to="/recruitment">Job profiles</NavLink>
            </nav>
            <div className="nav-right">
              <button className="btn btn-primary btn-sm nav-upload" type="button" onClick={() => setJd(true)}><Plus className="ic ic-sm" />Upload JD</button>
              <div className="menu-wrap" ref={wrap}>
                <button className="avatar-btn" type="button" aria-haspopup="menu" aria-expanded={menu} aria-label="Account menu" onClick={() => setMenu((m) => !m)}>
                  <span className="avatar">{initials(user?.email)}</span><ChevronDown className="ic ic-sm" />
                </button>
                {menu && <div className="menu" role="menu">{accountItems}</div>}
              </div>
              <button className="btn btn-ghost btn-icon nav-burger" type="button" aria-expanded={mobile} aria-label="Open menu" onClick={() => setMobile((m) => !m)}><Menu className="ic" /></button>
            </div>
          </div>
          {mobile && (
            <div className="mobile-menu">
              <NavLink className={pill} to="/" end>Home</NavLink>
              <NavLink className={pill} to="/recruitment">Job profiles</NavLink>
              <button className="btn btn-primary" type="button" onClick={() => { setMobile(false); setJd(true); }}><Plus className="ic ic-sm" />Upload JD</button>
              <div className="menu-sep" />
              <div className="mobile-user">{accountItems}</div>
            </div>
          )}
        </header>
        <main className="content" id="page">{children}</main>
      </div>
      {jd && <UploadJDModal onClose={() => setJd(false)} />}
    </ToastProvider>
  );
};

export default MainLayout;
