import React, { useState, useEffect } from 'react';
import { useContactStore } from '../store/contactStore';
import type { Contact } from '../store/contactStore';
import { useFolderStore } from '../store/folderStore';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import {
  Users,
  Plus,
  Edit2,
  Trash2,
  X,
  Phone,
  Mail,
  FileText,
  RefreshCw,
  Eye
} from 'lucide-react';

export const Contacts: React.FC = () => {
  const fetchContacts = useContactStore((s) => s.fetchContacts);
  const contacts = useContactStore((s) => s.contacts);
  const createContact = useContactStore((s) => s.createContact);
  const updateContact = useContactStore((s) => s.updateContact);
  const deleteContact = useContactStore((s) => s.deleteContact);
  const fetchContactDebts = useContactStore((s) => s.fetchContactDebts);
  const storeContactDebts = useContactStore((s) => s.contactDebts);
  const loading = useContactStore((s) => s.isLoading);
  const loadingDebts = useContactStore((s) => s.isLoadingDebts);
  const error = useContactStore((s) => s.error);

  const fetchFolders = useFolderStore((s) => s.fetchFolders);
  const folders = useFolderStore((s) => s.folders);

  const { showToast } = useToast();
  const { t } = useLanguage();

  const [selectedFolderFilter, setSelectedFolderFilter] = useState<string>('all');
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [currentContact, setCurrentContact] = useState<Contact | null>(null);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');
  const [folderId, setFolderId] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [contactToDelete, setContactToDelete] = useState<{ id: string; name: string } | null>(null);

  useEffect(() => {
    fetchFolders();
    fetchContacts();
  }, []);

  const handleFolderFilterChange = (val: string) => {
    setSelectedFolderFilter(val);
    fetchContacts(val);
  };

  const openCreateModal = () => {
    setModalMode('create');
    setName('');
    setPhone('');
    setEmail('');
    setNote('');
    setFolderId('');
    setValidationError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (contact: Contact, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setModalMode('edit');
    setCurrentContact(contact);
    setName(contact.name);
    setPhone(contact.phone || '');
    setEmail(contact.email || '');
    setNote(contact.note || '');
    setFolderId(contact.folder_id || '');
    setValidationError(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!name.trim()) {
      setValidationError('Name is required');
      showToast('Имя контакта не может быть пустым', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const payload: any = {
        name,
      };
      if (phone.trim()) payload.phone = phone.trim();
      if (email.trim()) payload.email = email.trim();
      if (note.trim()) payload.note = note.trim();
      payload.folder_id = folderId.trim() ? folderId : null;

      if (modalMode === 'create') {
        await createContact(payload);
        showToast(`Контакт "${name}" успешно создан!`, 'success');
      } else if (modalMode === 'edit' && currentContact) {
        const updated = await updateContact(currentContact.id, payload);
        if (selectedContact?.id === currentContact.id) {
          setSelectedContact(updated);
        }
        showToast('Данные контакта успешно обновлены!', 'success');
      }
      setIsModalOpen(false);
    } catch (err: any) {
      setValidationError(err.message || 'Failed to save contact');
      showToast(err.message || 'Ошибка сохранения контакта', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteClick = (id: string, contactName: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setContactToDelete({ id, name: contactName });
    setDeleteConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!contactToDelete) return;
    const { id, name } = contactToDelete;
    setDeleteConfirmOpen(false);
    setContactToDelete(null);

    try {
      await deleteContact(id);
      if (selectedContact?.id === id) {
        setIsDrawerOpen(false);
        setSelectedContact(null);
      }
      showToast(`Контакт "${name}" успешно удален!`, 'success');
    } catch (err: any) {
      showToast(err.message || 'Ошибка удаления контакта', 'error');
    }
  };

  const handleViewContact = async (contact: Contact) => {
    setSelectedContact(contact);
    setIsDrawerOpen(true);
    try {
      await fetchContactDebts(contact.id);
    } catch (err) {
      console.error(err);
    }
  };

  const getFolderName = (fId: string | null) => {
    if (!fId) return null;
    const f = folders.find((folder) => folder.id === fId);
    return f ? { name: f.name, color: f.color } : null;
  };

  const contactDebts = selectedContact ? storeContactDebts[selectedContact.id] || [] : [];

  const calculateContactTotals = () => {
    let theyOwe = 0;
    let iOwe = 0;
    contactDebts.forEach((d) => {
      if (d.status !== 'paid') {
        if (d.direction === 'they_owe_me') {
          theyOwe += d.amount;
        } else {
          iOwe += d.amount;
        }
      }
    });
    return { theyOwe, iOwe, balance: theyOwe - iOwe };
  };

  const { balance } = calculateContactTotals();

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t('contacts')}</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
            {t('contactsDesc')}
          </p>
        </div>
        <button onClick={openCreateModal} className="btn btn-primary">
          <Plus size={16} />
          <span>{t('addContact')}</span>
        </button>
      </div>

      <div className="filters-bar">
        <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{t('filterByFolder')}</span>
        <select
          value={selectedFolderFilter}
          onChange={(e) => handleFolderFilterChange(e.target.value)}
          className="filter-select"
        >
          <option value="all">{t('allFolders')}</option>
          <option value="none">{t('uncategorized')}</option>
          {folders.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name}
            </option>
          ))}
        </select>
        <button onClick={() => fetchContacts(selectedFolderFilter)} className="btn btn-secondary btn-sm" style={{ marginLeft: 'auto' }}>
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
          <button onClick={() => fetchContacts(selectedFolderFilter)} className="btn btn-secondary btn-sm">
            Retry
          </button>
        </div>
      ) : contacts.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '4rem 2rem', color: 'var(--text-secondary)' }}>
          <Users size={48} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
          <h3 style={{ marginBottom: '0.5rem', fontWeight: 600 }}>{t('noContacts')}</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            {t('noContactsDesc')}
          </p>
          <button onClick={openCreateModal} className="btn btn-primary">
            {t('addFirstContact')}
          </button>
        </div>
      ) : (
        <div className="glass-card table-container">
          <table className="table">
            <thead>
              <tr>
                <th>{t('nameCol')}</th>
                <th>{t('folderCol')}</th>
                <th>{t('phoneCol')}</th>
                <th>{t('emailCol')}</th>
                <th style={{ textAlign: 'right' }}>{t('actionsCol')}</th>
              </tr>
            </thead>
            <tbody>
              {contacts.map((contact) => {
                const folderInfo = getFolderName(contact.folder_id);
                return (
                  <tr
                    key={contact.id}
                    onClick={() => handleViewContact(contact)}
                    style={{ cursor: 'pointer' }}
                  >
                    <td style={{ fontWeight: 600 }}>{contact.name}</td>
                    <td>
                      {folderInfo ? (
                        <span
                          className="badge"
                          style={{
                            backgroundColor: `${folderInfo.color}15`,
                            color: folderInfo.color || 'var(--text-primary)',
                            border: `1px solid ${folderInfo.color}30`,
                          }}
                        >
                          {folderInfo.name}
                        </span>
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>—</span>
                      )}
                    </td>
                    <td>{contact.phone || <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>—</span>}</td>
                    <td>{contact.email || <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>—</span>}</td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleViewContact(contact);
                          }}
                          className="btn btn-secondary btn-sm"
                          style={{ padding: '0.3rem 0.6rem' }}
                          title="View Profile Details"
                        >
                          <Eye size={12} />
                        </button>
                        <button
                          onClick={(e) => openEditModal(contact, e)}
                          className="btn btn-secondary btn-sm"
                          style={{ padding: '0.3rem 0.6rem' }}
                          title={t('editContact')}
                        >
                          <Edit2 size={12} />
                        </button>
                        <button
                          onClick={(e) => handleDeleteClick(contact.id, contact.name, e)}
                          className="btn btn-danger btn-sm"
                          style={{ padding: '0.3rem 0.6rem' }}
                          title={t('deleteContactConfirm')}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">
                {modalMode === 'create' ? t('addContact') : t('editContact')}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="modal-close">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {validationError && (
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
                    {validationError}
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">{t('fullName')}</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="John Smith"
                    className="form-input"
                    maxLength={120}
                    required
                    disabled={submitting}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">{t('folderCol')}</label>
                  <select
                    value={folderId}
                    onChange={(e) => setFolderId(e.target.value)}
                    className="form-input"
                    disabled={submitting}
                  >
                    <option value="">{t('uncategorized')}</option>
                    {folders.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">{t('phoneOpt')}</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+992 900 000 000"
                    className="form-input"
                    maxLength={40}
                    disabled={submitting}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">{t('emailOpt')}</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="john@example.com"
                    className="form-input"
                    disabled={submitting}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">{t('notesOpt')}</label>
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="..."
                    className="form-input"
                    maxLength={1000}
                    rows={3}
                    style={{ resize: 'vertical' }}
                    disabled={submitting}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn btn-secondary"
                  disabled={submitting}
                >
                  {t('cancel')}
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? '...' : t('saveContact')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isDrawerOpen && selectedContact && (
        <div className="drawer-overlay" onClick={() => setIsDrawerOpen(false)}>
          <div className="drawer-content animate-fade-in" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <h2 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Users size={20} style={{ color: 'var(--accent-cyan)' }} />
                <span>{t('contactDetails')}</span>
              </h2>
              <button onClick={() => setIsDrawerOpen(false)} className="modal-close">
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', backgroundColor: 'rgba(255,255,255,0.01)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{selectedContact.name}</h3>
                  {getFolderName(selectedContact.folder_id) && (
                    <span
                      className="badge"
                      style={{
                        marginTop: '0.25rem',
                        backgroundColor: `${getFolderName(selectedContact.folder_id)?.color}15`,
                        color: getFolderName(selectedContact.folder_id)?.color || 'var(--text-primary)',
                        border: `1px solid ${getFolderName(selectedContact.folder_id)?.color}30`,
                      }}
                    >
                      {getFolderName(selectedContact.folder_id)?.name}
                    </span>
                  )}
                </div>
                
                <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.5rem' }}>
                  <button
                    onClick={() => openEditModal(selectedContact)}
                    className="btn btn-secondary btn-sm"
                    style={{ padding: '0.4rem' }}
                  >
                    <Edit2 size={12} />
                  </button>
                  <button
                    onClick={(e) => handleDeleteClick(selectedContact.id, selectedContact.name, e)}
                    className="btn btn-danger btn-sm"
                    style={{ padding: '0.4rem' }}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                {selectedContact.phone && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Phone size={14} />
                    <span>{selectedContact.phone}</span>
                  </div>
                )}
                {selectedContact.email && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Mail size={14} />
                    <span>{selectedContact.email}</span>
                  </div>
                )}
                {selectedContact.note && (
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', marginTop: '0.5rem', borderTop: '1px dashed var(--glass-border)', paddingTop: '0.5rem' }}>
                    <FileText size={14} style={{ marginTop: '2px' }} />
                    <p style={{ fontSize: '0.85rem', fontStyle: 'italic', lineHeight: '1.4' }}>{selectedContact.note}</p>
                  </div>
                )}
              </div>
            </div>
    
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="glass-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{t('netBalance')}</span>
                <span
                  style={{
                    fontSize: '1.25rem',
                    fontWeight: 700,
                    color: balance >= 0 ? 'var(--color-success)' : 'var(--color-danger)',
                  }}
                >
                  {balance >= 0 ? '+' : ''}
                  {balance.toFixed(2)} USD
                </span>
              </div>
              <div className="glass-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{t('activeDebtsCount')}</span>
                <span style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                  {contactDebts.filter((d) => d.status !== 'paid').length} / {contactDebts.length}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', flex: 1 }}>
              <h4 style={{ fontSize: '1rem', fontWeight: 600, borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.5rem' }}>
                {t('debtsHistory')}
              </h4>

              {loadingDebts ? (
                <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}>
                  <RefreshCw className="animate-spin" size={18} />
                </div>
              ) : contactDebts.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontStyle: 'italic', textAlign: 'center', margin: '2rem 0' }}>
                  {t('noDebtsContact')}
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', overflowY: 'auto', maxHeight: '40vh' }}>
                  {contactDebts.map((debt) => (
                    <div
                      key={debt.id}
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
                        <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{debt.description || 'No description'}</span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                          Due: {debt.due_date ? new Date(debt.due_date).toLocaleDateString() : 'No date'}
                        </span>
                      </div>
                      <div style={{ marginLeft: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.25rem' }}>
                        <span
                          style={{
                            fontSize: '0.9rem',
                            fontWeight: 700,
                            color: debt.direction === 'they_owe_me' ? 'var(--color-success)' : 'var(--color-danger)',
                          }}
                        >
                          {debt.direction === 'they_owe_me' ? '+' : '-'}
                          {debt.amount.toFixed(2)} {debt.currency}
                        </span>
                        <span
                          className={`badge ${
                            debt.status === 'pending'
                              ? 'badge-danger'
                              : debt.status === 'partial'
                              ? 'badge-warning'
                              : 'badge-success'
                          }`}
                          style={{ fontSize: '0.6rem', padding: '0.1rem 0.3rem' }}
                        >
                          {debt.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {deleteConfirmOpen && contactToDelete && (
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
                {t('deleteContactConfirm')} <strong style={{ color: 'var(--accent-cyan)' }}>"{contactToDelete.name}"</strong>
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
                onClick={handleConfirmDelete}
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
export default Contacts;
