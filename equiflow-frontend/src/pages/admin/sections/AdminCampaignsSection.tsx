import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../../app/store";
import {
  fetchAdminCampaigns,
  approveCampaign,
  type AdminCampaign,
} from "../../../features/admin/adminSlice";

const STATUS_COLORS: Record<string, string> = {
  DRAFT:        "#64748B",
  SUBMITTED:    "#2563EB",
  APPROVED:     "#7C3AED",
  UPCOMING:     "#D97706",
  LIVE:         "#059669",
  CLOSED:       "#DC2626",
  SUCCESSFUL:   "#047857",
  UNSUCCESSFUL: "#B91C1C",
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

const FILTERS = ["ALL", "SUBMITTED", "APPROVED", "LIVE", "DRAFT", "CLOSED"];

function formatCurrency(v: number) { return `₹${v.toLocaleString()}`; }
function formatDate(v: string) {
  return new Date(v).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}
function formatDateTime(v: string) {
  return new Date(v).toLocaleString(undefined, { year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}
function daysLeft(endAt: string) {
  return Math.max(0, Math.ceil((new Date(endAt).getTime() - Date.now()) / 86400000));
}
function getTimeline(status: string, left: number): string {
  if (["DRAFT", "SUBMITTED", "APPROVED"].includes(status)) return "Not started";
  if (left === 0) return "Ended";
  return `${left}d left`;
}

export default function AdminCampaignsSection() {
  const dispatch = useDispatch<AppDispatch>();
  const { campaigns, loading, error } = useSelector((s: RootState) => s.admin);

  const [filter, setFilter]     = useState("ALL");
  const [selected, setSelected] = useState<AdminCampaign | null>(null);

  useEffect(() => {
    dispatch(fetchAdminCampaigns(filter === "ALL" ? null : filter));
  }, [dispatch, filter]);

  const handleStatusChange = async (campaign: AdminCampaign, status: string) => {
    await dispatch(approveCampaign({ id: campaign.campaignId, status }));
    await dispatch(fetchAdminCampaigns(filter === "ALL" ? null : filter));
    if (selected?.campaignId === campaign.campaignId)
      setSelected({ ...campaign, status });
  };

  const summary = useMemo(() => ({
    total:     campaigns.length,
    submitted: campaigns.filter((c) => c.status === "SUBMITTED").length,
    approved:  campaigns.filter((c) => c.status === "APPROVED").length,
    live:      campaigns.filter((c) => c.status === "LIVE").length,
  }), [campaigns]);

  // ── Detail view ──
  if (selected) {
    const c = selected;
    const left = daysLeft(c.endAt);
    const statusColor = STATUS_COLORS[c.status] ?? "#64748B";

    return (
      <div>
        <div className="ac-detail-header">
          <div>
            <h2 className="ac-detail-title">{c.title}</h2>
            <div className="ac-detail-meta">
              <span
                className="ac-status-badge"
                style={{ background: statusColor + "18", color: statusColor, border: `1px solid ${statusColor}33` }}
              >
                {STATUS_LABELS[c.status] ?? c.status}
              </span>
              <span className="ac-detail-issuer">{c.issuerEmail}</span>
            </div>
          </div>
          <button className="adm-btn-ghost" onClick={() => setSelected(null)}>
            ← Back to Campaigns
          </button>
        </div>

        <div className="ac-kpi-grid">
          {[
            { label: "Goal Amount", value: formatCurrency(c.goalAmount),    tone: undefined        },
            { label: "Min Success", value: formatCurrency(c.minSuccessAmount), tone: "#D97706"      },
            { label: "Share Price", value: formatCurrency(c.sharePrice),    tone: "#2563EB"         },
            { label: "Days Left",   value: left === 0 ? "Ended" : `${left} days`,
              tone: left <= 7 ? "#DC2626" : "#059669" },
          ].map(({ label, value, tone }) => (
            <div key={label} className="ac-kpi-card">
              <p className="ac-kpi-label">{label}</p>
              <p className="ac-kpi-value" style={{ color: tone ?? "#0F172A" }}>{value}</p>
            </div>
          ))}
        </div>

        <div className="ac-detail-body">
          <div className="ac-detail-left">
            <h3 className="ac-detail-section-title">Campaign Details</h3>
            {[
              ["Issuer Email",    c.issuerEmail],
              ["Sector",         c.sector],
              ["Status",         STATUS_LABELS[c.status] ?? c.status],
              ["Goal Amount",    formatCurrency(c.goalAmount)],
              ["Min Success",    formatCurrency(c.minSuccessAmount)],
              ["Share Price",    formatCurrency(c.sharePrice)],
              ["Total Shares",   c.totalSharesOffered.toLocaleString()],
              ["Min Investment", formatCurrency(c.minInvestment)],
              ["Max Investment", c.maxInvestment ? formatCurrency(c.maxInvestment) : "No limit"],
              ["Start",          formatDateTime(c.startAt)],
              ["End",            formatDateTime(c.endAt)],
              ["Created",        formatDateTime(c.createdAt)],
            ].map(([label, value]) => (
              <div key={label} className="ac-detail-row">
                <span className="ac-detail-row-label">{label}</span>
                <span className="ac-detail-row-value">{value}</span>
              </div>
            ))}
          </div>

          <div className="ac-detail-right">
            <div className="ac-detail-card">
              <h3 className="ac-desc-title">Description</h3>
              <p className="ac-desc-text">{c.description || "No description provided."}</p>
              {c.thumbnailUrl && (
                <img src={c.thumbnailUrl} alt="Campaign thumbnail" className="ac-thumb" />
              )}
            </div>

            <div className="ac-detail-card">
              <h3 className="ac-actions-title">Actions</h3>
              <div className="ac-actions-row">
                {c.status === "SUBMITTED" && (
                  <>
                    <button className="adm-btn-primary" onClick={() => handleStatusChange(c, "APPROVED")} disabled={loading}>
                      ✅ Approve Campaign
                    </button>
                    <button className="adm-btn-ghost" onClick={() => handleStatusChange(c, "DRAFT")} disabled={loading}>
                      ↩ Send Back to Draft
                    </button>
                  </>
                )}
                {c.status === "APPROVED" && (
                  <button className="adm-btn-live" onClick={() => handleStatusChange(c, "LIVE")} disabled={loading}>
                    🚀 Go Live
                  </button>
                )}
                {c.status === "LIVE" && (
                  <button className="adm-btn-danger" onClick={() => handleStatusChange(c, "CLOSED")} disabled={loading}>
                    🔒 Close Campaign
                  </button>
                )}
                {!["SUBMITTED", "APPROVED", "LIVE"].includes(c.status) && (
                  <div className="ac-no-actions">
                    No admin actions available for this status.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── List view ──
  return (
    <div>
      <div className="adm-page-header">
        <div>
          <h2 className="adm-page-title">Campaign Management</h2>
          <p className="adm-page-sub">Review, approve, launch, and monitor issuer campaigns.</p>
        </div>
        <div className="adm-visible-chip">
          <p className="adm-visible-label">Visible</p>
          <p className="adm-visible-value">{campaigns.length}</p>
        </div>
      </div>

      <div className="adm-summary-grid">
        {[
          { label: "Total",     value: summary.total.toString(),     tone: undefined  },
          { label: "Submitted", value: summary.submitted.toString(), tone: "#2563EB"  },
          { label: "Approved",  value: summary.approved.toString(),  tone: "#7C3AED"  },
          { label: "Live",      value: summary.live.toString(),      tone: "#059669"  },
        ].map(({ label, value, tone }) => (
          <div key={label} className="adm-summary-card">
            <p className="adm-summary-label">{label}</p>
            <p className="adm-summary-value" style={{ color: tone ?? "#0F172A" }}>{value}</p>
          </div>
        ))}
      </div>

      <div className="adm-filters">
        {FILTERS.map((f) => (
          <button
            key={f}
            className={`adm-filter-btn ${filter === f ? "active" : ""}`}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      {error   && <div className="adm-error">⚠️ {error}</div>}
      {loading && <div className="adm-loading">Loading campaigns…</div>}

      {!loading && campaigns.length === 0 && (
        <div className="adm-empty">
          <div className="adm-empty-icon">📋</div>
          <h3 className="adm-empty-title">No campaigns found</h3>
          <p className="adm-empty-sub">Try switching filters or check again later.</p>
        </div>
      )}

      {!loading && campaigns.length > 0 && (
        <div className="ac-grid">
          {campaigns.map((c) => {
            const statusColor = STATUS_COLORS[c.status] ?? "#64748B";
            const left = daysLeft(c.endAt);
            const timeline = getTimeline(c.status, left);
            const timelineColor =
              timeline === "Ended" ? "#DC2626"
              : timeline === "Not started" ? "#64748B"
              : left <= 7 ? "#DC2626"
              : "#0F172A";

            return (
              <div key={c.campaignId} className="ac-card">
                <div
                  className="ac-card-stripe"
                  style={{ background: `linear-gradient(90deg, ${statusColor}, ${statusColor}88)` }}
                />
                {c.thumbnailUrl ? (
                  <img src={c.thumbnailUrl} alt={c.title} className="ac-card-thumb" />
                ) : (
                  <div
                    className="ac-card-thumb-placeholder"
                    style={{ background: `linear-gradient(135deg, #DBEAFE 0%, #F8FAFC 100%)`, color: "#2563EB" }}
                  >
                    📈
                  </div>
                )}

                <div className="ac-card-body">
                  <div className="ac-card-head">
                    <div style={{ minWidth: 0 }}>
                      <h3 className="ac-card-title">{c.title}</h3>
                      <p className="ac-card-sector">{c.sector}</p>
                    </div>
                    <span
                      className="ac-status-badge"
                      style={{ background: statusColor + "18", color: statusColor, border: `1px solid ${statusColor}33` }}
                    >
                      {STATUS_LABELS[c.status] ?? c.status}
                    </span>
                  </div>

                  <div className="ac-card-meta">
                    <div className="ac-card-meta-row">Issuer: {c.issuerEmail}</div>
                    <div>End: {formatDate(c.endAt)}</div>
                  </div>

                  <div className="ac-card-stats">
                    {[
                      { label: "Goal",     value: formatCurrency(c.goalAmount), color: "#0F172A" },
                      { label: "Timeline", value: timeline,                     color: timelineColor },
                    ].map(({ label, value, color }) => (
                      <div key={label} className="ac-card-stat">
                        <p className="ac-card-stat-label">{label}</p>
                        <p className="ac-card-stat-value" style={{ color }}>{value}</p>
                      </div>
                    ))}
                  </div>

                  <div className="ac-card-actions">
                    <button className="adm-btn-ghost" onClick={() => setSelected(c)}>
                      View Details
                    </button>
                    {c.status === "SUBMITTED" && (
                      <button className="adm-btn-primary" onClick={() => handleStatusChange(c, "APPROVED")} disabled={loading}>
                        ✅ Approve
                      </button>
                    )}
                    {c.status === "APPROVED" && (
                      <button className="adm-btn-live" onClick={() => handleStatusChange(c, "LIVE")} disabled={loading}>
                        🚀 Go Live
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}