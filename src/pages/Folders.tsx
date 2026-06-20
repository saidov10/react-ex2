import React, { useState, useEffect } from 'react';
import { useFolderStore } from '../store/folderStore';
import type { Folder } from '../store/folderStore';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import { FolderClosed, Plus, Edit2, Trash2, X, RefreshCw, Info } from 'lucide-react';

const PRESET_COLORS = [
  '#3b82f6',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#8b5cf6',
  '#ec4899',
  '#06b6d4',
];

export const Folders: React.FC = () => {
  const fetchFolders = useFolderStore((s) => s.fetchFolders);
  const folders = useFolderStore((s) => s.folders);
  const createFolder = useFolderStore((s) => s.createFolder);
  const updateFolder = useFolderStore((s) => s.updateFolder);
  const deleteFolder = useFolderStore((s) => s.deleteFolder);
  const loading = useFolderStore((s) => s.isLoading);
  const error = useFolderStore((s) => s.error);

  const { showToast } = useToast();
  const { t } = useLanguage();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [currentFolder, setCurrentFolder] = useState<Folder | null>(null);
  
  const [name, setName] = useState('');
  const [color, setColor] = useState(PRESET_COLORS[0]);
  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [folderToDelete, setFolderToDelete] = useState<{ id: string; name: string } | null>(null);

  useEffect(() => {
    fetchFolders();
  }, []);

  const openCreateModal = () => {
    setModalMode('create');
    setName('');
    setColor(PRESET_COLORS[0]);
    setValidationError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (folder: Folder) => {
    setModalMode('edit');
    setCurrentFolder(folder);
    setName(folder.name);
    setColor(folder.color || PRESET_COLORS[0]);
    setValidationError(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!name.trim()) {
      setValidationError('Folder name is required');
      showToast('Имя папки не может быть пустым', 'error');
      return;
    }

    setSubmitting(true);
    try {
      if (modalMode === 'create') {
        await createFolder({ name, color });
        showToast(`Папка "${name}" создана успешно!`, 'success');
      } else if (modalMode === 'edit' && currentFolder) {
        await updateFolder(currentFolder.id, { name, color });
        showToast('Папка успешно сохранена!', 'success');
      }
      setIsModalOpen(false);
    } catch (err: any) {
      setValidationError(err.message || 'Failed to save folder');
      showToast(err.message || 'Ошибка сохранения папки', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteClick = (id: string, folderName: string) => {
    setFolderToDelete({ id, name: folderName });
    setDeleteConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!folderToDelete) return;
    const { id, name: fName } = folderToDelete;
    setDeleteConfirmOpen(false);
    setFolderToDelete(null);

    try {
      await deleteFolder(id);
      showToast(`Папка "${fName}" успешно удалена!`, 'success');
    } catch (err: any) {
      showToast(err.message || 'Ошибка удаления папки', 'error');
    }
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t('folders')}</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
            {t('foldersDesc')}
          </p>
        </div>
        <button onClick={openCreateModal} className="btn btn-primary">
          <Plus size={16} />
          <span>{t('newFolder')}</span>
        </button>
      </div>

      {loading ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '30vh' }}>
          <RefreshCw className="animate-spin" size={24} style={{ color: 'var(--accent-cyan)' }} />
        </div>
      ) : error ? (
        <div className="glass-card" style={{ border: '1px solid rgba(239, 68, 68, 0.2)', padding: '2rem', textAlign: 'center' }}>
          <p style={{ color: 'var(--color-danger)', marginBottom: '1rem' }}>{error}</p>
          <button onClick={fetchFolders} className="btn btn-secondary btn-sm">
            Retry
          </button>
        </div>
      ) : folders.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '4rem 2rem', color: 'var(--text-secondary)' }}>
          <FolderClosed size={48} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
          <h3 style={{ marginBottom: '0.5rem', fontWeight: 600 }}>{t('noFolders')}</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            {t('noFoldersDesc')}
          </p>
          <button onClick={openCreateModal} className="btn btn-primary">
            {t('createFirstFolder')}
          </button>
        </div>
      ) : (
        <div className="card-grid">
          {folders.map((folder) => (
            <div
              key={folder.id}
              className="glass-card animate-scale-in"
              style={{
                borderTop: `4px solid ${folder.color || 'var(--glass-border)'}`,
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'between', alignItems: 'center', width: '100%' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
                  <FolderClosed size={18} style={{ color: folder.color || 'var(--text-muted)' }} />
                  {folder.name}
                </span>

                <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.25rem' }}>
                  <button
                    onClick={() => openEditModal(folder)}
                    className="modal-close"
                    title={t('editFolder')}
                    style={{ padding: '4px' }}
                  >
                    <Edit2 size={14} />
                  </button>
                  <button
                    onClick={() => handleDeleteClick(folder.id, folder.name)}
                    className="modal-close"
                    title={t('deleteFolderConfirm')}
                    style={{ padding: '4px', color: 'var(--color-danger)' }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <Info size={12} />
                <span>Created: {new Date(folder.created_at).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">
                {modalMode === 'create' ? t('newFolder') : t('editFolder')}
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
                  <label className="form-label">{t('folderName')}</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Family, Business"
                    className="form-input"
                    maxLength={120}
                    required
                    disabled={submitting}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">{t('themeColor')}</label>
                  <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '0.25rem' }}>
                    {PRESET_COLORS.map((c) => (
                      <div
                        key={c}
                        className={`color-option ${color === c ? 'selected' : ''}`}
                        style={{ backgroundColor: c }}
                        onClick={() => setColor(c)}
                      />
                    ))}
                  </div>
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
                  {submitting ? '...' : t('saveFolder')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {deleteConfirmOpen && folderToDelete && (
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
                {t('deleteFolderConfirm')} <strong style={{ color: 'var(--accent-cyan)' }}>"{folderToDelete.name}"</strong>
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
export default Folders;
