import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout } from '../../features/auth/authSlice';
import type { AppDispatch, RootState } from '../../app/store';
import KycSection       from './sections/KycSection';
import CampaignsSection from './sections/CampaignsSection';
import InvestorsSection from './sections/InvestorsSection';
import ReportsSection   from './sections/ReportsSection';
import '../../App.css';

type Section = 'kyc' | 'campaigns' | 'investors' | 'reports';

const navItems: { key: Section; label: string; icon: string }[] = [
  { key: 'kyc',       label: 'Profile & KYC', icon: '🪪' },
  { key: 'campaigns', label: 'My Campaign',   icon: '📢' },
  { key: 'investors', label: 'Investors',     icon: '👥' },
  { key: 'reports',   label: 'Reports',       icon: '📊' },
];

const topbarMeta: Record<Section, { title: string; sub: string }> = {
  kyc:       { title: 'Profile & KYC',  sub: 'Verify your identity and complete your issuer profile'  },
  campaigns: { title: 'My Campaign',    sub: 'Manage your fundraising campaign and milestones'        },
  investors: { title: 'Investors',      sub: 'View and manage your investor relationships'            },
  reports:   { title: 'Reports',        sub: 'Track performance, analytics and financial reports'     },
};

export default function IssuerDashboard() {
  const dispatch  = useDispatch<AppDispatch>();
  const navigate  = useNavigate();
  const { email } = useSelector((s: RootState) => s.auth);
  const [active, setActive] = useState<Section>('kyc');

  const initials = email ? email.slice(0, 2).toUpperCase() : 'IS';

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <div className="iss-wrap">
      <aside className="iss-sidebar">
        <div className="iss-brand">
          <span className="iss-brand-name">EquiFlow</span>
          <span className="iss-role-badge">ISSUER</span>
        </div>

        {email && <p className="iss-email">{email}</p>}

        <div className="iss-nav-section-label">Main Menu</div>

        <nav className="iss-nav">
          {navItems.map(item => (
            <button
              key={item.key}
              className={`iss-nav-btn ${active === item.key ? 'active' : ''}`}
              onClick={() => setActive(item.key)}
            >
              <span className="iss-nav-icon">{item.icon}</span>
              <span className="iss-nav-text">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="iss-user-card">
          <div className="iss-avatar">{initials}</div>
          <div className="iss-user-info">
            <span className="iss-user-name">{email ?? 'Issuer'}</span>
            <span className="iss-user-role">Issuer Account</span>
          </div>
        </div>

        <button className="iss-logout" onClick={handleLogout}>
          <span>🚪</span><span>Logout</span>
        </button>
      </aside>

      <main className="iss-main">
        <div className="iss-topbar">
          <div className="iss-topbar-left">
            <h1 className="iss-topbar-title">{topbarMeta[active].title}</h1>
            <span className="iss-topbar-sub">{topbarMeta[active].sub}</span>
          </div>
          <div className="iss-portal-badge">
            <span className="iss-badge-dot" />
            Issuer Portal
          </div>
        </div>

        <div className="iss-content">
          {active === 'kyc'       && <KycSection />}
          {active === 'campaigns' && <CampaignsSection />}
          {active === 'investors' && <InvestorsSection />}
          {active === 'reports'   && <ReportsSection />}
        </div>
      </main>
    </div>
  );
}