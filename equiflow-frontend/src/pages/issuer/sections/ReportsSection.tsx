import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../../app/store";
import {
  fetchMyCampaigns,
  updateCampaignStatus,
  setSelectedCampaign,
  type Campaign,
} from "../../../features/campaign/campaignSlice";
import axiosInstance from "../../../utils/axiosInstance";

type View = "list" | "detail";

type CampaignWithStats = Campaign & {
  raisedAmount?: number;
  sharesSold?: number;
};

type InvestorApiItem = {
  amountEffective?: number;
  sharesAllocated?: number;
};

const STATUS_COLORS: Record<string, string> = {
  DRAFT:        "#64748B",
  SUBMITTED:    "#2563EB",
  APPROVED:     "#7C3AED",
  UPCOMING:     "#D97706",
  LIVE:         "#059669",
  CLOSED:       "#DC2626",
  SUCCESSFUL:   "#059669",
  UNSUCCESSFUL: "#DC2626",
};

const STATUS_LABELS: Record<string, string> = {
  DRAFT:        "Draft",
  SUBMITTED:    "Submitted",
  APPROVED:     "Approved",
  UPCOMING:     "Upcoming",
  LIVE:         "Live",
  CLOSED:       "Closed",
  SUCCESSFUL:   "Successful",
  UNSUCCESSFUL: "Unsuccessful",
};

function daysLeft(endAt: string)      { return Math.max(0, Math.ceil((new Date(endAt).getTime() - Date.now()) / 86400000)); }
function daysElapsed(startAt: string) { return Math.max(0, Math.floor((Date.now() - new Date(startAt).getTime()) / 86400000)); }
function fundingPct(raised: number, goal: number)    { return !goal ? 0 : Math.min(100, Math.round((raised / goal) * 100)); }
function successRatePct(raised: number, min: number) { return !min  ? 0 : Math.min(100, Math.round((raised / min)  * 100)); }

function ProgressBar({ pct, color }: { pct: number; color: string }) {
  return (
    <div className="rp-progress-track">
      <div
        className="rp-progress-fill"
        style={{
          width: `${Math.max(0, Math.min(100, pct))}%`,
          background: color,
        }}
      />
    </div>
  );
}

function DonutChart({ pct, color, label }: { pct: number; color: string; label: string }) {
  const r = 36, circ = 2 * Math.PI * r;
  const safe   = Math.max(0, Math.min(100, pct));
  const filled = (safe / 100) * circ;
  const isZero = safe <= 0, isFull = safe >= 100;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
      <svg width="96" height="96" viewBox="0 0 96 96">
        <circle cx="48" cy="48" r={r} fill="none" stroke="#F1F5F9" strokeWidth="10" />
        {!isZero && (
          <circle
            cx="48" cy="48" r={r} fill="none"
            stroke={color} strokeWidth="10"
            strokeDasharray={isFull ? `${circ} 0` : `${filled} ${circ - filled}`}
            strokeLinecap={isFull ? "butt" : "round"}
            transform="rotate(-90 48 48)"
            style={{ transition: "stroke-dasharray 0.6s ease" }}
          />
        )}
        <text x="48" y="53" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0F172A">
          {safe}%
        </text>
      </svg>
      <span style={{ fontSize: "11px", color: "#64748B", fontWeight: 600 }}>{label}</span>
    </div>
  );
}

