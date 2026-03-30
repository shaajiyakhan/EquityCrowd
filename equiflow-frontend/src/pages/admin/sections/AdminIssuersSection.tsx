import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../../app/store';
import { fetchAdminIssuers } from '../../../features/admin/adminSlice';

function formatDate(v: string) {
  return new Date(v).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function getKycStyle(status?: string | null) {
  switch (status?.toUpperCase() ?? '') {
    case 'APPROVED':
    case 'VERIFIED':  return { color: '#059669', bg: '#ECFDF5', border: '#A7F3D0' };
    case 'PENDING':   return { color: '#D97706', bg: '#FFFBEB', border: '#FDE68A' };
    case 'REJECTED':  return { color: '#DC2626', bg: '#FEF2F2', border: '#FECACA' };
    default:          return { color: '#64748B', bg: '#F8FAFC', border: '#CBD5E1' };
  }
}

function getAccountStyle(status?: string | null) {
  switch (status?.toUpperCase() ?? '') {
    case 'ACTIVE':    return { color: '#059669', bg: '#ECFDF5', border: '#A7F3D0' };
    case 'INACTIVE':  return { color: '#64748B', bg: '#F8FAFC', border: '#CBD5E1' };
    case 'BLOCKED':
    case 'SUSPENDED': return { color: '#DC2626', bg: '#FEF2F2', border: '#FECACA' };
    default:          return { color: '#475569', bg: '#F8FAFC', border: '#E2E8F0' };
  }
}

export default function AdminIssuersSection() {
  const dispatch = useDispatch<AppDispatch>();
  const { issuers, loading, error } = useSelector((s: RootState) => s.admin);

  useEffect(() => { dispatch(fetchAdminIssuers()); }, [dispatch]);

  const summary = useMemo(() => ({
    totalIssuers:   issuers.length,
    approvedKyc:    issuers.filter((i) => ['APPROVED', 'VERIFIED'].includes(i.kycStatus?.toUpperCase() ?? '')).length,
    pendingKyc:     issuers.filter((i) => i.kycStatus?.toUpperCase() === 'PENDING').length,
    totalCampaigns: issuers.reduce((s, i) => s + (i.campaignCount ?? 0), 0),
  }), [issuers]);

  return (
    <div>
      <div className="adm-page-header">
        <div>
          <h2 className="adm-page-title">Issuer Management</h2>
          <p className="adm-page-sub">Review issuer profiles, KYC status, and campaign activity.</p>
        </div>
        <div className="adm-visible-chip">
          <p className="adm-visible-label">Total Issuers</p>
          <p className="adm-visible-value">{issuers.length}</p>
        </div>
      </div>

      <div className="adm-summary-grid">
        {[
          { label: 'Issuers',      value: summary.totalIssuers.toString(),   tone: undefined  },
          { label: 'KYC Approved', value: summary.approvedKyc.toString(),    tone: '#059669'  },
          { label: 'KYC Pending',  value: summary.pendingKyc.toString(),     tone: '#D97706'  },
          { label: 'Campaigns',    value: summary.totalCampaigns.toString(), tone: '#2563EB'  },
        ].map(({ label, value, tone }) => (
          <div key={label} className="adm-summary-card">
            <p className="adm-summary-label">{label}</p>
            <p className="adm-summary-value" style={{ color: tone ?? '#0F172A' }}>{value}</p>
          </div>
        ))}
      </div>

      {error   && <div className="adm-error">⚠️ {error}</div>}
      {loading && <div className="adm-loading">Loading issuers…</div>}

      {!loading && issuers.length === 0 && (
        <div className="adm-empty">
          <div className="adm-empty-icon">🏢</div>
          <h3 className="adm-empty-title">No issuers found</h3>
          <p className="adm-empty-sub">Issuer records will appear here when available.</p>
        </div>
      )}

      {!loading && issuers.length > 0 && (
        <div className="adm-table-wrap">
          <div className="adm-table-scroll">
            <table className="adm-table">
              <thead>
                <tr>
                  {['Email', 'Company', 'Country', 'KYC Status', 'Campaigns', 'Account Status', 'Joined'].map((h) => (
                    <th key={h} className="adm-th">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {issuers.map((i, idx) => {
                  const kycSt = getKycStyle(i.kycStatus);
                  const accSt = getAccountStyle(i.status);
                  return (
                    <tr
                      key={i.userId}
                      className="adm-tr"
                      style={{ borderBottom: idx < issuers.length - 1 ? '1px solid #E2E8F0' : 'none' }}
                    >
                      <td className="adm-td adm-td--name">{i.email}</td>
                      <td className="adm-td adm-td--soft">{i.companyName || '—'}</td>
                      <td className="adm-td adm-td--soft">{i.country || '—'}</td>
                      <td className="adm-td">
                        <span
                          className="adm-badge"
                          style={{ color: kycSt.color, background: kycSt.bg, border: `1px solid ${kycSt.border}` }}
                        >
                          {i.kycStatus || 'N/A'}
                        </span>
                      </td>
                      <td className="adm-td adm-td--num">{i.campaignCount}</td>
                      <td className="adm-td">
                        <span
                          className="adm-badge"
                          style={{ color: accSt.color, background: accSt.bg, border: `1px solid ${accSt.border}` }}
                        >
                          {i.status ?? 'Unknown'}
                        </span>
                      </td>
                      <td className="adm-td adm-td--sm">{formatDate(i.createdAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}