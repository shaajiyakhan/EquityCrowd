import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../../app/store';
import {
  fetchMyAllocations,
  fetchMyPayments,
} from '../../../features/investor/investorSlice';

// ── Theme tokens ───────────────────────────────────────────────────────────
const T = {
  accent:      '#0F766E',
  accentSoft:  '#CCFBF1',
  accentFaint: 'rgba(15,118,110,0.10)',
  bg:          '#F8FAFC',
  surface:     '#FFFFFF',
  border:      '#E2E8F0',
  text:        '#0F172A',
  textSoft:    '#334155',
  textMuted:   '#64748B',
  textFaint:   '#94A3B8',
  success:     '#059669',
  successSoft: '#ECFDF5',
  warning:     '#D97706',
  warningSoft: '#FFFBEB',
  danger:      '#DC2626',
  dangerSoft:  '#FEF2F2',
  shadow:      '0 1px 4px rgba(15,23,42,0.06)',
  shadowMd:    '0 4px 16px rgba(15,23,42,0.08)',
  radius:      '14px',
  radiusSm:    '8px',
};

function formatCurrency(v: number) { return `₹${v.toLocaleString()}`; }
function formatDate(v: string) {
  return new Date(v).toLocaleDateString(undefined, {
    year: 'numeric', month: 'short', day: 'numeric',
  });
}

function paymentStatusStyle(status: string) {
  switch (status?.toUpperCase()) {
    case 'CONFIRMED': return { color: '#059669', bg: '#ECFDF5', border: '#A7F3D0' };
    case 'PENDING':   return { color: '#D97706', bg: '#FFFBEB', border: '#FDE68A' };
    case 'FAILED':    return { color: '#DC2626', bg: '#FEF2F2', border: '#FECACA' };
    default:          return { color: '#475569', bg: '#F8FAFC', border: '#E2E8F0' };
  }
}

// ── Primitives ─────────────────────────────────────────────────────────────

function SummaryCard({
  icon, label, value, tone,
}: {
  icon: string; label: string; value: string; tone?: string;
}) {
  return (
    <div style={{
      background: T.surface, border: `1px solid ${T.border}`,
      borderRadius: T.radius, padding: '18px 20px',
      boxShadow: T.shadow, display: 'flex',
      alignItems: 'center', gap: '14px',
    }}>
      <div style={{
        width: 44, height: 44, borderRadius: '12px',
        background: T.bg, border: `1px solid ${T.border}`,
        display: 'flex', alignItems: 'center',
        justifyContent: 'center', fontSize: '20px', flexShrink: 0,
      }}>
        {icon}
      </div>
      <div>
        <p style={{
          margin: '0 0 3px', fontSize: '10px', fontWeight: 700,
          color: T.textFaint, textTransform: 'uppercase', letterSpacing: '0.07em',
        }}>
          {label}
        </p>
        <p style={{ margin: 0, fontSize: '20px', fontWeight: 800, color: tone ?? T.text }}>
          {value}
        </p>
      </div>
    </div>
  );
}

function TableCard({
  title, subtitle, children,
}: {
  title: string; subtitle?: string; children: React.ReactNode;
}) {
  return (
    <div style={{
      background: T.surface, border: `1px solid ${T.border}`,
      borderRadius: T.radius, overflow: 'hidden', boxShadow: T.shadowMd,
    }}>
      <div style={{
        padding: '18px 22px', borderBottom: `1px solid ${T.border}`,
        background: T.bg,
      }}>
        <h3 style={{ margin: '0 0 2px', fontSize: '15px', fontWeight: 800, color: T.text }}>
          {title}
        </h3>
        {subtitle && (
          <p style={{ margin: 0, color: T.textMuted, fontSize: '13px' }}>{subtitle}</p>
        )}
      </div>
      <div>{children}</div>
    </div>
  );
}

const thStyle: React.CSSProperties = {
  textAlign: 'left', padding: '13px 18px',
  fontSize: '10px', color: T.textMuted,
  textTransform: 'uppercase', letterSpacing: '0.07em',
  fontWeight: 700, borderBottom: `1px solid ${T.border}`,
  background: T.bg,
};

function EmptyState({ icon, title, sub }: { icon: string; title: string; sub: string }) {
  return (
    <div style={{ padding: '52px 24px', textAlign: 'center' }}>
      <div style={{
        width: 52, height: 52, borderRadius: '12px',
        background: T.accentSoft, display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        fontSize: '22px', margin: '0 auto 14px',
      }}>
        {icon}
      </div>
      <h4 style={{ margin: '0 0 6px', color: T.text, fontSize: '15px', fontWeight: 700 }}>
        {title}
      </h4>
      <p style={{ margin: 0, fontSize: '13px', color: T.textMuted }}>{sub}</p>
    </div>
  );
}

// ── Main ───────────────────────────────────────────────────────────────────