function CampaignReports({ c }: { c: CampaignWithStats }) {
  const raised     = c.raisedAmount ?? 0;
  const sharesSold = c.sharesSold   ?? 0;
  const fundPct    = fundingPct(raised, c.goalAmount);
  const successPct = successRatePct(raised, c.minSuccessAmount);
  const left       = daysLeft(c.endAt);
  const elapsed    = daysElapsed(c.startAt);
  const totalDays  = elapsed + left || 1;
  const timePct    = Math.max(0, Math.min(100, Math.round((elapsed / totalDays) * 100)));
  const sharesLeft = Math.max(0, c.totalSharesOffered - sharesSold);
  const sharesPct  = Math.max(0, Math.min(100, Math.round((sharesSold / (c.totalSharesOffered || 1)) * 100)));
  const color      = STATUS_COLORS[c.status] ?? "#059669";

  return (
    <div className="rp-reports-root">
      <p className="rp-reports-label">Campaign Reports</p>

      <div className="rp-kpi-grid">
        {[
          { icon: "💰", label: "Total Raised",  value: `₹${raised.toLocaleString()}`,           sub: `of ₹${c.goalAmount.toLocaleString()} goal`,          color: "#059669"                                                                      },
          { icon: "📅", label: "Days Left",     value: left === 0 ? "Ended" : `${left} days`,   sub: `${elapsed} days elapsed`,                            color: left <= 7 ? "#DC2626" : "#0F172A"                                              },
          { icon: "✅", label: "Success Rate",  value: `${successPct}%`,                        sub: `Min target: ₹${c.minSuccessAmount.toLocaleString()}`, color: successPct >= 100 ? "#059669" : successPct >= 60 ? "#D97706" : "#DC2626"      },
          { icon: "🎟️", label: "Shares Sold",  value: sharesSold.toLocaleString(),              sub: `${sharesLeft.toLocaleString()} remaining`,           color: undefined                                                                      },
        ].map(({ icon, label, value, sub, color: c2 }) => (
          <div key={label} className="rp-card rp-stat-card">
            <div className="rp-stat-icon">{icon}</div>
            <p className="rp-stat-label">{label}</p>
            <p className="rp-stat-value" style={{ color: c2 ?? "#0F172A" }}>{value}</p>
            {sub && <p className="rp-stat-sub">{sub}</p>}
          </div>
        ))}
      </div>

      <div className="rp-donut-grid">
        {[
          { title: "Funding Progress",  pct: fundPct,   color,            label: "Funded",  lo: `₹${raised.toLocaleString()}`,          hi: `₹${c.goalAmount.toLocaleString()}`          },
          { title: "Time Progress",     pct: timePct,   color: "#D97706", label: "Elapsed", lo: `${elapsed}d elapsed`,                  hi: `${left}d left`                              },
          { title: "Shares Allocation", pct: sharesPct, color: "#7C3AED", label: "Sold",    lo: `${sharesSold.toLocaleString()} sold`,  hi: `${c.totalSharesOffered.toLocaleString()} total` },
        ].map(({ title, pct, color: c2, label, lo, hi }) => (
          <div key={title} className="rp-card rp-donut-card">
            <p className="rp-donut-title">{title}</p>
            <div className="rp-donut-center">
              <DonutChart pct={pct} color={c2} label={label} />
            </div>
            <ProgressBar pct={pct} color={c2} />
            <div className="rp-donut-meta">
              <span>{lo}</span>
              <span>{hi}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="rp-card rp-threshold-card">
        <div className="rp-threshold-head">
          <p className="rp-threshold-title">Minimum Success Threshold</p>
          <span style={{
            fontSize: "12px",
            fontWeight: 700,
            color: successPct >= 100 ? "#059669" : "#D97706",
          }}>
            {successPct >= 100 ? "✅ Target Met" : `${successPct}% of minimum target`}
          </span>
        </div>
        <ProgressBar
          pct={successPct}
          color={successPct >= 100 ? "#059669" : successPct >= 60 ? "#D97706" : "#DC2626"}
        />
        <div className="rp-threshold-meta">
          <span>Raised: ₹{raised.toLocaleString()}</span>
          <span>Min Target: ₹{c.minSuccessAmount.toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
}

export default function ReportsSection() {
  const dispatch = useDispatch<AppDispatch>();
  const { campaigns, selectedCampaign, loading, error } = useSelector(
    (s: RootState) => s.campaign
  );

  const [view, setView] = useState<View>("list");
  const [campaignStats, setCampaignStats] = useState<
    Record<string, { raisedAmount: number; sharesSold: number }>
  >({});

  useEffect(() => { dispatch(fetchMyCampaigns()); }, [dispatch]);

  useEffect(() => {
    if (!loading && campaigns.length > 0 && !selectedCampaign)
      dispatch(setSelectedCampaign(campaigns[0]));
  }, [loading, campaigns, selectedCampaign, dispatch]);

  useEffect(() => {
    const fetchStats = async () => {
      if (!campaigns.length) { setCampaignStats({}); return; }
      const entries = await Promise.all(
        campaigns.map(async (campaign) => {
          try {
            const res = await axiosInstance.get<InvestorApiItem[]>(
              `/Campaign/${campaign.campaignId}/investors`
            );
            const investors = Array.isArray(res.data) ? res.data : [];
            return [campaign.campaignId, {
              raisedAmount: investors.reduce((s, i) => s + Number(i.amountEffective ?? 0), 0),
              sharesSold:   investors.reduce((s, i) => s + Number(i.sharesAllocated  ?? 0), 0),
            }] as const;
          } catch {
            return [campaign.campaignId, { raisedAmount: 0, sharesSold: 0 }] as const;
          }
        })
      );
      setCampaignStats(Object.fromEntries(entries));
    };
    void fetchStats();
  }, [campaigns]);

  const withStats = (c: Campaign): CampaignWithStats => ({
    ...c,
    raisedAmount: campaignStats[c.campaignId]?.raisedAmount ?? 0,
    sharesSold:   campaignStats[c.campaignId]?.sharesSold   ?? 0,
  });

  const effectiveView: View = view === "list" && selectedCampaign ? "detail" : view;
  const goList = () => { setView("list"); dispatch(setSelectedCampaign(null)); };

  const handleStatusChange = (campaign: Campaign, status: string) =>
    dispatch(updateCampaignStatus({ id: campaign.campaignId, status }));

  // ── DETAIL ──
  if (effectiveView === "detail" && selectedCampaign) {
    const c = withStats(selectedCampaign);
    return (
      <div>
        <div className="rp-view-header">
          <div>
            <h2 className="rp-detail-title">{c.title}</h2>
            <p className="rp-detail-sector">{c.sector}</p>
          </div>
          <button className="rp-btn-ghost" onClick={goList}>← Back</button>
        </div>

        <CampaignReports c={c} />
      </div>
    );
  }

  // ── LIST ──
  const hasCampaign = campaigns.length > 0;

  return (
    <div>
      {error && <div className="rp-error">⚠️ {error}</div>}

      {!loading && !hasCampaign && (
        <div className="rp-card">
          <div className="rp-empty">
            <div className="rp-empty-icon">📊</div>
            <h3 className="rp-empty-title">No reports available</h3>
            <p className="rp-empty-text">There is no campaign yet for reports to be displayed.</p>
          </div>
        </div>
      )}

      {!loading && hasCampaign && campaigns.map((campaign) => {
        const c     = withStats(campaign);
        const color = STATUS_COLORS[c.status] ?? "#64748B";
        const raised  = c.raisedAmount ?? 0;
        const pct     = fundingPct(raised, c.goalAmount);
        const left    = daysLeft(c.endAt);

        return (
          <div key={c.campaignId} className="rp-card rp-list-card">
            <div
              className="rp-list-stripe"
              style={{ background: `linear-gradient(90deg, ${color}, ${color}55)` }}
            />
            <div className="rp-list-body">
              <div className="rp-list-head">
                <div>
                  <h3 className="rp-list-title">{c.title}</h3>
                  <p className="rp-list-sector">{c.sector}</p>
                </div>
                <span style={{
                  padding: "4px 12px", borderRadius: "999px",
                  fontSize: "12px", fontWeight: 700,
                  border: `1.5px solid ${color}`,
                  background: color + "18", color,
                  whiteSpace: "nowrap",
                }}>
                  {STATUS_LABELS[c.status] ?? c.status}
                </span>
              </div>

              <div className="rp-list-stats">
                {[
                  ["Goal",        `₹${c.goalAmount.toLocaleString()}`],
                  ["Raised",      `₹${raised.toLocaleString()}`],
                  ["Days Left",   left === 0 ? "Ended" : `${left}d`],
                  ["Share Price", `₹${c.sharePrice}`],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="rp-list-stat-label">{label}</p>
                    <p className="rp-list-stat-value">{value}</p>
                  </div>
                ))}
              </div>

              <div>
                <div className="rp-list-progress-head">
                  <span>Funding Progress</span>
                  <span style={{ fontWeight: 700, color }}>{pct}%</span>
                </div>
                <ProgressBar pct={pct} color={color} />
              </div>

              <div className="rp-list-actions">
                <button
                  className="rp-btn-ghost"
                  onClick={() => { dispatch(setSelectedCampaign(c)); setView("detail"); }}
                >
                  View Reports
                </button>
                {c.status === "DRAFT" && (
                  <button
                    className="rp-btn-primary"
                    onClick={() => handleStatusChange(c, "SUBMITTED")}
                    disabled={loading}
                  >
                    Submit for Review
                  </button>
                )}
                {c.status === "SUBMITTED" && (
                  <button
                    className="rp-btn-danger"
                    onClick={() => handleStatusChange(c, "DRAFT")}
                    disabled={loading}
                  >
                    Retract Submission
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}