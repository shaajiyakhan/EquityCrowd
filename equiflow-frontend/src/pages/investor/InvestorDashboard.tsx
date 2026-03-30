import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { logout } from '../../features/auth/authSlice';
import type { AppDispatch } from '../../app/store';
import CampaignsSection from './sections/CampaignsSection';
import PortfolioSection from './sections/PortfolioSection';
import '../../App.css';

type Section = 'campaigns' | 'portfolio';

const navItems: { key: Section; label: string; icon: string }[] = [
  { key: 'campaigns', label: 'Campaigns',    icon: '🚀' },
  { key: 'portfolio', label: 'My Portfolio', icon: '📊' },
];

export default function InvestorDashboard() {
  const dispatch = useDispatch<AppDispatch>();
  const [active, setActive] = useState<Section>('campaigns');

  return (
    <div className="inv-dash-layout">
      <aside className="inv-dash-sidebar">
        <div className="inv-dash-brand">
          <div className="inv-dash-brand-icon">💹</div>
          <span className="inv-dash-brand-text">EquiFlow</span>
        </div>

        <div className="inv-dash-nav-label">Main Menu</div>

        <nav className="inv-dash-nav">
          {navItems.map((item) => (
            <button
              key={item.key}
              className={`inv-dash-nav-item ${active === item.key ? 'active' : ''}`}
              onClick={() => setActive(item.key)}
            >
              <span className="inv-dash-nav-icon">{item.icon}</span>
              <span className="inv-dash-nav-text">{item.label}</span>
              {active === item.key && <span className="inv-dash-nav-bar" />}
            </button>
          ))}
        </nav>

        <div className="inv-dash-sidebar-bottom">
          <div className="inv-dash-user-card">
            <div className="inv-dash-avatar">IV</div>
            <div className="inv-dash-user-info">
              <span className="inv-dash-user-name">Investor</span>
              <span className="inv-dash-user-role">Investor Account</span>
            </div>
          </div>
          <button className="inv-dash-logout" onClick={() => dispatch(logout())}>
            <span>🚪</span>
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="inv-dash-main">
        <div className="inv-dash-topbar">
          <div className="inv-dash-topbar-left">
            <h1 className="inv-dash-topbar-title">
              {active === 'campaigns' ? 'Browse Campaigns' : 'My Portfolio'}
            </h1>
            <span className="inv-dash-topbar-sub">
              {active === 'campaigns'
                ? 'Discover and invest in vetted opportunities'
                : 'Track your investments and returns'}
            </span>
          </div>
          <div className="inv-dash-topbar-right">
            <div className="inv-dash-topbar-badge">
              <span className="inv-dash-badge-dot" />
              Live Market
            </div>
          </div>
        </div>

        <div className="inv-dash-content">
          {active === 'campaigns' && <CampaignsSection />}
          {active === 'portfolio'  && <PortfolioSection />}
        </div>
      </main>
    </div>
  );
}