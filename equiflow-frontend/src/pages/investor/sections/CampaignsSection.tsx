import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../../app/store';
import {
  fetchPublicCampaigns,
  type PublicCampaign,
} from '../../../features/investor/investorSlice';
import InvestModal from '../components/InvestModal';

const STATUS_COLORS: Record<string, string> = {
  APPROVED: '#D97706',
  UPCOMING: '#D97706',
  LIVE:     '#059669',
};

const STATUS_LABELS: Record<string, string> = {
  APPROVED: 'Upcoming',
  UPCOMING: 'Upcoming',
  LIVE:     'Live',
};

const FILTERS = ['ALL', 'LIVE', 'UPCOMING'];

function formatCurrency(v: number) { return `₹${v.toLocaleString()}`; }
function formatDate(v: string) {
  return new Date(v).toLocaleDateString(undefined, {
    year: 'numeric', month: 'short', day: 'numeric',
  });
}
function daysLeft(endAt: string) {
  return Math.max(0, Math.ceil((new Date(endAt).getTime() - Date.now()) / 86400000));
}
const isUpcoming = (status: string) => status === 'UPCOMING' || status === 'APPROVED';

export default function CampaignsSection() {
  const dispatch = useDispatch<AppDispatch>();
  const { campaigns, loading, error } = useSelector((s: RootState) => s.investor);

  const [filter, setFilter]       = useState('ALL');
  const [selected, setSelected]   = useState<PublicCampaign | null>(null);
  const [investing, setInvesting] = useState<PublicCampaign | null>(null);

  useEffect(() => { dispatch(fetchPublicCampaigns()); }, [dispatch]);

  const filtered = filter === 'ALL'
    ? campaigns
    : filter === 'UPCOMING'
      ? campaigns.filter((c) => isUpcoming(c.status))
      : campaigns.filter((c) => c.status === filter);

  const summary = useMemo(() => ({
    total:    campaigns.length,
    live:     campaigns.filter((c) => c.status === 'LIVE').length,
    upcoming: campaigns.filter((c) => isUpcoming(c.status)).length,
  }), [campaigns]);

  // ── Detail view ──
  if (selected) {
    const left = daysLeft(selected.endAt);
    const color = STATUS_COLORS[selected.status] ?? '#64748B';

    return (
      <div>
        <div className="ic-detail-header">
          <div>
            <h2 className="ic-detail-title">{selected.title}</h2>
            <div className="ic-detail-meta">
              <span
                className="ic-status-badge"
                style={{ background: color + '18', color, border: `1px solid ${color}33` }}
              >
                {STATUS_LABELS[selected.status] ?? selected.status}
              </span>
              <span className="ic-detail-sector">{selected.sector}</span>
            </div>
          </div>
          <button className="ic-btn-ghost" onClick={() => setSelected(null)}>
            ← Back to Campaigns
          </button>
        </div>

        <div className="ic-detail-kpi-grid">
          {[
            { label: 'Goal Amount',    value: formatCurrency(selected.goalAmount),    color: undefined         },
            { label: 'Share Price',    value: formatCurrency(selected.sharePrice),    color: '#0F766E'         },
            { label: 'Min Investment', value: formatCurrency(selected.minInvestment), color: '#7C3AED'         },
            { label: 'Timeline',       value: left === 0 ? 'Ended' : `${left} days left`,
              color: left <= 7 ? '#DC2626' : '#059669' },
          ].map(({ label, value, color: c }) => (
            <div key={label} className="ic-detail-kpi-card">
              <p className="ic-detail-kpi-label">{label}</p>
              <p className="ic-detail-kpi-value" style={{ color: c ?? '#0F172A' }}>{value}</p>
            </div>
          ))}
        </div>

        <div className="ic-detail-body">
          <div className="ic-detail-about">
            {selected.thumbnailUrl
              ? <img src={selected.thumbnailUrl} alt={selected.title} className="ic-detail-thumb" />
              : <div className="ic-detail-thumb-placeholder">📈</div>
            }
            <h3 className="ic-detail-about-title">About this Campaign</h3>
            <p className="ic-detail-about-text">
              {selected.description || 'No description provided.'}
            </p>
          </div>

          <div className="ic-detail-info">
            <h3 className="ic-detail-info-title">Investment Details</h3>
            {[
              ['Sector',         selected.sector],
              ['Status',         STATUS_LABELS[selected.status] ?? selected.status],
              ['Goal Amount',    formatCurrency(selected.goalAmount)],
              ['Min Success',    formatCurrency(selected.minSuccessAmount)],
              ['Share Price',    formatCurrency(selected.sharePrice)],
              ['Total Shares',   selected.totalSharesOffered.toLocaleString()],
              ['Min Investment', formatCurrency(selected.minInvestment)],
              ['Max Investment', selected.maxInvestment ? formatCurrency(selected.maxInvestment) : 'No limit'],
              ['Start Date',     formatDate(selected.startAt)],
              ['End Date',       formatDate(selected.endAt)],
            ].map(([label, value]) => (
              <div key={label} className="ic-detail-row">
                <span className="ic-detail-row-label">{label}</span>
                <span className="ic-detail-row-value">{value}</span>
              </div>
            ))}

            {selected.status === 'LIVE' && (
              <div style={{ marginTop: '20px' }}>
                <button
                  className="ic-btn-primary"
                  style={{ width: '100%' }}
                  onClick={() => setInvesting(selected)}
                >
                  💰 Invest Now
                </button>
              </div>
            )}

            {isUpcoming(selected.status) && (
              <div className="ic-upcoming-notice">
                🕐 This campaign hasn't launched yet. Check back soon!
              </div>
            )}
          </div>
        </div>

        {investing && (
          <InvestModal campaign={investing} onClose={() => setInvesting(null)} />
        )}
      </div>
    );
  }

  // ── List view ──
  return (
    <div>
      <div className="ic-page-header">
        <div>
          <h2 className="ic-page-title">Explore Campaigns</h2>
          <p className="ic-page-sub">
            Discover active opportunities and invest in campaigns you believe in.
          </p>
        </div>
        <div className="ic-visible-chip">
          <p className="ic-visible-label">Visible</p>
          <p className="ic-visible-value">{filtered.length}</p>
        </div>
      </div>

      <div className="ic-summary-grid">
        {[
          { label: 'Total',    value: summary.total.toString(),    color: undefined   },
          { label: 'Live',     value: summary.live.toString(),     color: '#059669'   },
          { label: 'Upcoming', value: summary.upcoming.toString(), color: '#D97706'   },
        ].map(({ label, value, color }) => (
          <div key={label} className="ic-summary-card">
            <p className="ic-summary-label">{label}</p>
            <p className="ic-summary-value" style={{ color: color ?? '#0F172A' }}>{value}</p>
          </div>
        ))}
      </div>

      <div className="ic-filters">
        {FILTERS.map((f) => (
          <button
            key={f}
            className={`ic-filter-btn ${filter === f ? 'active' : ''}`}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      {error   && <div className="ic-error">⚠️ {error}</div>}
      {loading && <div className="ic-loading">Loading campaigns…</div>}

      {!loading && filtered.length === 0 && (
        <div className="ic-empty">
          <div className="ic-empty-icon">🚀</div>
          <h3 className="ic-empty-title">No campaigns found</h3>
          <p className="ic-empty-sub">Try another filter or check back later.</p>
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <div className="ic-grid">
          {filtered.map((c) => {
            const statusColor = STATUS_COLORS[c.status] ?? '#64748B';
            const left = daysLeft(c.endAt);
            return (
              <div key={c.campaignId} className="ic-card">
                <div
                  className="ic-card-stripe"
                  style={{ background: `linear-gradient(90deg, ${statusColor}, ${statusColor}88)` }}
                />
                {c.thumbnailUrl
                  ? <img src={c.thumbnailUrl} alt={c.title} className="ic-card-thumb" />
                  : <div className="ic-card-thumb-placeholder">📈</div>
                }
                <div className="ic-card-body">
                  <div className="ic-card-head">
                    <div style={{ minWidth: 0 }}>
                      <h3 className="ic-card-title">{c.title}</h3>
                      <p className="ic-card-sector">{c.sector}</p>
                    </div>
                    <span
                      className="ic-status-badge"
                      style={{
                        background: statusColor + '18',
                        color: statusColor,
                        border: `1px solid ${statusColor}33`,
                      }}
                    >
                      {STATUS_LABELS[c.status] ?? c.status}
                    </span>
                  </div>

                  <div className="ic-mini-stats">
                    <div className="ic-mini-stat">
                      <p className="ic-mini-stat-label">Goal</p>
                      <p className="ic-mini-stat-value">{formatCurrency(c.goalAmount)}</p>
                    </div>
                    <div className="ic-mini-stat">
                      <p className="ic-mini-stat-label">Share Price</p>
                      <p className="ic-mini-stat-value">{formatCurrency(c.sharePrice)}</p>
                    </div>
                  </div>

                  <div className="ic-card-timeline">
                    <span>Ends: {formatDate(c.endAt)}</span>
                    <span style={{ fontWeight: 700, color: left <= 7 ? '#DC2626' : '#334155' }}>
                      {left === 0 ? 'Ended' : `${left}d left`}
                    </span>
                  </div>

                  <div className="ic-card-actions">
                    <button className="ic-btn-ghost" onClick={() => setSelected(c)}>
                      View Details
                    </button>
                    {c.status === 'LIVE' && (
                      <button className="ic-btn-primary" onClick={() => setInvesting(c)}>
                        💰 Invest
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {investing && (
        <InvestModal campaign={investing} onClose={() => setInvesting(null)} />
      )}
    </div>
  );
}