export default function PortfolioSection() {
  const dispatch = useDispatch<AppDispatch>();
  const { allocations, payments, loading, error } = useSelector(
    (s: RootState) => s.investor
  );

  useEffect(() => {
    dispatch(fetchMyAllocations());
    dispatch(fetchMyPayments());
  }, [dispatch]);

  const summary = useMemo(() => {
    const totalInvested      = allocations.reduce((s, a) => s + a.amountEffective, 0);
    const totalShares        = allocations.reduce((s, a) => s + a.sharesAllocated, 0);
    const campaignCount      = new Set(allocations.map((a) => a.campaignId)).size;
    const confirmedPayments  = payments.filter((p) => p.status === 'CONFIRMED').length;
    return { totalInvested, totalShares, campaignCount, confirmedPayments, totalPayments: payments.length };
  }, [allocations, payments]);

  return (
    <div>
      {/* Page header */}
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{
          margin: '0 0 4px', fontSize: '22px', fontWeight: 800,
          color: T.text, letterSpacing: '-0.3px',
        }}>
          My Portfolio
        </h2>
        <p style={{ margin: 0, color: T.textMuted, fontSize: '13px' }}>
          Track your investments, share allocations, and payment activity.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div style={{
          background: T.dangerSoft, border: '1px solid #FECACA',
          color: T.danger, borderRadius: '10px',
          padding: '12px 16px', marginBottom: '16px',
          fontSize: '13px', fontWeight: 600,
        }}>
          ⚠️ {error}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div style={{
          background: T.surface, border: `1px solid ${T.border}`,
          borderRadius: T.radius, padding: '40px',
          textAlign: 'center', color: T.textMuted,
          fontWeight: 600, marginBottom: '20px',
        }}>
          Loading portfolio…
        </div>
      )}

      {/* Summary cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
        gap: '14px', marginBottom: '24px',
      }}>
        <SummaryCard icon="💰" label="Total Invested"
          value={formatCurrency(summary.totalInvested)} tone={T.success} />
        <SummaryCard icon="📈" label="Total Shares"
          value={summary.totalShares.toLocaleString()} tone='#2563EB' />
        <SummaryCard icon="🏢" label="Campaigns"
          value={summary.campaignCount.toString()} tone='#7C3AED' />
        <SummaryCard icon="✅" label="Confirmed Payments"
          value={`${summary.confirmedPayments} / ${summary.totalPayments}`} />
      </div>

      {/* Tables */}
      <div style={{ display: 'grid', gap: '20px' }}>

        {/* Allocations */}
        <TableCard
          title="Share Allocations"
          subtitle="Your ownership allocations across campaigns."
        >
          {allocations.length === 0 && !loading ? (
            <EmptyState
              icon="📊"
              title="No investments yet"
              sub="Explore campaigns and make your first investment to build your portfolio."
            />
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '720px' }}>
                <thead>
                  <tr>
                    {['Campaign ID', 'Shares', 'Share Price', 'Amount Paid', 'Date'].map((h) => (
                      <th key={h} style={thStyle}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {allocations.map((a, idx) => (
                    <tr
                      key={a.allocationId}
                      style={{ borderBottom: idx < allocations.length - 1 ? `1px solid ${T.border}` : 'none' }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = T.bg)}
                      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                    >
                      <td style={{ padding: '16px 18px', fontSize: '12px', color: T.textMuted, fontWeight: 600 }}>
                        {a.campaignId}
                      </td>
                      <td style={{ padding: '16px 18px', fontSize: '15px', color: T.text, fontWeight: 800 }}>
                        {a.sharesAllocated.toLocaleString()}
                      </td>
                      <td style={{ padding: '16px 18px', fontSize: '14px', color: T.textSoft, fontWeight: 600 }}>
                        {formatCurrency(a.sharePrice)}
                      </td>
                      <td style={{ padding: '16px 18px', fontSize: '15px', color: T.success, fontWeight: 800 }}>
                        {formatCurrency(a.amountEffective)}
                      </td>
                      <td style={{ padding: '16px 18px', fontSize: '13px', color: T.textMuted, fontWeight: 500 }}>
                        {formatDate(a.allocatedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </TableCard>

        {/* Payments */}
        <TableCard
          title="Payment History"
          subtitle="A record of your investment-related payments."
        >
          {payments.length === 0 && !loading ? (
            <EmptyState
              icon="🧾"
              title="No payment history yet"
              sub="Your payment records will appear here after you complete an investment."
            />
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '900px' }}>
                <thead>
                  <tr>
                    {['Amount', 'Status', 'Gateway Order ID', 'Transaction ID', 'Date'].map((h) => (
                      <th key={h} style={thStyle}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p, idx) => {
                    const st = paymentStatusStyle(p.status);
                    return (
                      <tr
                        key={p.paymentId}
                        style={{ borderBottom: idx < payments.length - 1 ? `1px solid ${T.border}` : 'none' }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = T.bg)}
                        onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                      >
                        <td style={{ padding: '16px 18px', fontSize: '15px', color: T.text, fontWeight: 800 }}>
                          {formatCurrency(p.amount)}
                        </td>
                        <td style={{ padding: '16px 18px' }}>
                          <span style={{
                            display: 'inline-flex', alignItems: 'center',
                            padding: '5px 12px', borderRadius: '999px',
                            fontSize: '12px', fontWeight: 700,
                            color: st.color, background: st.bg,
                            border: `1px solid ${st.border}`,
                          }}>
                            {p.status}
                          </span>
                        </td>
                        <td style={{ padding: '16px 18px', fontSize: '12px', color: T.textMuted, fontWeight: 500 }}>
                          {p.gatewayOrderId}
                        </td>
                        <td style={{ padding: '16px 18px', fontSize: '12px', color: T.textMuted, fontWeight: 500 }}>
                          {p.gatewayTxnId ?? '—'}
                        </td>
                        <td style={{ padding: '16px 18px', fontSize: '13px', color: T.textMuted, fontWeight: 500 }}>
                          {formatDate(p.createdAt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </TableCard>

      </div>
    </div>
  );
}