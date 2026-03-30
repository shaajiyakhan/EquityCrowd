import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../../app/store";
import {
  fetchMyCampaigns,
  createCampaign,
  updateCampaign,
  updateCampaignStatus,
  setSelectedCampaign,
  type Campaign,
} from "../../../features/campaign/campaignSlice";
import { fetchKycProfile } from "../../../features/kyc/kycSlice";
import CampaignForm from "../components/CampaignForm";

type View = "list" | "create" | "edit" | "detail";

const EDITABLE_STATUSES = ["DRAFT"];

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

export default function CampaignsSection() {
  const dispatch = useDispatch<AppDispatch>();
  const { campaigns, selectedCampaign, loading, error } = useSelector(
    (s: RootState) => s.campaign
  );
  const { profile: kycProfile } = useSelector((s: RootState) => s.kyc);
  const kycApproved = kycProfile?.kycStatus === "APPROVED";
  const [view, setView] = useState<View>("list");

  useEffect(() => {
    dispatch(fetchMyCampaigns());
    dispatch(fetchKycProfile());
  }, [dispatch]);

  const goList = () => setView("list");

  const handleCreate = async (data: Partial<Campaign>) => {
    const res = await dispatch(createCampaign(data));
    if (createCampaign.fulfilled.match(res)) goList();
  };

  const handleUpdate = async (data: Partial<Campaign>) => {
    if (!selectedCampaign) return;
    const res = await dispatch(updateCampaign({ id: selectedCampaign.campaignId, data }));
    if (updateCampaign.fulfilled.match(res)) {
      if (selectedCampaign.status !== "DRAFT")
        await dispatch(updateCampaignStatus({ id: selectedCampaign.campaignId, status: "SUBMITTED" }));
      goList();
    }
  };

  const handleStatusChange = (campaign: Campaign, status: string) =>
    dispatch(updateCampaignStatus({ id: campaign.campaignId, status }));

  // ── CREATE ──
  if (view === "create") {
    return (
      <div>
        <div className="cs-section-header">
          <div>
            <h2 className="cs-section-title">Create Campaign</h2>
            <p className="cs-section-subtitle">Fill in the details below to launch your campaign.</p>
          </div>
          <button className="cs-back-btn" onClick={goList}>← Back</button>
        </div>
        <CampaignForm onSubmit={handleCreate} loading={loading} error={error} />
      </div>
    );
  }

  // ── EDIT ──
  if (view === "edit" && selectedCampaign) {
    const isResubmit = selectedCampaign.status !== "DRAFT";
    return (
      <div>
        <div className="cs-section-header">
          <div>
            <h2 className="cs-section-title">Edit Campaign</h2>
            <p className="cs-section-subtitle">
              {isResubmit
                ? "Saving changes will re-submit this campaign for admin approval."
                : `Editing: ${selectedCampaign.title}`}
            </p>
          </div>
          <button className="cs-back-btn" onClick={goList}>← Back</button>
        </div>
        {isResubmit && (
          <div className="cs-warning-banner">
            <span>⚠️</span>
            <div>
              <p className="cs-warning-title">Re-submission Required</p>
              <p className="cs-warning-text">
                This campaign is currently{" "}
                <strong>{STATUS_LABELS[selectedCampaign.status]}</strong>.
                Saving will reset it to <strong>Submitted</strong> for admin review.
              </p>
            </div>
          </div>
        )}
        <CampaignForm
          onSubmit={handleUpdate}
          loading={loading}
          error={error}
          initialData={selectedCampaign}
        />
      </div>
    );
  }

  // ── DETAIL ──
  if (view === "detail" && selectedCampaign) {
    const c = selectedCampaign;
    const canEdit = EDITABLE_STATUSES.includes(c.status);
    const color = STATUS_COLORS[c.status] ?? "#64748B";
    return (
      <div>
        <div className="cs-section-header">
          <div>
            <h2 className="cs-section-title">{c.title}</h2>
            <p className="cs-section-subtitle">{c.sector}</p>
          </div>
          <button className="cs-back-btn" onClick={goList}>← Back</button>
        </div>

        <div className="cs-detail-grid">
          <div className="cs-card cs-detail-card">
            <p className="cs-detail-section-label">Financials</p>
            {[
              ["Goal Amount",    `₹${c.goalAmount.toLocaleString()}`],
              ["Min Success",    `₹${c.minSuccessAmount.toLocaleString()}`],
              ["Share Price",    `₹${c.sharePrice}`],
              ["Total Shares",   c.totalSharesOffered.toLocaleString()],
              ["Min Investment", `₹${c.minInvestment}`],
              ["Max Investment", c.maxInvestment ? `₹${c.maxInvestment}` : "No limit"],
            ].map(([label, value]) => (
              <div key={label} className="cs-stat-row">
                <span className="cs-stat-row-label">{label}</span>
                <span className="cs-stat-row-value">{value}</span>
              </div>
            ))}
          </div>

          <div className="cs-card cs-detail-card">
            <div className="cs-detail-overview-head">
              <p className="cs-detail-section-label" style={{ margin: 0 }}>Overview</p>
              <span
                className="cs-status-badge"
                style={{
                  border: `1.5px solid ${color}`,
                  background: color + "18",
                  color,
                }}
              >
                {STATUS_LABELS[c.status] ?? c.status}
              </span>
            </div>
            {[
              ["Sector",     c.sector],
              ["Start Date", new Date(c.startAt).toLocaleString()],
              ["End Date",   new Date(c.endAt).toLocaleString()],
            ].map(([label, value]) => (
              <div key={label} className="cs-stat-row">
                <span className="cs-stat-row-label">{label}</span>
                <span className="cs-stat-row-value">{value}</span>
              </div>
            ))}
            {c.description && (
              <p className="cs-detail-desc">{c.description}</p>
            )}
          </div>
        </div>

        {canEdit && (
          <div className="cs-card" style={{ padding: "16px 20px" }}>
            <div className="cs-detail-edit-bar">
              <p className="cs-detail-edit-hint">
                {c.status === "DRAFT"
                  ? "This campaign is in draft. Edit or submit it for review."
                  : "Editing this campaign will re-submit it for admin approval."}
              </p>
              <button
                className="cs-btn-ghost"
                onClick={() => { dispatch(setSelectedCampaign(c)); setView("edit"); }}
              >
                ✏️ Edit Campaign
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ── LIST ──
  const hasCampaign = campaigns.length > 0;

  return (
    <div>
      {error && <div className="cs-error-banner">⚠️ {error}</div>}
      {loading && <div className="cs-loading">Loading…</div>}

      {!loading && !kycApproved && !hasCampaign && (
        <div className="cs-card">
          <div className="cs-kyc-block">
            <div className="cs-kyc-icon">🪪</div>
            <h3 className="cs-kyc-title">KYC Verification Required</h3>
            <p className="cs-kyc-text">
              You need to complete KYC verification before you can create a campaign.
            </p>
            <p className="cs-kyc-sub">
              Go to <strong>Profile &amp; KYC</strong> in the sidebar to submit your application.
            </p>
            <div className="cs-kyc-pill">
              {kycProfile
                ? `KYC Status: ${kycProfile.kycStatus.replace("_", " ")}`
                : "KYC Status: Not Applied"}
            </div>
          </div>
        </div>
      )}

      {!loading && !kycApproved && hasCampaign && (
        <div className="cs-warning-banner">
          <span>⚠️</span>
          <p className="cs-warning-text" style={{ margin: 0 }}>
            Your KYC is not yet approved. You cannot create new campaigns until verification is complete.
            Go to <strong>Profile &amp; KYC</strong> to apply.
          </p>
        </div>
      )}

      {!loading && kycApproved && !hasCampaign && (
        <div className="cs-card">
          <div className="cs-empty-card">
            <div className="cs-empty-icon" style={{ width: 52, height: 52, background: "#EDE9FE", fontSize: "22px" }}>
              📁
            </div>
            <h3 className="cs-empty-title">No campaign created</h3>
            <p className="cs-empty-text">
              You can create one campaign to start raising funds from investors.
            </p>
            <button className="cs-btn-primary" onClick={() => setView("create")}>
              + Create Campaign
            </button>
          </div>
        </div>
      )}

      {!loading && hasCampaign && campaigns.map((c) => {
        const color   = STATUS_COLORS[c.status] ?? "#64748B";
        const canEdit = EDITABLE_STATUSES.includes(c.status);
        return (
          <div key={c.campaignId} className="cs-card cs-campaign-card">
            <div
              className="cs-campaign-stripe"
              style={{ background: `linear-gradient(90deg, ${color}, ${color}55)` }}
            />
            <div className="cs-campaign-body">
              <div className="cs-campaign-head">
                <div>
                  <h3 className="cs-campaign-title">{c.title}</h3>
                  <p className="cs-campaign-sector">{c.sector}</p>
                </div>
                <span
                  className="cs-status-badge"
                  style={{ border: `1.5px solid ${color}`, background: color + "18", color }}
                >
                  {STATUS_LABELS[c.status] ?? c.status}
                </span>
              </div>

              <div className="cs-campaign-stats">
                {[
                  ["Goal Amount",  `₹${c.goalAmount.toLocaleString()}`],
                  ["Share Price",  `₹${c.sharePrice}`],
                  ["Total Shares", c.totalSharesOffered.toLocaleString()],
                  ["Closes",       new Date(c.endAt).toLocaleDateString()],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="cs-campaign-stat-label">{label}</p>
                    <p className="cs-campaign-stat-value">{value}</p>
                  </div>
                ))}
              </div>

              {c.description && (
                <p className="cs-campaign-desc">{c.description}</p>
              )}

              <div className="cs-campaign-actions">
                <button
                  className="cs-btn-ghost"
                  onClick={() => { dispatch(setSelectedCampaign(c)); setView("detail"); }}
                >
                  View Details
                </button>
                {canEdit && (
                  <button
                    className="cs-btn-ghost"
                    onClick={() => { dispatch(setSelectedCampaign(c)); setView("edit"); }}
                  >
                    ✏️ Edit
                  </button>
                )}
                {c.status === "DRAFT" && (
                  <button
                    className="cs-btn-primary"
                    onClick={() => handleStatusChange(c, "SUBMITTED")}
                    disabled={loading}
                  >
                    Submit for Review
                  </button>
                )}
                {canEdit && c.status !== "DRAFT" && c.status !== "SUBMITTED" && (
                  <span className="cs-campaign-resubmit-note">
                    Editing will re-submit for approval
                  </span>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}