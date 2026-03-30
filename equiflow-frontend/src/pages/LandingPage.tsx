import { Link } from 'react-router-dom';
import '../App.css';

const features = [
  {
    icon: '🎯',
    title: 'Smart Matching',
    desc: 'Connect investors and founders through sector, stage, and opportunity fit.',
  },
  {
    icon: '🔒',
    title: 'Secure & Trusted',
    desc: 'Verified profiles, controlled workflows, and a safer investing experience.',
  },
  {
    icon: '📊',
    title: 'Live Insights',
    desc: 'Track campaign progress, investor activity, and portfolio performance in real time.',
  },
  {
    icon: '🌍',
    title: 'Global Access',
    desc: 'Reach a wider capital network and discover opportunities across industries.',
  },
];

const steps = [
  {
    step: '01',
    title: 'Create Your Profile',
    desc: 'Join as an investor or issuer and set up your account in minutes.',
  },
  {
    step: '02',
    title: 'Discover Opportunities',
    desc: 'Browse campaigns, review details, and connect with the right opportunities.',
  },
  {
    step: '03',
    title: 'Invest & Grow',
    desc: 'Fund promising ventures, track performance, and grow with confidence.',
  },
];

const stats = [
  { label: 'Active Campaigns', value: '500+' },
  { label: 'Capital Facilitated', value: '$120M+' },
  { label: 'Successful Deals', value: '1,200+' },
];

