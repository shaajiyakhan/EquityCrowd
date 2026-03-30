import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../../app/store";
import {
  fetchKycProfile,
  applyKyc,
  pollKycStatus,
} from "../../../features/kyc/kycSlice";
import type { KycApplyPayload } from "../../../features/kyc/kycSlice";

const STATUS_COLOR: Record<string, string> = {
  PENDING:     "#D97706",
  APPROVED:    "#059669",
  REJECTED:    "#DC2626",
  NOT_APPLIED: "#64748B",
};

const STATUS_BG: Record<string, string> = {
  PENDING:     "rgba(217,119,6,0.10)",
  APPROVED:    "rgba(5,150,105,0.10)",
  REJECTED:    "rgba(220,38,38,0.10)",
  NOT_APPLIED: "rgba(100,116,139,0.10)",
};

const STATUS_LABEL: Record<string, string> = {
  PENDING:     "⏳ Pending Review",
  APPROVED:    "✅ Approved",
  REJECTED:    "❌ Rejected",
  NOT_APPLIED: "📋 Not Applied",
};

const PAN_REGEX     = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
const AADHAAR_REGEX = /^[0-9]{12}$/;

const emptyForm: KycApplyPayload = {
  companyName:   "",
  contactPhone:  "",
  country:       "",
  panNumber:     "",
  aadhaarNumber: "",
};

