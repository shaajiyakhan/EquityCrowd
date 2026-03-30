import React,{ useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../../app/store';
import { fetchAdminInvestors } from '../../../features/admin/adminSlice';

function formatCurrency(v: number) { return `₹${v.toLocaleString()}`; }
function formatDate(v: string) {
  return new Date(v).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function getStatusStyle(status?: string) {
  switch (status?.toUpperCase() ?? '') {
    case 'ACTIVE':   return { color: '#059669', bg: '#ECFDF5', border: '#A7F3D0' };
    case 'INACTIVE': return { color: '#64748B', bg: '#F8FAFC', border: '#CBD5E1' };
    case 'BLOCKED':  return { color: '#DC2626', bg: '#FEF2F2', border: '#FECACA' };
    case 'PENDING':  return { color: '#D97706', bg: '#FFFBEB', border: '#FDE68A' };
    default:         return { color: '#475569', bg: '#F8FAFC', border: '#E2E8F0' };
  }
}

export default function AdminInvestorsSection() {
  const dispatch = useDispatch<AppDispatch>();
  const { investors, loading, error } = useSelector((s: RootState) => s.admin);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => { dispatch(fetchAdminInvestors()); }, [dispatch]);

  const summary = useMemo(() => {
    const totalInvestments = investors.reduce((s, inv) => s + (inv.allocations?.length ?? 0), 0);
    const totalAmount = investors.reduce(
      (s, inv) => s + (inv.allocations?.reduce((inner, a) => inner + (a.amountEffective ?? 0), 0) ?? 0), 0
    );
    return {
      totalInvestors:  investors.length,
      activeInvestors: investors.filter((i) => i.status?.toUpperCase() === 'ACTIVE').length,
      totalInvestments,
      totalAmount,
    };
  }, [investors]);

  return (
    <div>
      <div className="adm-page-header">
        <div>
          <h2 className="adm-page-title">Investor Management</h2>
          <p className="adm-page-sub">Monitor investor accounts and review their campaign allocations.</p>
        </div>
        <div className="adm-visible-chip">
          <p className="adm-visible-label">Total Investors</p>
          <p className="adm-visible-value">{investors.length}</p>
        </div>
      </div>

      <div className="adm-summary-grid">
        {[
          { label: 'Investors',        value: summary.totalInvestors.toString(),   tone: undefined  },
          { label: 'Active',           value: summary.activeInvestors.toString(),  tone: '#059669'  },
          { label: 'Investments',      value: summary.totalInvestments.toString(), tone: '#2563EB'  },
          { label: 'Allocated Amount', value: formatCurrency(summary.totalAmount), tone: '#7C3AED'  },
        ].map(({ label, value, tone }) => (
          <div key={label} className="adm-summary-card">
            <p className="adm-summary-label">{label}</p>
            <p className="adm-summary-value" style={{ color: tone ?? '#0F172A' }}>{value}</p>
          </div>
        ))}
      </div>

      {error   && <div className="adm-error">⚠️ {error}</div>}
      {loading && <div className="adm-loading">Loading investors…</div>}

      {!loading && investors.length === 0 && (
        <div className="adm-empty">
          <div className="adm-empty-icon">👥</div>
          <h3 className="adm-empty-title">No investors found</h3>
          <p className="adm-empty-sub">Investor records will appear here once available.</p>
        </div>
      )}

      {!loading && investors.length > 0 && (
        <div className="adm-table-wrap">
          <div className="adm-table-scroll">
            <table className="adm-table adm-table--md">
              <thead>
                <tr>
                  {['Email', 'Status', 'Investments', 'Total Invested', 'Joined', 'Actions'].map((h) => (
                    <th key={h} className="adm-th">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {investors.map((inv, idx) => {
                  const st              = getStatusStyle(inv.status);
                  const allocationCount = inv.allocations?.length ?? 0;
                  const investedAmount  = inv.allocations?.reduce((s, a) => s + (a.amountEffective ?? 0), 0) ?? 0;
                  const isExpanded      = expanded === inv.userId;
                  const isLast          = idx === investors.length - 1;

                  return (
                    <React.Fragment key={inv.userId}>
                      <tr className="adm-tr">
                        <td className="adm-td adm-td--name">{inv.email}</td>
                        <td className="adm-td">
                          <span
                            className="adm-badge"
                            style={{ color: st.color, background: st.bg, border: `1px solid ${st.border}` }}
                          >
                            {inv.status ?? 'Unknown'}
                          </span>
                        </td>
                        <td className="adm-td adm-td--soft">
                          {allocationCount} investment{allocationCount !== 1 ? 's' : ''}
                        </td>
                        <td className="adm-td adm-td--num">{formatCurrency(investedAmount)}</td>
                        <td className="adm-td adm-td--sm">{formatDate(inv.createdAt)}</td>
                        <td className="adm-td">
                          {allocationCount > 0 ? (
                            <button
                              className={`aiv-expand-btn ${isExpanded ? 'aiv-expand-btn--open' : 'aiv-expand-btn--closed'}`}
                              onClick={() => setExpanded(isExpanded ? null : inv.userId)}
                            >
                              {isExpanded ? 'Hide' : 'View Allocations'}
                            </button>
                          ) : (
                            <span className="aiv-no-alloc">No allocations</span>
                          )}
                        </td>
                      </tr>

                      {isExpanded && (
                        <tr>
                          <td
                            colSpan={6}
                            className={`aiv-alloc-cell ${isLast ? 'aiv-alloc-cell--last' : ''}`}
                          >
                            <div className="aiv-alloc-inner">
                              <div className="aiv-alloc-header">
                                <h4 className="aiv-alloc-title">Allocation History</h4>
                                <span className="aiv-alloc-count">
                                  {allocationCount} allocation{allocationCount !== 1 ? 's' : ''}
                                </span>
                              </div>
                              <div className="adm-table-scroll">
                                <table className="adm-table adm-table--sm">
                                  <thead>
                                    <tr>
                                      {['Campaign', 'Shares', 'Amount', 'Share Price', 'Date'].map((h) => (
                                        <th key={h} className="adm-th--inner">{h}</th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {inv.allocations.map((a, aIdx) => (
                                      <tr
                                        key={a.allocationId}
                                        className={`adm-tr ${aIdx < inv.allocations.length - 1 ? 'adm-tr--bordered' : ''}`}
                                      >
                                        <td className="adm-td adm-td--name adm-td--inner">{a.campaignTitle}</td>
                                        <td className="adm-td adm-td--soft adm-td--inner">{a.sharesAllocated.toLocaleString()}</td>
                                        <td className="adm-td adm-td--green adm-td--inner">{formatCurrency(a.amountEffective)}</td>
                                        <td className="adm-td adm-td--soft adm-td--inner">{formatCurrency(a.sharePrice)}</td>
                                        <td className="adm-td adm-td--sm adm-td--inner">{formatDate(a.allocatedAt)}</td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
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