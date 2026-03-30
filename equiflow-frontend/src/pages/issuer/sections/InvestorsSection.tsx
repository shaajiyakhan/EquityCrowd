import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../../app/store";
import {
  fetchCampaignInvestors,
  type Investor,
} from "../../../features/campaign/campaignSlice";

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

function getInitials(name: string): string {
  return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
}

export default function InvestorsSection() {
  const dispatch = useDispatch<AppDispatch>();
  const { campaigns, investors, investorsLoading, investorsError } = useSelector(
    (s: RootState) => s.campaign
  );

  const campaign = campaigns[0];

  useEffect(() => {
    if (campaign?.campaignId) dispatch(fetchCampaignInvestors(campaign.campaignId));
  }, [dispatch, campaign?.campaignId]);

  const totalInvestors = investors.length;
  const totalRaised    = investors.reduce((sum, i) => sum + i.amountEffective, 0);
  const totalShares    = investors.reduce((sum, i) => sum + i.sharesAllocated, 0);
  const avgInvestment  = totalInvestors > 0 ? Math.round(totalRaised / totalInvestors) : 0;

  if (!campaign) {
    return (
      <div className="inv-empty">
        <div className="inv-empty-icon">👥</div>
        <h3 className="inv-empty-title">No campaign found</h3>
        <p className="inv-empty-text">Create a campaign first to start seeing investors.</p>
      </div>
    );
  }

  const campaignColor = STATUS_COLORS[campaign.status] ?? "#64748B";

  return (
    <div className="inv-root">
      <div
        className="inv-banner"
        style={{ borderLeft: `4px solid ${campaignColor}` }}
      >
        <div>
          <p className="inv-banner-title">{campaign.title}</p>
          <p className="inv-banner-sector">{campaign.sector}</p>
        </div>
        <span
          className="inv-status-badge"
          style={{
            border: `1.5px solid ${campaignColor}`,
            background: campaignColor + "18",
            color: campaignColor,
          }}
        >
          {campaign.status}
        </span>
      </div>

      {investorsError && <div className="inv-error">⚠️ {investorsError}</div>}
      {investorsLoading && <div className="inv-loading">Loading investors…</div>}

      {!investorsLoading && (
        <>
          <div className="inv-summary-grid">
            {[
              { icon: "👥", label: "Total Investors",  value: totalInvestors.toString(),          sub: "unique investors",                                        color: undefined       },
              { icon: "💰", label: "Total Raised",     value: `₹${totalRaised.toLocaleString()}`, sub: `of ₹${campaign.goalAmount.toLocaleString()} goal`,        color: "#059669"       },
              { icon: "🎟️", label: "Shares Allocated", value: totalShares.toLocaleString(),       sub: `of ${campaign.totalSharesOffered.toLocaleString()} total`, color: "#7C3AED"       },
              { icon: "📊", label: "Avg Investment",   value: `₹${avgInvestment.toLocaleString()}`, sub: "per investor",                                          color: "#D97706"       },
            ].map(({ icon, label, value, sub, color }) => (
              <div key={label} className="inv-summary-card">
                <div className="inv-summary-icon">{icon}</div>
                <p className="inv-summary-label">{label}</p>
                <p className="inv-summary-value" style={{ color: color ?? "#0F172A" }}>{value}</p>
                {sub && <p className="inv-summary-sub">{sub}</p>}
              </div>
            ))}
          </div>

          {investors.length === 0 ? (
            <div className="inv-empty">
              <div className="inv-empty-icon">👥</div>
              <h3 className="inv-empty-title">No investors yet</h3>
              <p className="inv-empty-text">
                Investors will appear here once your campaign goes live and receives funding.
              </p>
            </div>
          ) : (
            <div className="inv-table">
              <div className="inv-table-head">
                <span>Investor</span>
                <span>Email</span>
                <span>Shares</span>
                <span>Amount</span>
                <span>Share Price</span>
                <span>Date</span>
              </div>

              {investors.map((investor: Investor, idx: number) => (
                <div
                  key={investor.allocationId}
                  className="inv-table-row"
                  style={{ borderBottom: idx < investors.length - 1 ? "1px solid #F8FAFC" : "none" }}
                >
                  <div className="inv-investor-cell">
                    <div className="inv-avatar">{getInitials(investor.fullName)}</div>
                    <span className="inv-investor-name">{investor.fullName}</span>
                  </div>
                  <span className="inv-investor-email">{investor.email}</span>
                  <span className="inv-shares">{investor.sharesAllocated.toLocaleString()}</span>
                  <span className="inv-amount">₹{investor.amountEffective.toLocaleString()}</span>
                  <span className="inv-price">₹{investor.sharePrice.toLocaleString()}</span>
                  <span className="inv-date">{new Date(investor.allocatedAt).toLocaleDateString()}</span>
                </div>
              ))}

              <div className="inv-table-foot">
                <span>Total ({totalInvestors})</span>
                <span />
                <span>{totalShares.toLocaleString()}</span>
                <span className="inv-foot-total">₹{totalRaised.toLocaleString()}</span>
                <span /><span />
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}