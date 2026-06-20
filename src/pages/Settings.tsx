import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import { axiosRequest } from '../services/axiosRequest';
import { User, LogOut, Activity, Save } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Settings: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const updateUser = useAuthStore((s) => s.updateUser);
  const logout = useAuthStore((s) => s.logout);
  const { showToast } = useToast();
  const { t } = useLanguage();
  const navigate = useNavigate();
  
  const [name, setName] = useState(user?.name || '');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [healthStatus, setHealthStatus] = useState<string>('checking...');
  const [healthTime, setHealthTime] = useState<string>('');
  const [latency, setLatency] = useState<number | null>(null);

  useEffect(() => {
    if (user) {
      setName(user.name);
    }
  }, [user]);

  const checkSystemHealth = async () => {
    const start = Date.now();
    try {
      const res: any = await axiosRequest.get('/health');
      const end = Date.now();
      setLatency(end - start);
      setHealthStatus(res.status || 'ok');
      setHealthTime(res.time ? new Date(res.time).toLocaleString() : 'N/A');
      showToast('Состояние системы обновлено', 'info');
    } catch (err) {
      setHealthStatus('unreachable');
      setLatency(null);
      showToast('Ошибка связи с сервером', 'error');
    }
  };

  useEffect(() => {
    checkSystemHealth();
  }, []);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess(false);
    setErrorMsg(null);

    if (!name.trim()) {
      setErrorMsg('Name cannot be empty');
      showToast('Имя не может быть пустым', 'error');
      return;
    }

    setLoading(true);
    try {
      await updateUser(name);
      setSuccess(true);
      showToast('Профиль успешно обновлен!', 'success');
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update settings');
      showToast(err.message || 'Ошибка обновления профиля', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t('settings')}</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
            {t('settingsDesc')}
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="glass-card-header">
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <User size={20} className="kpi-net-positive" />
              <span>{t('userProfile')}</span>
            </h2>
          </div>

          <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {success && (
              <div
                className="badge badge-success"
                style={{ width: '100%', justifyContent: 'center', padding: '0.5rem', borderRadius: '8px' }}
              >
                Profile updated successfully!
              </div>
            )}

            {errorMsg && (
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
                {errorMsg}
              </div>
            )}

            <div className="form-group">
              <label className="form-label">{t('fullName')}</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="form-input"
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label className="form-label">{t('email')} (Immutable)</label>
              <input
                type="text"
                value={user?.email || ''}
                className="form-input"
                disabled
                style={{ opacity: 0.5 }}
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading} style={{ alignSelf: 'flex-start' }}>
              <Save size={16} />
              <span>{loading ? '...' : t('saveChanges')}</span>
            </button>
          </form>
        </div>

        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="glass-card-header">
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Activity size={20} style={{ color: 'var(--accent-cyan)' }} />
              <span>{t('systemHealth')}</span>
            </h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
              <span style={{ color: 'var(--text-secondary)' }}>{t('serviceStatus')}:</span>
              <span
                className={`badge ${
                  healthStatus === 'ok' ? 'badge-success' : 'badge-danger'
                }`}
                style={{ marginLeft: 'auto' }}
              >
                {healthStatus.toUpperCase()}
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
              <span style={{ color: 'var(--text-secondary)' }}>{t('serverTime')}:</span>
              <span style={{ marginLeft: 'auto', fontSize: '0.9rem', fontWeight: 500 }}>
                {healthTime || 'unreachable'}
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
              <span style={{ color: 'var(--text-secondary)' }}>{t('latency')}:</span>
              <span style={{ marginLeft: 'auto', fontSize: '0.9rem', fontWeight: 500 }}>
                {latency !== null ? `${latency} ms` : 'N/A'}
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
              <span style={{ color: 'var(--text-secondary)' }}>API Endpoint:</span>
              <span style={{ marginLeft: 'auto', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {import.meta.env.VITE_API_BASE_URL || 'https://debt-ggcq.onrender.com'}
              </span>
            </div>

            <button
              onClick={checkSystemHealth}
              className="btn btn-secondary btn-sm"
              style={{ marginTop: '0.5rem', alignSelf: 'flex-start' }}
            >
              {t('checkHealthAgain')}
            </button>
          </div>
        </div>
      </div>

      <div className="glass-card" style={{ border: '1px solid rgba(239, 68, 68, 0.2)', backgroundColor: 'rgba(239, 68, 68, 0.02)' }}>
        <h3 style={{ color: 'var(--color-danger)', fontSize: '1.1rem', fontWeight: 600, marginBottom: '0.5rem' }}>
          {t('dangerZone')}
        </h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
          {t('dangerDesc')}
        </p>
        <button onClick={handleLogout} className="btn btn-danger">
          <LogOut size={16} />
          <span>{t('logout')}</span>
        </button>
      </div>
    </div>
  );
};
export default Settings;
