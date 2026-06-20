import React, { useState, useEffect } from 'react';
import { useDebtStore } from '../store/debtStore';
import { useContactStore } from '../store/contactStore';
import { useDashboardStore } from '../store/dashboardStore';
import { useLanguage } from '../context/LanguageContext';
import {
  ArrowUpRight,
  ArrowDownLeft,
  Calendar,
  AlertCircle,
  RefreshCw,
  Wallet,
  Clock
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const Dashboard: React.FC = () => {
  const fetchDebts = useDebtStore((s) => s.fetchDebts);
  const fetchContacts = useContactStore((s) => s.fetchContacts);
  const loadAllDashboardData = useDashboardStore((s) => s.loadAllDashboardData);
  const debtsList = useDebtStore((s) => s.debts);
  const contacts = useContactStore((s) => s.contacts);
  const storePayments = useDebtStore((s) => s.payments);
  const fetchPayments = useDebtStore((s) => s.fetchPayments);
  const summary = useDashboardStore((s) => s.summary);
  const recentPayments = useDashboardStore((s) => s.recentPayments);
  const isLoadingSummary = useDashboardStore((s) => s.isLoading);
  const isDebtsLoading = useDebtStore((s) => s.isLoading);
  const isContactsLoading = useContactStore((s) => s.isLoading);
  const error = useDashboardStore((s) => s.error);

  const { t, language } = useLanguage();

  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [activeHoverIndex, setActiveHoverIndex] = useState<number | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(null);

  const loadAll = async () => {
    try {
      await Promise.all([fetchDebts(), fetchContacts()]);
      const freshDebts = useDebtStore.getState().debts;
      const freshContacts = useContactStore.getState().contacts;
      await loadAllDashboardData(freshDebts, freshContacts);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    const loadPartialPayments = async () => {
      const partials = debtsList.filter(d => d.status === 'partial');
      for (const d of partials) {
        if (!storePayments[d.id]) {
          try {
            await fetchPayments(d.id);
          } catch (e) {
            console.error('Failed to prefetch partial payments', e);
          }
        }
      }
    };
    if (debtsList.length > 0) {
      loadPartialPayments();
    }
  }, [debtsList, storePayments, fetchPayments]);

  const getRemainingAmount = (debt: any) => {
    if (debt.status === 'paid') return 0;
    if (debt.status === 'pending') return debt.amount;
    const payments = storePayments[debt.id] || [];
    const totalPaid = payments.reduce((sum: number, p: any) => sum + p.amount, 0);
    return Math.max(0, debt.amount - totalPaid);
  };

  const currencyMap: Record<string, { lent: number; borrowed: number; net: number }> = {};

  debtsList.forEach((debt) => {
    const curr = debt.currency || 'USD';
    if (!currencyMap[curr]) {
      currencyMap[curr] = { lent: 0, borrowed: 0, net: 0 };
    }
    const rem = getRemainingAmount(debt);
    if (debt.direction === 'they_owe_me') {
      currencyMap[curr].lent += rem;
      currencyMap[curr].net += rem;
    } else {
      currencyMap[curr].borrowed += rem;
      currencyMap[curr].net -= rem;
    }
  });

  const currencyBreakdowns = Object.keys(currencyMap).map((curr) => ({
    currency: curr,
    lent: currencyMap[curr].lent,
    borrowed: currencyMap[curr].borrowed,
    net: currencyMap[curr].net,
  }));

  if (currencyBreakdowns.length === 0) {
    currencyBreakdowns.push({ currency: 'USD', lent: 0, borrowed: 0, net: 0 });
  }

  const activeCurrency = debtsList.length > 0 ? debtsList[0].currency : 'TJS';

  const formatAmountValue = (val: number, curr: string) => {
    return `${new Intl.NumberFormat(language === 'RU' ? 'ru-RU' : 'en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(val)} ${curr}`;
  };

  const monthlyData = Array.from({ length: 12 }, (_, i) => {
    const tempDate = new Date(selectedYear, i, 1);
    const monthLabel = tempDate.toLocaleString(
      language === 'RU' ? 'ru-RU' : language === 'TJ' ? 'tg-TG' : 'en-US',
      { month: 'short' }
    );
    return {
      monthLabel,
      lent: 0,
      borrowed: 0,
    };
  });

  debtsList.forEach((d) => {
    const cDate = new Date(d.created_at);
    if (cDate.getFullYear() === selectedYear) {
      const mIdx = cDate.getMonth();
      if (d.direction === 'they_owe_me') {
        monthlyData[mIdx].lent += d.amount;
      } else {
        monthlyData[mIdx].borrowed += d.amount;
      }
    }
  });

  const getContactName = (cId: string) => {
    const c = contacts.find((contact) => contact.id === cId);
    return c ? c.name : 'Contact';
  };

  const loading = isLoadingSummary || isDebtsLoading || isContactsLoading;

  if (loading) {
    return (
      <div style={{ display: 'flex', flex: '1', alignItems: 'center', justifyContent: 'center', minHeight: '50vh' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
          <RefreshCw className="animate-spin" size={32} style={{ color: 'var(--accent-cyan)' }} />
          <p style={{ color: 'var(--text-secondary)' }}>Loading summary...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass-card" style={{ border: '1px solid rgba(239, 68, 68, 0.2)', padding: '2rem', textAlign: 'center' }}>
        <AlertCircle size={40} style={{ color: 'var(--color-danger)', marginBottom: '1rem' }} />
        <h3 style={{ marginBottom: '0.5rem', fontWeight: 600 }}>Failed to Load Dashboard</h3>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>{error}</p>
        <button onClick={loadAll} className="btn btn-primary">
          Try Again
        </button>
      </div>
    );
  }

  const outstanding = summary?.outstanding || { they_owe_me: 0, i_owe_them: 0, net_balance: 0 };
  const counts = summary?.counts || { pending: 0, partial: 0, paid: 0, total: 0 };
  const isNetPositive = outstanding.net_balance >= 0;

  const svgW = 600;
  const svgH = 260;
  const paddingL = 50;
  const paddingR = 30;
  const paddingT = 20;
  const paddingB = 40;
  const chartW = svgW - paddingL - paddingR;
  const chartH = svgH - paddingT - paddingB;

  const maxVal = Math.max(...monthlyData.map((d) => Math.max(d.lent, d.borrowed)), 100);

  let lentPath = '';
  let borrowedPath = '';

  monthlyData.forEach((d, i) => {
    const x = paddingL + (i * chartW) / 11;
    const yLent = paddingT + chartH - (d.lent / maxVal) * chartH;
    const yBorrowed = paddingT + chartH - (d.borrowed / maxVal) * chartH;

    if (i === 0) {
      lentPath += `M ${x} ${yLent}`;
      borrowedPath += `M ${x} ${yBorrowed}`;
    } else {
      lentPath += ` L ${x} ${yLent}`;
      borrowedPath += ` L ${x} ${yBorrowed}`;
    }
  });

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t('dashboard')}</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
            {isNetPositive ? t('netPositiveDesc') : t('netNegativeDesc')}
          </p>
        </div>
        <button onClick={loadAll} className="btn btn-secondary btn-sm">
          <RefreshCw size={14} />
          <span>{t('refresh')}</span>
        </button>
      </div>

      <div className="kpi-grid">
        <div className="original-kpi-card animate-scale-in" style={{ borderLeft: '4px solid var(--color-warning)', position: 'relative' }}>
          <div className="original-kpi-icon-wrapper" style={{ backgroundColor: 'rgba(245, 158, 11, 0.12)', color: 'var(--color-warning)' }}>
            <Wallet size={24} />
          </div>
          <div className="original-kpi-text-container" style={{ marginLeft: '1rem', display: 'flex', flexDirection: 'column' }}>
            <span className="original-kpi-label">{t('netBalance')}</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem', marginTop: '0.2rem' }}>
              {currencyBreakdowns.map((b) => (
                <span key={b.currency} className="original-kpi-amount" style={{ color: 'var(--color-warning)', fontWeight: 700, fontSize: currencyBreakdowns.length > 1 ? '1.1rem' : '1.5rem', lineHeight: '1.2' }}>
                  {formatAmountValue(b.net, b.currency)}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="original-kpi-card animate-scale-in" style={{ borderLeft: '4px solid var(--color-success)' }}>
          <div className="original-kpi-icon-wrapper" style={{ backgroundColor: 'rgba(16, 185, 129, 0.12)', color: 'var(--color-success)' }}>
            <ArrowUpRight size={24} />
          </div>
          <div className="original-kpi-text-container" style={{ marginLeft: '1rem', display: 'flex', flexDirection: 'column' }}>
            <span className="original-kpi-label">{t('theyOweMe')}</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem', marginTop: '0.2rem' }}>
              {currencyBreakdowns.map((b) => (
                <span key={b.currency} className="original-kpi-amount" style={{ color: 'var(--color-success)', fontWeight: 700, fontSize: currencyBreakdowns.length > 1 ? '1.1rem' : '1.5rem', lineHeight: '1.2' }}>
                  {formatAmountValue(b.lent, b.currency)}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="original-kpi-card animate-scale-in" style={{ borderLeft: '4px solid var(--color-danger)' }}>
          <div className="original-kpi-icon-wrapper" style={{ backgroundColor: 'rgba(239, 68, 68, 0.12)', color: 'var(--color-danger)' }}>
            <ArrowDownLeft size={24} />
          </div>
          <div className="original-kpi-text-container" style={{ marginLeft: '1rem', display: 'flex', flexDirection: 'column' }}>
            <span className="original-kpi-label">{t('iOweThem')}</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem', marginTop: '0.2rem' }}>
              {currencyBreakdowns.map((b) => (
                <span key={b.currency} className="original-kpi-amount" style={{ color: 'var(--color-danger)', fontWeight: 700, fontSize: currencyBreakdowns.length > 1 ? '1.1rem' : '1.5rem', lineHeight: '1.2' }}>
                  {formatAmountValue(b.borrowed, b.currency)}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem', alignItems: 'start' }}>
        
        <div className="glass-card" style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Monthly Debts Overview</h2>
            
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="filter-select"
              style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}
            >
              <option value="2025">2025</option>
              <option value="2026">2026</option>
              <option value="2027">2027</option>
            </select>
          </div>

          <div style={{ display: 'flex', gap: '1.25rem', fontSize: '0.8rem', marginTop: '-0.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'var(--color-success)', display: 'inline-block' }} />
              <span style={{ color: 'var(--text-secondary)' }}>Lent (Owed to me)</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'var(--color-danger)', display: 'inline-block' }} />
              <span style={{ color: 'var(--text-secondary)' }}>Borrowed (I owe)</span>
            </div>
          </div>

          <div style={{ position: 'relative', width: '100%', height: `${svgH}px`, marginTop: '1rem' }}>
            <svg width="100%" height="100%" viewBox={`0 0 ${svgW} ${svgH}`} preserveAspectRatio="xMidYMid meet">
              {Array.from({ length: 5 }, (_, i) => {
                const y = paddingT + (chartH / 4) * i;
                const valueText = (maxVal - (maxVal / 4) * i).toFixed(0);
                return (
                  <g key={`y-grid-${i}`}>
                    <line
                      x1={paddingL}
                      y1={y}
                      x2={svgW - paddingR}
                      y2={y}
                      stroke="var(--glass-border)"
                      strokeWidth="1"
                      strokeDasharray="2 4"
                    />
                    <text
                      x={paddingL - 10}
                      y={y + 4}
                      fill="var(--text-muted)"
                      fontSize="10"
                      textAnchor="end"
                      fontFamily="var(--font-display)"
                    >
                      {valueText}
                    </text>
                  </g>
                );
              })}

              {monthlyData.map((d, i) => {
                const x = paddingL + (i * chartW) / 11;
                return (
                  <text
                    key={`x-month-${i}`}
                    x={x}
                    y={svgH - paddingB + 20}
                    fill="var(--text-muted)"
                    fontSize="10"
                    textAnchor="middle"
                    fontFamily="var(--font-display)"
                  >
                    {d.monthLabel}
                  </text>
                );
              })}

              {activeHoverIndex !== null && (
                <line
                  x1={paddingL + (activeHoverIndex * chartW) / 11}
                  y1={paddingT}
                  x2={paddingL + (activeHoverIndex * chartW) / 11}
                  y2={paddingT + chartH}
                  stroke="rgba(0, 242, 254, 0.4)"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
              )}

              <path
                d={lentPath}
                fill="none"
                stroke="var(--color-success)"
                strokeWidth="3.5"
                strokeLinecap="round"
                style={{ filter: 'drop-shadow(0 2px 6px rgba(16, 185, 129, 0.35))' }}
              />
              <path
                d={borrowedPath}
                fill="none"
                stroke="var(--color-danger)"
                strokeWidth="3.5"
                strokeLinecap="round"
                style={{ filter: 'drop-shadow(0 2px 6px rgba(239, 68, 68, 0.35))' }}
              />

              {monthlyData.map((d, i) => {
                const x = paddingL + (i * chartW) / 11;
                const yLent = paddingT + chartH - (d.lent / maxVal) * chartH;
                const yBorrowed = paddingT + chartH - (d.borrowed / maxVal) * chartH;
                const isHovered = activeHoverIndex === i;

                return (
                  <g key={`data-circle-${i}`}>
                    <circle
                      cx={x}
                      cy={yLent}
                      r={isHovered ? 6 : 4}
                      fill="var(--color-success)"
                      stroke="#ffffff"
                      strokeWidth="2"
                      style={{ transition: 'r 0.15s ease' }}
                    />
                    <circle
                      cx={x}
                      cy={yBorrowed}
                      r={isHovered ? 6 : 4}
                      fill="var(--color-danger)"
                      stroke="#ffffff"
                      strokeWidth="2"
                      style={{ transition: 'r 0.15s ease' }}
                    />
                  </g>
                );
              })}

              {monthlyData.map((d, i) => {
                const x = paddingL + (i * chartW) / 11;
                const w = chartW / 11;
                return (
                  <rect
                    key={`trigger-${i}`}
                    x={x - w / 2}
                    y={paddingT}
                    width={w}
                    height={chartH}
                    fill="transparent"
                    style={{ cursor: 'pointer' }}
                    onMouseEnter={() => {
                      setActiveHoverIndex(i);
                      const yPoint = Math.min(
                        paddingT + chartH - (d.lent / maxVal) * chartH,
                        paddingT + chartH - (d.borrowed / maxVal) * chartH
                      );
                      setTooltipPos({ x, y: yPoint });
                    }}
                    onMouseLeave={() => {
                      setActiveHoverIndex(null);
                      setTooltipPos(null);
                    }}
                  />
                );
              })}
            </svg>

            {activeHoverIndex !== null && tooltipPos && (
              <div
                className="glass-card animate-scale-in"
                style={{
                  position: 'absolute',
                  left: `${tooltipPos.x}px`,
                  top: `${tooltipPos.y - 80}px`,
                  transform: 'translateX(-50%)',
                  padding: '0.5rem 0.75rem',
                  backgroundColor: 'var(--bg-tertiary)',
                  border: '1px solid var(--glass-border)',
                  borderRadius: '8px',
                  pointerEvents: 'none',
                  zIndex: 200,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.2rem',
                  boxShadow: 'var(--shadow-lg)',
                  fontSize: '0.75rem',
                  minWidth: '140px',
                }}
              >
                <div style={{ fontWeight: 700, color: 'var(--text-primary)', borderBottom: '1px solid var(--glass-border)', paddingBottom: '3px', marginBottom: '3px' }}>
                  {monthlyData[activeHoverIndex].monthLabel} {selectedYear}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-success)', fontWeight: 600 }}>
                  <span>{t('theyOweMe')}:</span>
                  <span>{monthlyData[activeHoverIndex].lent.toFixed(0)} {activeCurrency}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-danger)', fontWeight: 600 }}>
                  <span>{t('iOweThem')}:</span>
                  <span>{monthlyData[activeHoverIndex].borrowed.toFixed(0)} {activeCurrency}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', height: '100%' }}>
          <div className="glass-card-header">
            <h2 style={{ fontSize: '1.1rem', fontWeight: 600 }}>{t('paymentLogs')}</h2>
          </div>

          {recentPayments.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '4rem 1.5rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.5rem', justifyContent: 'center' }}>
              <Clock size={32} style={{ color: 'var(--text-muted)', margin: '0 auto 0.5rem auto' }} />
              <p>{t('noPayments')}</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {recentPayments.map((p) => (
                <div
                  key={p.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.75rem',
                    backgroundColor: 'rgba(255, 255, 255, 0.02)',
                    borderRadius: '8px',
                    border: '1px solid var(--glass-border)',
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                    <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{p.contact_name}</span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }} title={p.note || ''}>
                      {p.note || p.debt_description}
                    </span>
                  </div>
                  <div style={{ marginLeft: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.1rem' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--color-success)' }}>
                      +{p.amount.toFixed(0)} {p.currency}
                    </span>
                    <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                      {new Date(p.paid_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
        
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="glass-card-header">
            <h2 style={{ fontSize: '1.1rem', fontWeight: 600 }}>{t('portfolioDist')}</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
              <span style={{ color: 'var(--text-secondary)' }}>{t('pendingDebts')}</span>
              <span className="badge badge-danger" style={{ marginLeft: 'auto' }}>{counts.pending}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
              <span style={{ color: 'var(--text-secondary)' }}>{t('partialDebts')}</span>
              <span className="badge badge-warning" style={{ marginLeft: 'auto' }}>{counts.partial}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
              <span style={{ color: 'var(--text-secondary)' }}>{t('paidDebts')}</span>
              <span className="badge badge-success" style={{ marginLeft: 'auto' }}>{counts.paid}</span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                width: '100%',
                borderTop: '1px solid var(--glass-border)',
                paddingTop: '0.75rem',
                marginTop: '0.25rem',
              }}
            >
              <span style={{ fontWeight: 600 }}>{t('totalDebts')}</span>
              <span className="badge badge-secondary" style={{ marginLeft: 'auto', fontWeight: 600 }}>{counts.total}</span>
            </div>
          </div>
        </div>

        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="glass-card-header">
            <h2 style={{ fontSize: '1.1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Calendar size={18} style={{ color: 'var(--accent-cyan)' }} />
              <span>{t('upcomingDue')}</span>
            </h2>
          </div>

          {debtsList.filter(d => d.status !== 'paid' && d.due_date).length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.5rem', justifyContent: 'center', height: '100%' }}>
              <p>{t('noUpcoming')}</p>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t('allCaughtUp')}</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {debtsList
                .filter(d => d.status !== 'paid' && d.due_date)
                .sort((a, b) => new Date(a.due_date!).getTime() - new Date(b.due_date!).getTime())
                .slice(0, 5)
                .map((debt) => (
                  <div
                    key={debt.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.75rem',
                      backgroundColor: 'rgba(255, 255, 255, 0.02)',
                      borderRadius: '8px',
                      border: '1px solid var(--glass-border)',
                    }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{getContactName(debt.contact_id)}</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        Due: {debt.due_date ? new Date(debt.due_date).toLocaleDateString() : 'No date'}
                      </span>
                    </div>
                    <div style={{ marginLeft: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.25rem' }}>
                      <span
                        style={{
                          fontWeight: 700,
                          fontSize: '0.95rem',
                          color: debt.direction === 'they_owe_me' ? 'var(--color-success)' : 'var(--color-danger)',
                        }}
                      >
                        {debt.direction === 'they_owe_me' ? '+' : '-'}
                        {debt.amount.toFixed(0)} {debt.currency}
                      </span>
                      <span
                        className={`badge ${
                          debt.status === 'pending'
                            ? 'badge-danger'
                            : 'badge-warning'
                        }`}
                        style={{ fontSize: '0.65rem', padding: '0.1rem 0.4rem' }}
                      >
                        {debt.status === 'pending' ? t('pendingDebts') : t('partialDebts')}
                      </span>
                    </div>
                  </div>
                ))}
              <div style={{ textAlign: 'right', marginTop: '0.5rem' }}>
                <Link to="/debts" style={{ color: 'var(--accent-cyan)', textDecoration: 'none', fontSize: '0.85rem', fontWeight: 600 }}>
                  {t('viewAllDebts')} &rarr;
                </Link>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
export default Dashboard;