export default function KycSection() {
  const dispatch = useDispatch<AppDispatch>();
  const { profile, loading, error } = useSelector((s: RootState) => s.kyc);
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [form, setForm]                   = useState<KycApplyPayload>(emptyForm);
  const [formErrors, setFormErrors]       = useState<Partial<KycApplyPayload>>({});
  const [showForm, setShowForm]           = useState(false);
  const [justSubmitted, setJustSubmitted] = useState(false);

  useEffect(() => { dispatch(fetchKycProfile()); }, [dispatch]);

  useEffect(() => {
    if (profile?.kycStatus === "PENDING") {
      pollingRef.current = setInterval(() => dispatch(pollKycStatus()), 5000);
    } else {
      if (pollingRef.current) clearInterval(pollingRef.current);
    }
    return () => { if (pollingRef.current) clearInterval(pollingRef.current); };
  }, [profile?.kycStatus, dispatch]);

  const openForm = () => {
    setForm({
      companyName:   profile?.companyName  || "",
      contactPhone:  profile?.contactPhone || "",
      country:       profile?.country      || "",
      panNumber:     "",
      aadhaarNumber: "",
    });
    setFormErrors({});
    setShowForm(true);
  };

  const closeForm = () => { setShowForm(false); setFormErrors({}); };

  const validate = (): boolean => {
    const errors: Partial<KycApplyPayload> = {};
    if (!form.companyName.trim())
      errors.companyName = "Company name is required";
    if (!form.panNumber.trim())
      errors.panNumber = "PAN number is required";
    else if (!PAN_REGEX.test(form.panNumber.trim()))
      errors.panNumber = "Invalid PAN — must be in format ABCDE1234F";
    if (!form.aadhaarNumber.trim())
      errors.aadhaarNumber = "Aadhaar number is required";
    else if (!AADHAAR_REGEX.test(form.aadhaarNumber.trim()))
      errors.aadhaarNumber = "Invalid Aadhaar — must be exactly 12 digits";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const result = await dispatch(applyKyc(form));
    if (applyKyc.fulfilled.match(result)) {
      setShowForm(false);
      setForm(emptyForm);
      setJustSubmitted(true);
      dispatch(fetchKycProfile());
    }
  };

  const fields: { label: string; key: keyof KycApplyPayload; type: string }[] = [
    { label: "Company Name *",   key: "companyName",   type: "text" },
    { label: "Contact Phone",    key: "contactPhone",  type: "tel"  },
    { label: "Country",          key: "country",       type: "text" },
    { label: "PAN Number *",     key: "panNumber",     type: "text" },
    { label: "Aadhaar Number *", key: "aadhaarNumber", type: "text" },
  ];

  const kycForm = (
    <form onSubmit={handleSubmit} style={{ marginTop: "20px" }}>
      {fields.map(({ label, key, type }) => (
        <div key={key} className="kyc-field-wrap">
          <label className="kyc-label">{label}</label>
          <input
            type={type}
            value={form[key]}
            onChange={(e) => {
              const value = key === "panNumber"
                ? e.target.value.toUpperCase()
                : e.target.value;
              setForm({ ...form, [key]: value });
            }}
            maxLength={key === "aadhaarNumber" ? 12 : key === "panNumber" ? 10 : undefined}
            className={`kyc-input ${formErrors[key] ? "kyc-input--error" : ""}`}
          />
          {formErrors[key] && <p className="kyc-error-text">{formErrors[key]}</p>}
        </div>
      ))}
      <div className="kyc-form-actions">
        <button
          type="submit"
          disabled={loading}
          className="kyc-btn-primary"
        >
          {loading ? "Submitting…" : "Submit KYC"}
        </button>
        <button type="button" onClick={closeForm} className="kyc-btn-secondary">
          Cancel
        </button>
      </div>
    </form>
  );

  if (loading && !profile) {
    return <div className="kyc-loading">Loading profile…</div>;
  }

  if (error) {
    return <div className="kyc-error-banner">⚠️ {error}</div>;
  }

  if (!profile) {
    return (
      <div className="kyc-root">
        <div className="kyc-empty-card">
          <div className="kyc-empty-icon">🪪</div>
          <h3 className="kyc-empty-title">No KYC profile found</h3>
          <p className="kyc-empty-text">Submit your KYC to start creating campaigns.</p>
          {!showForm
            ? <button onClick={openForm} className="kyc-btn-primary">📋 Apply for KYC</button>
            : kycForm
          }
        </div>
      </div>
    );
  }

  const statusColor = STATUS_COLOR[profile.kycStatus] ?? "#64748B";
  const statusBg    = STATUS_BG[profile.kycStatus]    ?? "rgba(100,116,139,0.10)";
  const initial     = profile.fullName?.charAt(0).toUpperCase() ?? "?";

  return (
    <div className="kyc-root">
      <div className="kyc-grid">

        {/* Profile card */}
        <div className="kyc-card">
          <p className="kyc-section-label">Account</p>

          <div className="kyc-avatar-wrap">
            <div className="kyc-avatar">{initial}</div>
            <div>
              <p className="kyc-avatar-name">{profile.fullName}</p>
              <p className="kyc-avatar-email">{profile.email}</p>
            </div>
          </div>

          {[
            { icon: "🏢", label: "Company", value: profile.companyName  },
            { icon: "📞", label: "Phone",   value: profile.contactPhone },
            { icon: "🌍", label: "Country", value: profile.country      },
          ].map(({ icon, label, value }) => (
            <div key={label} className="kyc-row">
              <span className="kyc-row-label">{icon} {label}</span>
              <span className="kyc-row-value">{value || "—"}</span>
            </div>
          ))}
        </div>

        {/* KYC card */}
        <div className="kyc-card">
          <p className="kyc-section-label">Verification</p>
          <p className="kyc-card-title">KYC Status</p>

          <div
            className="kyc-status-pill"
            style={{
              border: `1.5px solid ${statusColor}`,
              background: statusBg,
              color: statusColor,
            }}
          >
            {STATUS_LABEL[profile.kycStatus] ?? profile.kycStatus}
          </div>

          {profile.kycStatus === "PENDING" && !showForm && (
            <div>
              {justSubmitted ? (
                <div>
                  <div className="kyc-pending-box">
                    <p className="kyc-pending-text">
                      ⏳ KYC submitted — under review. Auto-approved in ~30 seconds.
                    </p>
                    <div className="kyc-progress-track">
                      <div className="kyc-progress-fill" />
                    </div>
                  </div>
                  <button onClick={openForm} className="kyc-btn-warning">
                    🔄 Re-submit KYC instead
                  </button>
                </div>
              ) : (
                <div>
                  <p style={{ fontSize: "14px", color: "#64748B", margin: "0 0 16px", lineHeight: 1.6 }}>
                    Complete your KYC verification to unlock campaign creation.
                  </p>
                  <button onClick={openForm} className="kyc-btn-primary">
                    📋 Apply for KYC
                  </button>
                </div>
              )}
            </div>
          )}

          {profile.kycStatus === "NOT_APPLIED" && !showForm && (
            <div>
              <p style={{ fontSize: "14px", color: "#64748B", margin: "0 0 16px", lineHeight: 1.6 }}>
                You haven't submitted a KYC application yet. Apply below to get verified.
              </p>
              <button onClick={openForm} className="kyc-btn-primary">
                📋 Apply for KYC
              </button>
            </div>
          )}

          {profile.kycStatus === "APPROVED" && (
            <p style={{ color: "#059669", fontWeight: 600, fontSize: "14px", margin: 0, lineHeight: 1.6 }}>
              ✓ Your identity is verified. You can now create and manage campaigns.
            </p>
          )}

          {profile.kycStatus === "REJECTED" && !showForm && (
            <div>
              <p style={{ color: "#DC2626", fontSize: "14px", margin: "0 0 16px", lineHeight: 1.6 }}>
                Your KYC application was rejected. Please review your details and re-apply.
              </p>
              <button onClick={openForm} className="kyc-btn-primary">
                🔄 Re-apply for KYC
              </button>
            </div>
          )}

          {showForm && kycForm}
        </div>
      </div>
    </div>
  );
}