export default function LandingPage() {
  return (
    <div className="lp-page">
      {/* Navbar */}
      <nav className="navbar navbar-expand-lg sticky-top lp-navbar">
        <div className="container py-2">
          <Link to="/" className="navbar-brand fw-bold fs-3 m-0 text-decoration-none lp-logo">
            EquiFlow
          </Link>

          <button
            className="navbar-toggler border-0 shadow-none"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#landingNav"
            aria-controls="landingNav"
            aria-expanded="false"
            aria-label="Toggle navigation"
            style={{ filter: 'invert(1)' }}
          >
            <span className="navbar-toggler-icon" />
          </button>

          <div className="collapse navbar-collapse" id="landingNav">
            <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-2 mt-3 mt-lg-0">
              <li className="nav-item">
                <a href="#features" className="nav-link lp-nav-link">Features</a>
              </li>
              <li className="nav-item">
                <a href="#how-it-works" className="nav-link lp-nav-link">How It Works</a>
              </li>
              <li className="nav-item">
                <Link to="/login" className="nav-link lp-nav-link">Sign In</Link>
              </li>
              <li className="nav-item ms-lg-2">
                <Link to="/register" className="btn lp-btn-primary-sm">Get Started</Link>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="lp-hero">
        <div className="container py-5">
          <div className="row align-items-center g-5">
            <div className="col-lg-7">
              <div className="lp-hero-badge">Modern equity crowdfunding platform</div>

              <h1 className="display-3 fw-bold lh-sm mb-4 lp-hero-title">
                Where ambitious companies
                <br />
                <span className="lp-highlight">meet confident investors</span>
              </h1>

              <p className="lead mb-4 lp-hero-subtitle">
                EquiFlow helps issuers raise capital and investors discover high-quality
                opportunities through a secure, transparent, and premium experience.
              </p>

              <div className="d-flex flex-wrap gap-3 mb-5">
                <Link to="/register" className="btn lp-btn-primary">Create Free Account</Link>
                <a href="#features" className="btn lp-btn-secondary">Explore Opportunities</a>
              </div>

              <div className="row g-3">
                {stats.map((stat) => (
                  <div key={stat.label} className="col-sm-4">
                    <div className="lp-stat-card">
                      <div className="lp-stat-value">{stat.value}</div>
                      <div className="lp-stat-label">{stat.label}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="col-lg-5">
              <div className="lp-visual-wrap">
                <div className="lp-visual-panel">
                  <div className="lp-visual-glow" />

                  <div className="lp-floating-card lp-floating-card--perf">
                    <div className="lp-floating-icon-wrap lp-floating-icon-wrap--blue">
                      <div className="lp-floating-icon">📈</div>
                    </div>
                    <div>
                      <div className="lp-floating-eyebrow">Performance</div>
                      <div className="lp-floating-title">Investor Growth</div>
                      <div className="lp-floating-text">Track performance with clarity</div>
                    </div>
                  </div>

                  <div className="lp-floating-card lp-floating-card--issuer">
                    <div className="lp-floating-icon-wrap lp-floating-icon-wrap--purple">
                      <div className="lp-floating-icon">🏢</div>
                    </div>
                    <div>
                      <div className="lp-floating-eyebrow">Launch</div>
                      <div className="lp-floating-title">Issuer Ready</div>
                      <div className="lp-floating-text">Launch and manage campaigns easily</div>
                    </div>
                  </div>

                  <div className="lp-floating-card lp-floating-card--sec">
                    <div className="lp-floating-icon-wrap lp-floating-icon-wrap--teal">
                      <div className="lp-floating-icon">🔒</div>
                    </div>
                    <div>
                      <div className="lp-floating-eyebrow">Security</div>
                      <div className="lp-floating-title">Trusted Platform</div>
                      <div className="lp-floating-text">Secure, verified, and streamlined</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Role strip */}
          <div className="row g-4 mt-4">
            <div className="col-md-4">
              <div className="lp-role-card">
                <div className="lp-role-dot lp-role-dot--admin" />
                <h3 className="lp-role-title">For Admins</h3>
                <p className="lp-role-desc">
                  Manage users, campaigns, issuer activity, and platform oversight with confidence.
                </p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="lp-role-card">
                <div className="lp-role-dot lp-role-dot--issuer" />
                <h3 className="lp-role-title">For Issuers</h3>
                <p className="lp-role-desc">
                  Launch campaigns, present your business, and raise capital through a modern workflow.
                </p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="lp-role-card">
                <div className="lp-role-dot lp-role-dot--investor" />
                <h3 className="lp-role-title">For Investors</h3>
                <p className="lp-role-desc">
                  Discover opportunities, invest seamlessly, and track your portfolio in one place.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="lp-section-light">
        <div className="container py-5">
          <div className="text-center mb-5">
            <div className="lp-section-eyebrow">Why EquiFlow</div>
            <h2 className="lp-light-title">Built for modern private investing</h2>
            <p className="lp-light-subtitle">
              Everything needed to discover, evaluate, manage, and grow investment opportunities.
            </p>
          </div>

          <div className="row g-4">
            {features.map((feature) => (
              <div key={feature.title} className="col-md-6 col-xl-3">
                <div className="lp-feature-card">
                  <div className="lp-feature-icon">{feature.icon}</div>
                  <h3 className="lp-feature-title">{feature.title}</h3>
                  <p className="lp-feature-desc">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="lp-section-dark">
        <div className="container py-5">
          <div className="text-center mb-5">
            <div className="lp-section-eyebrow-dark">How it works</div>
            <h2 className="lp-dark-title">A simpler way to raise and invest</h2>
            <p className="lp-dark-subtitle">
              From onboarding to campaign participation, the experience is designed to be intuitive.
            </p>
          </div>

          <div className="row g-4 justify-content-center">
            {steps.map((item) => (
              <div key={item.step} className="col-md-6 col-lg-4">
                <div className="lp-step-card">
                  <div className="lp-step-number">{item.step}</div>
                  <h3 className="lp-step-title">{item.title}</h3>
                  <p className="lp-step-desc">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="lp-cta-section">
        <div className="container py-5">
          <div className="lp-cta-card text-center">
            <div className="lp-section-eyebrow">Get started</div>
            <h2 className="lp-cta-title">Build, invest, and grow with confidence</h2>
            <p className="lp-cta-subtitle">
              Join EquiFlow and access a more premium fundraising and investment experience.
            </p>
            <Link to="/register" className="btn lp-btn-primary">Create Free Account</Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="lp-footer">
        <div className="container py-4 d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">
          <p className="lp-footer-text m-0">© 2026 EquiFlow. All rights reserved.</p>
          <div className="d-flex gap-4 flex-wrap justify-content-center">
            <a href="#features" className="lp-footer-link">Features</a>
            <a href="#how-it-works" className="lp-footer-link">How It Works</a>
            <Link to="/register" className="lp-footer-link">Get Started</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}