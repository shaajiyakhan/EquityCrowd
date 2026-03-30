import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout } from '../../features/auth/authSlice';
import type { AppDispatch, RootState } from '../../app/store';
import AdminCampaignsSection from './sections/AdminCampaignsSection';
import AdminIssuersSection   from './sections/AdminIssuersSection';
import AdminInvestorsSection from './sections/AdminInvestorsSection';
import '../../App.css';

type Section = 'campaigns' | 'issuers' | 'investors';

const navItems: { key: Section; label: string; icon: string }[] = [
  { key: 'campaigns', label: 'Campaigns', icon: '📋' },
  { key: 'issuers',   label: 'Issuers',   icon: '🏢' },
  { key: 'investors', label: 'Investors', icon: '👥' },
];

const topbarMeta: Record<Section, { title: string; sub: string }> = {
  campaigns: { title: 'Campaigns', sub: 'Review, approve and manage all platform campaigns'  },
  issuers:   { title: 'Issuers',   sub: 'Manage issuer accounts, KYC status and permissions' },
  investors: { title: 'Investors', sub: 'View investor accounts, activity and compliance'    },
};

export default function AdminDashboard() {
  const dispatch  = useDispatch<AppDispatch>();
  const navigate  = useNavigate();
  const { email } = useSelector((s: RootState) => s.auth);
  const [active, setActive] = useState<Section>('campaigns');

  const initials = email ? email.slice(0, 2).toUpperCase() : 'AD';

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <div className="adm-wrap">
      <aside className="adm-sidebar">
        <div className="adm-brand">
          <span className="adm-brand-name">EquiFlow</span>
          <span className="adm-role-badge">ADMIN</span>
        </div>

        {email && <p className="adm-email">{email}</p>}

        <div className="adm-nav-section-label">Main Menu</div>

        <nav className="adm-nav">
          {navItems.map(item => (
            <button
              key={item.key}
              className={`adm-nav-btn ${active === item.key ? 'active' : ''}`}
              onClick={() => setActive(item.key)}
            >
              <span className="adm-nav-icon">{item.icon}</span>
              <span className="adm-nav-text">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="adm-user-card">
          <div className="adm-avatar">{initials}</div>
          <div className="adm-user-info">
            <span className="adm-user-name">{email ?? 'Admin'}</span>
            <span className="adm-user-role">Administrator</span>
          </div>
        </div>

        <button className="adm-logout" onClick={handleLogout}>
          <span>🚪</span><span>Logout</span>
        </button>
      </aside>

      <main className="adm-main">
        <div className="adm-topbar">
          <div className="adm-topbar-left">
            <h1 className="adm-topbar-title">{topbarMeta[active].title}</h1>
            <span className="adm-topbar-sub">{topbarMeta[active].sub}</span>
          </div>
          <div className="adm-portal-badge">
            <span className="adm-badge-dot" />
            Admin Portal
          </div>
        </div>

        <div className="adm-content">
          {active === 'campaigns' && <AdminCampaignsSection />}
          {active === 'issuers'   && <AdminIssuersSection />}
          {active === 'investors' && <AdminInvestorsSection />}
        </div>
      </main>
    </div>
  );
}