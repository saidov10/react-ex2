import React, { useState, useEffect } from 'react';
import { useDebtStore } from '../store/debtStore';
import type { Debt, PaymentLog } from '../store/debtStore';
import { useContactStore } from '../store/contactStore';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import {
  Coins,
  Plus,
  Edit2,
  Trash2,
  X,
  RefreshCw,
  Eye,
  Calendar,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownLeft,
  PlusCircle,
  Clock
} from 'lucide-react';

export const Debts: React.FC = () => {
  const fetchDebts = useDebtStore((s) => s.fetchDebts);
  const debts = useDebtStore((s) => s.debts);
  const createDebt = useDebtStore((s) => s.createDebt);
  const updateDebt = useDebtStore((s) => s.updateDebt);
  const deleteDebt = useDebtStore((s) => s.deleteDebt);
  const fetchPayments = useDebtStore((s) => s.fetchPayments);
  const addPayment = useDebtStore((s) => s.addPayment);
  const storePayments = useDebtStore((s) => s.payments);
  const loading = useDebtStore((s) => s.isLoading);
  const error = useDebtStore((s) => s.error);

  const fetchContacts = useContactStore((s) => s.fetchContacts);
  const contacts = useContactStore((s) => s.contacts);

  const { showToast } = useToast();
  const { t } = useLanguage();

  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [contactFilter, setContactFilter] = useState<string>('all');
  const [directionFilter, setDirectionFilter] = useState<string>('all');

  const [selectedDebt, setSelectedDebt] = useState<Debt | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [loadingPayments, setLoadingPayments] = useState(false);

  const [isDebtModalOpen, setIsDebtModalOpen] = useState(false);
  const [debtModalMode, setDebtModalMode] = useState<'create' | 'edit'>('create');
  const [currentDebt, setCurrentDebt] = useState<Debt | null>(null);

  const [contactId, setContactId] = useState('');
  const [direction, setDirection] = useState<'they_owe_me' | 'i_owe_them'>('they_owe_me');
  const [amount, setAmount] = useState<number | ''>('');
  const [currency, setCurrency] = useState('USD');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [status, setStatus] = useState<'pending' | 'partial' | 'paid'>('pending');
  const [debtError, setDebtError] = useState<string | null>(null);
  const [submittingDebt, setSubmittingDebt] = useState(false);

  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState<number | ''>('');
  const [paymentNote, setPaymentNote] = useState('');
  const [paymentDate, setPaymentDate] = useState('');
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [submittingPayment, setSubmittingPayment] = useState(false);

  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [debtToDelete, setDebtToDelete] = useState<{ id: string; contactName: string; amountStr: string } | null>(null);

  const loadDebtsList = async () => {
    let queryParams: string[] = [];
    if (statusFilter !== 'all') queryParams.push(`status=${statusFilter}`);
    if (contactFilter !== 'all') queryParams.push(`contact_id=${contactFilter}`);
    if (directionFilter !== 'all') queryParams.push(`direction=${directionFilter}`);
    const queryStr = queryParams.length > 0 ? `?${queryParams.join('&')}` : '';
    await fetchDebts(queryStr);
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  useEffect(() => {
    loadDebtsList();
  }, [statusFilter, contactFilter, directionFilter]);

  const loadDebtPayments = async (debtId: string) => {
    setLoadingPayments(true);
    try {
      await fetchPayments(debtId);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingPayments(false);
    }
  };

  const handleOpenCreateDebt = () => {
    setDebtModalMode('create');
    setContactId(contacts.length > 0 ? contacts[0].id : '');
    setDirection('they_owe_me');
    setAmount('');
    setCurrency('USD');
    setDescription('');
    setDueDate('');
    setStatus('pending');
    setDebtError(null);
    setIsDebtModalOpen(true);
  };

  const handleOpenEditDebt = (debt: Debt, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setDebtModalMode('edit');
    setCurrentDebt(debt);
    setContactId(debt.contact_id);
    setDirection(debt.direction);
    setAmount(debt.amount);
    setCurrency(debt.currency);
    setDescription(debt.description || '');
    setDueDate(debt.due_date || '');
    setStatus(debt.status);
    setDebtError(null);
    setIsDebtModalOpen(true);
  };

  const handleDebtSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setDebtError(null);

    if (!contactId) {
      setDebtError('Please select a contact');
      showToast('Выберите контакт должника', 'error');
      return;
    }
    if (!amount || Number(amount) <= 0) {
      setDebtError('Amount must be positive');
      showToast('Сумма должна быть больше нуля', 'error');
      return;
    }

    setSubmittingDebt(true);
    try {
      const payload: any = {
        contact_id: contactId,
        direction,
        amount: Number(amount),
        currency,
        description: description.trim() ? description : null,
        due_date: dueDate ? dueDate : null,
      };

      if (debtModalMode === 'create') {
        await createDebt(payload);
        showToast('Запись о долге зарегистрирована!', 'success');
      } else if (debtModalMode === 'edit' && currentDebt) {
        payload.status = status;
        const updated = await updateDebt(currentDebt.id, payload);
        if (selectedDebt?.id === currentDebt.id) {
          setSelectedDebt(updated);
        }
        showToast('Параметры долга успешно обновлены!', 'success');
      }
      setIsDebtModalOpen(false);
    } catch (err: any) {
      setDebtError(err.message || 'Failed to save debt');
      showToast(err.message || 'Ошибка сохранения долга', 'error');
    } finally {
      setSubmittingDebt(false);
    }
  };

  const handleDeleteDebtClick = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const debtObj = debts.find(d => d.id === id) || (selectedDebt?.id === id ? selectedDebt : null);
    const contactName = debtObj ? getContactName(debtObj.contact_id) : 'Unknown Contact';
    const amountStr = debtObj ? `${debtObj.amount.toFixed(2)} ${debtObj.currency}` : '';

    setDebtToDelete({ id, contactName, amountStr });
    setDeleteConfirmOpen(true);
  };

  const handleConfirmDeleteDebt = async () => {
    if (!debtToDelete) return;
    const { id } = debtToDelete;
    setDeleteConfirmOpen(false);
    setDebtToDelete(null);

    try {
      await deleteDebt(id);
      if (selectedDebt?.id === id) {
        setIsDrawerOpen(false);
        setSelectedDebt(null);
      }
      showToast('Запись о долге успешно удалена!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Ошибка удаления долга', 'error');
    }
  };

  const handleViewDebt = (debt: Debt) => {
    setSelectedDebt(debt);
    setIsDrawerOpen(true);
    loadDebtPayments(debt.id);
  };

  const handleAddPaymentOpen = () => {
    setPaymentAmount('');
    setPaymentNote('');
    setPaymentDate('');
    setPaymentError(null);
    setIsPaymentModalOpen(true);
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentError(null);

    if (!paymentAmount || Number(paymentAmount) <= 0) {
      setPaymentError('Payment amount must be greater than 0');
      showToast('Сумма платежа должна быть больше нуля', 'error');
      return;
    }

    if (!selectedDebt) return;

    setSubmittingPayment(true);
    try {
      const payload: any = {
        amount: Number(paymentAmount),
        note: paymentNote.trim() ? paymentNote : null,
      };
      if (paymentDate) {
        payload.paid_at = new Date(paymentDate).toISOString();
      }

      await addPayment(selectedDebt.id, payload);
      setIsPaymentModalOpen(false);
      
      await loadDebtPayments(selectedDebt.id);
      
      const updatedDebt = useDebtStore.getState().debts.find(d => d.id === selectedDebt.id);
      if (updatedDebt) {
        setSelectedDebt(updatedDebt);
      }
      showToast('Платеж успешно записан!', 'success');
    } catch (err: any) {
      setPaymentError(err.message || 'Failed to record payment');
      showToast(err.message || 'Ошибка добавления платежа', 'error');
    } finally {
      setSubmittingPayment(false);
    }
  };

  const getContactName = (cId: string) => {
    const c = contacts.find((contact) => contact.id === cId);
    return c ? c.name : 'Unknown Contact';
  };

  const activePayments = selectedDebt ? storePayments[selectedDebt.id] || [] : [];
  const totalPaid = activePayments.reduce((sum: number, p: PaymentLog) => sum + p.amount, 0);
  const remainingAmount = selectedDebt ? Math.max(0, selectedDebt.amount - totalPaid) : 0;

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t('debts')}</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
            {t('debtsDesc')}
          </p>
        </div>
        <button onClick={handleOpenCreateDebt} className="btn btn-primary" disabled={contacts.length === 0}>
          <Plus size={16} />
          <span>{t('recordDebt')}</span>
        </button>
      </div>

      {contacts.length === 0 && (
        <div
          className="badge badge-warning animate-fade-in"
          style={{ width: '100%', justifyContent: 'center', padding: '1rem', borderRadius: '12px', fontSize: '0.9rem' }}
        >
          <AlertTriangle size={18} style={{ marginRight: '0.5rem' }} />
          <span>You must create at least one Contact in the Contacts directory before registering a debt!</span>
        </div>
      )}

      <div className="filters-bar">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{t('direction')}:</span>
          <select
            value={directionFilter}
            onChange={(e) => setDirectionFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">{t('allDirections')}</option>
            <option value="they_owe_me">{t('theyOweMe')} (+)</option>
            <option value="i_owe_them">{t('iOweThem')} (-)</option>
          </select>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{t('statusState')}:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">{t('allStatuses')}</option>
            <option value="pending">{t('pendingDebts')}</option>
            <option value="partial">{t('partialDebts')}</option>
            <option value="paid">{t('paidDebts')}</option>
          </select>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{t('allContacts')}:</span>
          <select
            value={contactFilter}
            onChange={(e) => setContactFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">{t('allContacts')}</option>
            {contacts.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <button onClick={loadDebtsList} className="btn btn-secondary btn-sm" style={{ marginLeft: 'auto', alignSelf: 'flex-end' }}>
          <RefreshCw size={12} />
        </button>
      </div>

      {loading ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '30vh' }}>
          <RefreshCw className="animate-spin" size={24} style={{ color: 'var(--accent-cyan)' }} />
        </div>
      ) : error ? (
        <div className="glass-card" style={{ border: '1px solid rgba(239, 68, 68, 0.2)', padding: '2rem', textAlign: 'center' }}>
          <p style={{ color: 'var(--color-danger)', marginBottom: '1rem' }}>{error}</p>
          <button onClick={loadDebtsList} className="btn btn-secondary btn-sm">
            Retry
          </button>
        </div>
      ) : debts.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '4rem 2rem', color: 'var(--text-secondary)' }}>
          <Coins size={48} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
          <h3 style={{ marginBottom: '0.5rem', fontWeight: 600 }}>{t('noDebtsFound')}</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            Filter queries or record a new debt to get started.
          </p>
        </div>
      ) : (
        <div className="glass-card table-container">
          <table className="table">
            <thead>
              <tr>
                <th>{t('allContacts')}</th>
                <th>{t('description')}</th>
                <th>{t('amount')}</th>
                <th>{t('dueDate')}</th>
                <th>{t('statusState')}</th>
                <th style={{ textAlign: 'right' }}>{t('actionsCol')}</th>
              </tr>
            </thead>
            <tbody>
              {debts.map((debt) => (
                <tr
                  key={debt.id}
                  onClick={() => handleViewDebt(debt)}
                  style={{ cursor: 'pointer' }}
                >
                  <td style={{ fontWeight: 600 }}>{getContactName(debt.contact_id)}</td>
                  <td style={{ color: debt.description ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                    {debt.description || '—'}
                  </td>
                  <td
                    style={{
                      fontWeight: 700,
                      color: debt.direction === 'they_owe_me' ? 'var(--color-success)' : 'var(--color-danger)',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                      {debt.direction === 'they_owe_me' ? (
                        <ArrowUpRight size={14} style={{ color: 'var(--color-success)' }} />
                      ) : (
                        <ArrowDownLeft size={14} style={{ color: 'var(--color-danger)' }} />
                      )}
                      {debt.amount.toFixed(2)} {debt.currency}
                    </span>
                  </td>
                  <td>
                    {debt.due_date ? (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.9rem' }}>
                        <Calendar size={14} style={{ color: 'var(--text-muted)' }} />
                        {new Date(debt.due_date).toLocaleDateString()}
                      </span>
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>—</span>
                    )}
                  </td>
                  <td>
                    <span
                      className={`badge ${
                        debt.status === 'pending'
                          ? 'badge-danger'
                          : debt.status === 'partial'
                          ? 'badge-warning'
                          : 'badge-success'
                      }`}
                    >
                      {debt.status === 'pending' ? t('pendingDebts') : debt.status === 'partial' ? t('partialDebts') : t('paidDebts')}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }} onClick={(e) => e.stopPropagation()}>
                    <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                      <button
                        onClick={() => handleViewDebt(debt)}
                        className="btn btn-secondary btn-sm"
                        style={{ padding: '0.3rem 0.6rem' }}
                        title="View Payments & Details"
                      >
                        <Eye size={12} />
                      </button>
                      <button
                        onClick={(e) => handleOpenEditDebt(debt, e)}
                        className="btn btn-secondary btn-sm"
                        style={{ padding: '0.3rem 0.6rem' }}
                        title={t('editDebt')}
                      >
                        <Edit2 size={12} />
                      </button>
                      <button
                        onClick={(e) => handleDeleteDebtClick(debt.id, e)}
                        className="btn btn-danger btn-sm"
                        style={{ padding: '0.3rem 0.6rem' }}
                        title={t('deleteDebtConfirm')}
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {isDebtModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">
                {debtModalMode === 'create' ? t('recordDebt') : t('editDebt')}
              </h2>
              <button onClick={() => setIsDebtModalOpen(false)} className="modal-close">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleDebtSubmit}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {debtError && (
                  <div
                    className="error-message"
                    style={{
                      backgroundColor: 'rgba(239, 68, 68, 0.1)',
                      border: '1px solid rgba(239, 68, 68, 0.2)',
                      padding: '0.5rem 1rem',
                      borderRadius: '8px',
                      color: '#ef4444',
                    }}
                  >
                    {debtError}
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">{t('allContacts')}</label>
                  <select
                    value={contactId}
                    onChange={(e) => setContactId(e.target.value)}
                    className="form-input"
                    required
                    disabled={submittingDebt || debtModalMode === 'edit'}
                  >
                    <option value="">-- Choose Contact --</option>
                    {contacts.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">{t('direction')}</label>
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', flex: 1, padding: '0.75rem', backgroundColor: direction === 'they_owe_me' ? 'rgba(16, 185, 129, 0.08)' : 'rgba(0,0,0,0.1)', border: `1px solid ${direction === 'they_owe_me' ? 'var(--color-success)' : 'var(--glass-border)'}`, borderRadius: '8px' }}>
                      <input
                        type="radio"
                        name="direction"
                        checked={direction === 'they_owe_me'}
                        onChange={() => setDirection('they_owe_me')}
                        disabled={submittingDebt}
                      />
                      <span style={{ fontSize: '0.9rem', color: 'var(--color-success)', fontWeight: 600 }}>{t('theyOweMe')} (+)</span>
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', flex: 1, padding: '0.75rem', backgroundColor: direction === 'i_owe_them' ? 'rgba(239, 68, 68, 0.08)' : 'rgba(0,0,0,0.1)', border: `1px solid ${direction === 'i_owe_them' ? 'var(--color-danger)' : 'var(--glass-border)'}`, borderRadius: '8px' }}>
                      <input
                        type="radio"
                        name="direction"
                        checked={direction === 'i_owe_them'}
                        onChange={() => setDirection('i_owe_them')}
                        disabled={submittingDebt}
                      />
                      <span style={{ fontSize: '0.9rem', color: 'var(--color-danger)', fontWeight: 600 }}>{t('iOweThem')} (-)</span>
                    </label>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">{t('amount')}</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value ? Number(e.target.value) : '')}
                      placeholder="150.00"
                      className="form-input"
                      required
                      disabled={submittingDebt}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{t('currency')}</label>
                    <select
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value)}
                      className="form-input"
                      required
                      disabled={submittingDebt}
                    >
                      <option value="USD">USD ($)</option>
                      <option value="TJS">TJS (с.)</option>
                      <option value="RUB">RUB (₽)</option>
                      <option value="EUR">EUR (€)</option>
                    </select>
                  </div>
                </div>

                {debtModalMode === 'edit' && (
                  <div className="form-group">
                    <label className="form-label">{t('statusState')}</label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as any)}
                      className="form-input"
                      required
                      disabled={submittingDebt}
                    >
                      <option value="pending">{t('pendingDebts')}</option>
                      <option value="partial">{t('partialDebts')}</option>
                      <option value="paid">{t('paidDebts')}</option>
                    </select>
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">{t('dueDate')}</label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="form-input"
                    disabled={submittingDebt}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">{t('description')}</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="..."
                    className="form-input"
                    maxLength={1000}
                    rows={2}
                    style={{ resize: 'vertical' }}
                    disabled={submittingDebt}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => setIsDebtModalOpen(false)}
                  className="btn btn-secondary"
                  disabled={submittingDebt}
                >
                  {t('cancel')}
                </button>
                <button type="submit" className="btn btn-primary" disabled={submittingDebt}>
                  {submittingDebt ? '...' : t('saveLedger')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isDrawerOpen && selectedDebt && (
        <div className="drawer-overlay" onClick={() => setIsDrawerOpen(false)}>
          <div className="drawer-content animate-fade-in" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <h2 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Coins size={20} style={{ color: 'var(--accent-cyan)' }} />
                <span>{t('debtDetails')}</span>
              </h2>
              <button onClick={() => setIsDrawerOpen(false)} className="modal-close">
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', backgroundColor: 'rgba(255,255,255,0.01)', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{t('allContacts')}:</span>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginTop: '0.1rem' }}>
                    {getContactName(selectedDebt.contact_id)}
                  </h3>
                </div>

                <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.5rem' }}>
                  <button
                    onClick={() => handleOpenEditDebt(selectedDebt)}
                    className="btn btn-secondary btn-sm"
                    style={{ padding: '0.4rem' }}
                  >
                    <Edit2 size={12} />
                  </button>
                  <button
                    onClick={(e) => handleDeleteDebtClick(selectedDebt.id, e)}
                    className="btn btn-danger btn-sm"
                    style={{ padding: '0.4rem' }}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '0.5rem' }}>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{t('totalDebt')}:</span>
                  <p style={{ fontSize: '1.1rem', fontWeight: 700, color: selectedDebt.direction === 'they_owe_me' ? 'var(--color-success)' : 'var(--color-danger)' }}>
                    {selectedDebt.direction === 'they_owe_me' ? '+' : '-'}
                    {selectedDebt.amount.toFixed(2)} {selectedDebt.currency}
                  </p>
                </div>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{t('remaining')}:</span>
                  <p style={{ fontSize: '1.1rem', fontWeight: 700, color: remainingAmount > 0 ? 'var(--color-warning)' : 'var(--color-success)' }}>
                    {remainingAmount.toFixed(2)} {selectedDebt.currency}
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', fontSize: '0.8rem', color: 'var(--text-secondary)', borderTop: '1px dashed var(--glass-border)', paddingTop: '0.75rem', marginTop: '0.25rem' }}>
                <span>{t('statusState')}: <span className={`badge ${selectedDebt.status === 'pending' ? 'badge-danger' : selectedDebt.status === 'partial' ? 'badge-warning' : 'badge-success'}`} style={{ fontSize: '0.65rem', padding: '0.1rem 0.3rem' }}>{selectedDebt.status === 'pending' ? t('pendingDebts') : selectedDebt.status === 'partial' ? t('partialDebts') : t('paidDebts')}</span></span>
                {selectedDebt.due_date && (
                  <span>{t('dueDate')}: <span style={{ fontWeight: 500 }}>{new Date(selectedDebt.due_date).toLocaleDateString()}</span></span>
                )}
              </div>

              {selectedDebt.description && (
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontStyle: 'italic', borderTop: '1px dashed var(--glass-border)', paddingTop: '0.75rem', marginTop: '0.25rem' }}>
                  <span>{t('description')}:</span>
                  <p style={{ color: 'var(--text-primary)', marginTop: '0.1rem' }}>{selectedDebt.description}</p>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.5rem' }}>
                <h4 style={{ fontSize: '1rem', fontWeight: 600 }}>{t('paymentLogs')}</h4>
                <button
                  onClick={handleAddPaymentOpen}
                  className="btn btn-secondary btn-sm"
                  style={{ display: 'flex', gap: '0.25rem', fontSize: '0.75rem', padding: '0.25rem 0.5rem', marginLeft: 'auto' }}
                  disabled={selectedDebt.status === 'paid'}
                >
                  <PlusCircle size={12} />
                  <span>{t('addPayment')}</span>
                </button>
              </div>

              {loadingPayments ? (
                <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}>
                  <RefreshCw className="animate-spin" size={18} />
                </div>
              ) : activePayments.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontStyle: 'italic', textAlign: 'center', margin: '2rem 0' }}>
                  {t('noPayments')}
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', overflowY: 'auto', maxHeight: '35vh' }}>
                  {activePayments.map((p) => (
                    <div
                      key={p.id}
                      style={{
                        padding: '0.75rem',
                        backgroundColor: 'rgba(255,255,255,0.01)',
                        border: '1px solid var(--glass-border)',
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{p.note || 'Recorded Payment'}</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.2' }}>
                          <Clock size={12} />
                          {new Date(p.paid_at).toLocaleString()}
                        </span>
                      </div>
                      <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--color-success)', marginLeft: 'auto' }}>
                        -{p.amount.toFixed(2)} {selectedDebt.currency}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        </div>
      )}

      {isPaymentModalOpen && selectedDebt && (
        <div className="modal-overlay" style={{ zIndex: 1100 }}>
          <div className="modal-content" style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h2 className="modal-title">{t('addPayment')}</h2>
              <button onClick={() => setIsPaymentModalOpen(false)} className="modal-close">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handlePaymentSubmit}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {paymentError && (
                  <div
                    className="error-message"
                    style={{
                      backgroundColor: 'rgba(239, 68, 68, 0.1)',
                      border: '1px solid rgba(239, 68, 68, 0.2)',
                      padding: '0.5rem 1rem',
                      borderRadius: '8px',
                      color: '#ef4444',
                    }}
                  >
                    {paymentError}
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">{t('paymentAmount')} ({selectedDebt.currency})</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    max={remainingAmount}
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value ? Number(e.target.value) : '')}
                    placeholder={`Max: ${remainingAmount.toFixed(2)}`}
                    className="form-input"
                    required
                    disabled={submittingPayment}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">{t('paymentDate')}</label>
                  <input
                    type="datetime-local"
                    value={paymentDate}
                    onChange={(e) => setPaymentDate(e.target.value)}
                    className="form-input"
                    disabled={submittingPayment}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">{t('paymentNote')}</label>
                  <input
                    type="text"
                    value={paymentNote}
                    onChange={(e) => setPaymentNote(e.target.value)}
                    placeholder="..."
                    className="form-input"
                    maxLength={500}
                    disabled={submittingPayment}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => setIsPaymentModalOpen(false)}
                  className="btn btn-secondary"
                  disabled={submittingPayment}
                >
                  {t('cancel')}
                </button>
                <button type="submit" className="btn btn-primary" disabled={submittingPayment}>
                  {submittingPayment ? '...' : t('recordPayment')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {deleteConfirmOpen && debtToDelete && (
        <div className="modal-overlay" style={{ zIndex: 1100 }}>
          <div className="modal-content animate-scale-in" style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h2 className="modal-title" style={{ color: 'var(--color-danger)' }}>
                {t('confirmDelete')}
              </h2>
              <button onClick={() => setDeleteConfirmOpen(false)} className="modal-close">
                <X size={18} />
              </button>
            </div>
            <div className="modal-body">
              <p style={{ color: 'var(--text-primary)', fontSize: '0.95rem', lineHeight: '1.5' }}>
                {t('deleteDebtConfirm')}{' '}
                <strong style={{ color: 'var(--accent-cyan)' }}>
                  ({debtToDelete.contactName}: {debtToDelete.amountStr})
                </strong>
              </p>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                onClick={() => setDeleteConfirmOpen(false)}
                className="btn btn-secondary"
              >
                {t('cancel')}
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteDebt}
                className="btn btn-danger"
              >
                {t('delete')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default Debts;
