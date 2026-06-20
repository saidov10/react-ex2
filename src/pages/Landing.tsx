import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { Logo } from '../components/Logo';
import {
  Coins,
  Users,
  ChevronRight,
  TrendingUp,
  Star,
  Check,
  Plus,
  HelpCircle,
  Award,
  Sparkles,
  ArrowRight,
  Globe,
  Sun,
  Moon
} from 'lucide-react';

interface TiltCardProps {
  children: React.ReactNode;
  style?: React.CSSProperties;
  className?: string;
}

const TiltCard: React.FC<TiltCardProps> = ({ children, style, className }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, scale: 1 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const card = cardRef.current;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    const rotateX = -(y / (rect.height / 2)) * 8;
    const rotateY = (x / (rect.width / 2)) * 8;
    setTilt({ rotateX, rotateY, scale: 1.02 });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0, scale: 1 });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={className}
      style={{
        ...style,
        transform: `perspective(800px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) scale3d(${tilt.scale}, ${tilt.scale}, 1)`,
        transition: 'transform 0.1s cubic-bezier(0.25, 1, 0.5, 1), border-color 0.25s ease, box-shadow 0.25s ease',
      }}
    >
      {children}
    </div>
  );
};

interface Coin3DProps {
  symbol: string;
  color: string;
}

const Coin3D: React.FC<Coin3DProps> = ({ symbol, color }) => {
  const [spinSpeed, setSpinSpeed] = useState(8);
  const [clicked, setClicked] = useState(false);

  const handleClick = () => {
    setSpinSpeed(1);
    setClicked(true);
    setTimeout(() => {
      setSpinSpeed(8);
      setClicked(false);
    }, 1500);
  };

  return (
    <div
      onClick={handleClick}
      className={`coin-scene ${clicked ? 'pulse-active' : ''}`}
    >
      <div
        className="coin"
        style={{
          width: '100%',
          height: '100%',
          position: 'relative',
          transformStyle: 'preserve-3d',
          animation: `spinCoin ${spinSpeed}s linear infinite`,
        }}
      >
        {/* Coin front */}
        <div
          className="coin-face"
          style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            borderRadius: '50%',
            backfaceVisibility: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 900,
            border: `3px solid ${color}`,
            background: `radial-gradient(circle, #fff3cc 0%, ${color} 70%, #997a00 100%)`,
            color: '#4d3d00',
            boxShadow: `0 0 20px ${color}55, inset 0 0 10px rgba(0,0,0,0.2)`,
            textShadow: '0 1px 1px rgba(255,255,255,0.6)',
          }}
        >
          {symbol}
        </div>
        {/* Coin back */}
        <div
          className="coin-face"
          style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            borderRadius: '50%',
            backfaceVisibility: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 900,
            border: `3px solid ${color}`,
            background: `radial-gradient(circle, #fff3cc 0%, ${color} 70%, #997a00 100%)`,
            color: '#4d3d00',
            transform: 'rotateY(180deg)',
            boxShadow: `0 0 20px ${color}55, inset 0 0 10px rgba(0,0,0,0.2)`,
            textShadow: '0 1px 1px rgba(255,255,255,0.6)',
          }}
        >
          Adl
        </div>
      </div>
    </div>
  );
};

export const Landing: React.FC = () => {
  const { isAuthenticated } = useAuthStore();
  const { language, setLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();

  const [langOpen, setLangOpen] = useState(false);

  const isRu = language === 'RU';
  const isTj = language === 'TJ';

  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(event.target as Node)) {
        setLangOpen(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, []);

  // 3D Card tilt effect for Hero mockup
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, scale: 1 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const card = cardRef.current;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    const rotateX = -(y / (rect.height / 2)) * 12;
    const rotateY = (x / (rect.width / 2)) * 12;
    setTilt({ rotateX, rotateY, scale: 1.03 });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0, scale: 1 });
  };

  // Interactive Calculator State
  const [calcDebt, setCalcDebt] = useState<number>(5000);
  const [calcPayment, setCalcPayment] = useState<number>(2000);
  const [calcCurrency, setCalcCurrency] = useState<string>('USD');

  const calcRemaining = Math.max(0, calcDebt - calcPayment);
  const calcPercent = Math.min(100, Math.round((calcPayment / calcDebt) * 100));
  const calcStatus = calcRemaining === 0 ? 'paid' : calcPayment > 0 ? 'partial' : 'pending';

  // Billing interval toggle
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'yearly'>('monthly');

  // FAQ Expand state
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setExpandedFaq(expandedFaq === index ? null : index);
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--bg-primary)',
        color: 'var(--text-primary)',
        fontFamily: 'var(--font-display)',
        transition: 'background-color var(--transition-normal), color var(--transition-normal)',
        overflowX: 'hidden',
        position: 'relative',
      }}
    >
      {/* CSS Styles injection for smooth custom animations and responsive layouts */}
      <style>{`
        @keyframes scrollGrid {
          0% { background-position: 0 0; }
          100% { background-position: 0 40px; }
        }
        @keyframes pulseGlow {
          0%, 100% { opacity: 0.4; transform: scale(1); }
          50% { opacity: 0.6; transform: scale(1.15); }
        }
        @keyframes floatEffect {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-15px); }
        }
        .perspective-grid-bg {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 750px;
          background-image: 
            linear-gradient(rgba(0, 242, 254, 0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0, 242, 254, 0.05) 1px, transparent 1px);
          background-size: 40px 40px;
          background-position: center;
          transform-origin: top center;
          transform: perspective(600px) rotateX(65deg) translateY(-200px) translateZ(-50px);
          animation: scrollGrid 6s linear infinite;
          mask-image: linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 100%);
          -webkit-mask-image: linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 100%);
          pointer-events: none;
          z-index: 1;
        }
        .neon-orb-1 {
          position: absolute;
          width: 350px;
          height: 350px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(0, 242, 254, 0.2) 0%, transparent 70%);
          top: -100px;
          left: -50px;
          animation: pulseGlow 10s ease-in-out infinite;
          pointer-events: none;
          z-index: 2;
        }
        .neon-orb-2 {
          position: absolute;
          width: 450px;
          height: 450px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(112, 0, 255, 0.15) 0%, transparent 70%);
          top: 200px;
          right: -100px;
          animation: pulseGlow 14s ease-in-out infinite alternate;
          pointer-events: none;
          z-index: 2;
        }
        @keyframes rotateCube {
          0% { transform: rotateX(0deg) rotateY(0deg) rotateZ(0deg); }
          100% { transform: rotateX(360deg) rotateY(720deg) rotateZ(360deg); }
        }
        .scene3d {
          width: 120px;
          height: 120px;
          perspective: 600px;
          display: block;
          position: absolute;
          pointer-events: none;
          z-index: 2;
        }
        .cube3d {
          width: 100%;
          height: 100%;
          position: relative;
          transform-style: preserve-3d;
          animation: rotateCube 20s linear infinite;
        }
        .face3d {
          position: absolute;
          width: 80px;
          height: 80px;
          background: rgba(0, 242, 254, 0.02);
          border: 1px solid rgba(0, 242, 254, 0.25);
          box-shadow: 0 0 10px rgba(0, 242, 254, 0.1), inset 0 0 5px rgba(0, 242, 254, 0.05);
          border-radius: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 11px;
          font-weight: 800;
          color: var(--accent-cyan);
          text-shadow: 0 0 4px rgba(0, 242, 254, 0.4);
        }
        .face3d-front  { transform: rotateY(0deg) translateZ(40px); }
        .face3d-back   { transform: rotateY(180deg) translateZ(40px); }
        .face3d-left   { transform: rotateY(-90deg) translateZ(40px); }
        .face3d-right  { transform: rotateY(90deg) translateZ(40px); }
        .face3d-top    { transform: rotateX(90deg) translateZ(40px); }
        .face3d-bottom { transform: rotateX(-90deg) translateZ(40px); }

        .float-fast {
          animation: floatEffect 5s ease-in-out infinite;
        }

        /* 3D Coin CSS Engine */
        @keyframes spinCoin {
          0% { transform: rotateY(0deg) rotateX(12deg); }
          100% { transform: rotateY(360deg) rotateX(12deg); }
        }
        @keyframes coinGlow {
          0%, 100% { filter: drop-shadow(0 0 8px rgba(250, 204, 21, 0.4)); }
          50% { filter: drop-shadow(0 0 20px rgba(250, 204, 21, 0.8)); }
        }
        .coin-scene {
          --coin-size: 90px;
          width: var(--coin-size);
          height: var(--coin-size);
          perspective: 600px;
          cursor: pointer;
          display: inline-block;
          filter: drop-shadow(0 10px 15px rgba(0,0,0,0.35));
          transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }
        .coin-face {
          font-size: calc(var(--coin-size) * 0.26);
        }
        .coin-scene:hover {
          transform: scale(1.15) translateY(-5px);
        }
        .pulse-active {
          animation: coinGlow 0.3s ease-in-out 3;
        }

        /* Responsive Grid & Text Classes */
        .header-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 1.5rem 2rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          position: relative;
          z-index: 10;
        }
        .hero-grid {
          display: grid;
          grid-template-columns: 1.1fr 0.9fr;
          gap: 4rem;
          align-items: center;
        }
        .hero-content {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }
        .hero-title {
          font-size: 4.2rem;
          font-weight: 800;
          line-height: 1.1;
          letter-spacing: -1.5px;
          transition: font-size 0.3s ease;
        }
        .hero-desc {
          color: var(--text-secondary);
          font-size: 1.25rem;
          line-height: 1.6;
          max-width: 580px;
        }
        .hero-buttons {
          display: flex;
          gap: 1rem;
          margin-top: 1rem;
          flex-wrap: wrap;
        }
        .calc-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 4rem;
          align-items: center;
        }
        .section-title {
          font-size: 2.5rem;
          font-weight: 800;
          line-height: 1.2;
          margin-bottom: 1.5rem;
          transition: font-size 0.3s ease;
        }
        .pricing-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
          gap: 2.5rem;
          align-items: stretch;
        }
        .why-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 2.5rem;
        }
        .testimonials-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(310px, 1fr));
          gap: 2.5rem;
        }
        .vault-coins-container {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 4rem;
          flex-wrap: wrap;
        }
        
        /* Mobile Breakpoints */
        @media (max-width: 1024px) {
          .hero-grid {
            grid-template-columns: 1fr;
            gap: 3.5rem;
          }
          .hero-content {
            align-items: center;
            text-align: center;
          }
          .hero-desc {
            margin: 0 auto;
          }
          .hero-buttons {
            justify-content: center;
          }
          .calc-grid {
            grid-template-columns: 1fr;
            gap: 3rem;
          }
          .scene3d {
            display: none !important; /* Hide floating cubes on intermediate/mobile screens to ensure layout fit */
          }
        }
        
        @media (max-width: 768px) {
          .hero-title {
            font-size: 2.8rem;
          }
          .section-title {
            font-size: 2rem;
          }
          .header-container {
            padding: 1rem;
          }
          .header-title-text {
            display: none !important; /* Hide label, keep visual logo icon for clean mobile headers */
          }
          .cta-card {
            padding: 3rem 1.5rem !important;
          }
          .cta-title {
            font-size: 1.8rem !important;
          }
          .cta-buttons {
            flex-direction: column;
            width: 100%;
            gap: 0.75rem;
          }
          .cta-buttons > a, .cta-buttons > button {
            width: 100%;
            justify-content: center;
          }
          .hero-buttons > a, .hero-buttons > button {
            width: 100%;
            justify-content: center;
          }
        }
        
        @media (max-width: 480px) {
          .hero-title {
            font-size: 2.2rem;
          }
          .hero-desc {
            font-size: 1.1rem;
          }
          .pricing-grid, .why-grid, .testimonials-grid {
            grid-template-columns: 1fr;
          }
          .vault-coins-container {
            gap: 2rem !important;
          }
          .coin-scene {
            --coin-size: 70px !important;
          }
        }
      `}</style>

      {/* Futuristic Background Elements */}
      <div className="perspective-grid-bg" />
      <div className="neon-orb-1" />
      <div className="neon-orb-2" />

      {/* Header bar */}
      <header className="header-container">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Logo size={38} />
          <span 
            className="header-title-text"
            style={{ 
              fontSize: '1.5rem', 
              fontWeight: 800, 
              letterSpacing: '0.5px', 
              background: theme === 'dark' 
                ? 'linear-gradient(135deg, #fff 60%, var(--accent-cyan) 100%)' 
                : 'linear-gradient(135deg, #111827 60%, var(--accent-cyan) 100%)', 
              WebkitBackgroundClip: 'text', 
              WebkitTextFillColor: 'transparent' 
            }}
          >
            Adl 5:8
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="icon-button"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            style={{
              border: '1px solid var(--glass-border)',
              borderRadius: '10px',
              width: '38px',
              height: '38px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'rgba(255, 255, 255, 0.02)',
              cursor: 'pointer',
              color: 'var(--text-primary)',
            }}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* Language Selector */}
          <div ref={langRef} style={{ position: 'relative' }}>
            <button
              onClick={() => setLangOpen(!langOpen)}
              className="icon-button"
              title="Select Language"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                border: '1px solid var(--glass-border)',
                borderRadius: '10px',
                padding: '0 0.75rem',
                height: '38px',
                backgroundColor: 'rgba(255, 255, 255, 0.02)',
                cursor: 'pointer',
                color: 'var(--text-primary)',
              }}
            >
              <Globe size={16} />
              <span style={{ fontSize: '0.85rem', fontWeight: 700, marginLeft: '2px' }}>{language}</span>
            </button>

            {langOpen && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="glass-card animate-scale-in"
                style={{
                  position: 'absolute',
                  right: 0,
                  top: '46px',
                  padding: '0.35rem',
                  minWidth: '130px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.2rem',
                  zIndex: 999,
                  boxShadow: 'var(--shadow-lg)',
                  border: '1px solid var(--glass-border)',
                  backgroundColor: 'var(--bg-secondary)',
                }}
              >
                {(['TJ', 'RU', 'EN'] as const).map((lang) => (
                  <button
                    key={lang}
                    onClick={() => {
                      setLanguage(lang);
                      setLangOpen(false);
                    }}
                    className="dropdown-item"
                    style={{
                      background: language === lang ? 'linear-gradient(135deg, rgba(0, 242, 254, 0.12), rgba(112, 0, 255, 0.04))' : 'none',
                      border: language === lang ? '1px solid rgba(0, 242, 254, 0.2)' : '1px solid transparent',
                      color: language === lang ? 'var(--accent-cyan)' : 'var(--text-primary)',
                      padding: '0.5rem 0.75rem',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      textAlign: 'left',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      width: '100%',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontFamily: 'var(--font-display)',
                    }}
                  >
                    <span>{lang === 'TJ' ? 'Тоҷикӣ' : lang === 'RU' ? 'Русский' : 'English'}</span>
                    <span style={{ fontSize: '0.65rem', opacity: 0.5 }}>{lang}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div style={{ width: '1px', height: '24px', backgroundColor: 'var(--glass-border)', margin: '0 0.25rem' }} />

          {isAuthenticated ? (
            <Link to="/dashboard" className="btn btn-primary btn-sm" style={{ padding: '0.6rem 1.5rem', borderRadius: '10px' }}>
              <span>{t('dashboardBtn')}</span>
              <ChevronRight size={16} />
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary btn-sm" style={{ padding: '0.6rem 1.5rem', borderRadius: '10px' }}>
                <span>{t('loginBtn')}</span>
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm" style={{ padding: '0.6rem 1.5rem', borderRadius: '10px' }}>
                <span>{t('startFreeBtn')}</span>
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '5rem 2rem 2rem 2rem', position: 'relative', zIndex: 10 }}>
        <div className="hero-grid">
          <div className="hero-content">
            <div
              className="badge"
              style={{
                alignSelf: 'center',
                backgroundColor: 'rgba(0, 242, 254, 0.08)',
                color: 'var(--accent-cyan)',
                border: '1px solid rgba(0, 242, 254, 0.2)',
                padding: '0.5rem 1rem',
                fontSize: '0.85rem',
                fontWeight: 700,
                borderRadius: '99px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
              }}
            >
              <Sparkles size={14} />
              <span>{t('nextGenLedger')}</span>
            </div>

            <h1 className="hero-title">
              {t('heroTitleMain')}{' '}
              <span
                style={{
                  background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-blue))',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                {t('heroTitleSub')}
              </span>{' '}
              {t('heroTitleEnd')}
            </h1>

            <p className="hero-desc">
              {t('heroDesc')}
            </p>

            <div className="hero-buttons">
              {isAuthenticated ? (
                <Link to="/dashboard" className="btn btn-primary" style={{ padding: '1rem 2.25rem', borderRadius: '12px' }}>
                  <span>{t('dashboardBtn')}</span>
                  <ChevronRight size={18} />
                </Link>
              ) : (
                <>
                  <Link to="/register" className="btn btn-primary" style={{ padding: '1rem 2.25rem', borderRadius: '12px' }}>
                    <span>{t('startFreeBtn')}</span>
                    <ChevronRight size={18} />
                  </Link>
                  <Link to="/login" className="btn btn-secondary" style={{ padding: '1rem 2.25rem', borderRadius: '12px' }}>
                    <span>{t('loginBtn')}</span>
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* 3D Mockup Container */}
          <div 
            style={{ 
              perspective: '1000px',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              position: 'relative',
              width: '100%'
            }}
          >
            {/* 3D Floating Cube (Cyan Accent) */}
            <div className="scene3d float-fast" style={{ top: '-50px', right: '-30px' }}>
              <div className="cube3d">
                <div className="face3d face3d-front">USD</div>
                <div className="face3d face3d-back">TJS</div>
                <div className="face3d face3d-left">RUB</div>
                <div className="face3d face3d-right">EUR</div>
                <div className="face3d face3d-top">ADL</div>
                <div className="face3d face3d-bottom">5:8</div>
              </div>
            </div>

            {/* 3D Floating Cube (Purple Accent) */}
            <div className="scene3d float-fast" style={{ bottom: '-50px', left: '-30px', animationDelay: '1.5s' }}>
              <div className="cube3d" style={{ animationDirection: 'reverse', animationDuration: '25s' }}>
                <div className="face3d face3d-front" style={{ borderColor: 'var(--accent-purple)', color: 'var(--accent-purple)', textShadow: '0 0 4px rgba(139, 92, 246, 0.4)' }}>TJS</div>
                <div className="face3d face3d-back" style={{ borderColor: 'var(--accent-purple)', color: 'var(--accent-purple)', textShadow: '0 0 4px rgba(139, 92, 246, 0.4)' }}>USD</div>
                <div className="face3d face3d-left" style={{ borderColor: 'var(--accent-purple)', color: 'var(--accent-purple)', textShadow: '0 0 4px rgba(139, 92, 246, 0.4)' }}>RUB</div>
                <div className="face3d face3d-right" style={{ borderColor: 'var(--accent-purple)', color: 'var(--accent-purple)', textShadow: '0 0 4px rgba(139, 92, 246, 0.4)' }}>EUR</div>
                <div className="face3d face3d-top" style={{ borderColor: 'var(--accent-purple)', color: 'var(--accent-purple)', textShadow: '0 0 4px rgba(139, 92, 246, 0.4)' }}>ADL</div>
                <div className="face3d face3d-bottom" style={{ borderColor: 'var(--accent-purple)', color: 'var(--accent-purple)', textShadow: '0 0 4px rgba(139, 92, 246, 0.4)' }}>5:8</div>
              </div>
            </div>

            <div
              ref={cardRef}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              className="glass-card"
              style={{
                padding: '2.25rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.75rem',
                width: '100%',
                maxWidth: '450px',
                transform: `perspective(1000px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) scale3d(${tilt.scale}, ${tilt.scale}, 1)`,
                boxShadow: theme === 'dark' ? '0 30px 60px rgba(0, 0, 0, 0.6), var(--shadow-lg)' : '0 30px 60px rgba(0, 0, 0, 0.1), var(--shadow-lg)',
                border: '1px solid rgba(0, 242, 254, 0.25)',
                transition: 'transform 0.1s cubic-bezier(0.25, 1, 0.5, 1), border-color 0.25s ease',
                backgroundColor: theme === 'dark' ? 'rgba(12, 17, 29, 0.85)' : 'rgba(255, 255, 255, 0.85)',
                backdropFilter: 'blur(20px)',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 800, fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '1px' }}>
                  {t('mockupTitle')}
                </span>
                <span className="badge badge-success" style={{ padding: '0.25rem 0.6rem', fontSize: '0.7rem', borderRadius: '6px', fontWeight: 700 }}>
                  LIVE LEDGER
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                <div
                  style={{
                    backgroundColor: 'rgba(16, 185, 129, 0.06)',
                    border: '1px solid rgba(16, 185, 129, 0.15)',
                    padding: '1.25rem',
                    borderRadius: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>{t('theyOweMe')}</span>
                  <span style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--color-success)', marginTop: '0.4rem' }}>
                    +45,200 TJS
                  </span>
                </div>

                <div
                  style={{
                    backgroundColor: 'rgba(239, 68, 68, 0.06)',
                    border: '1px solid rgba(239, 68, 68, 0.15)',
                    padding: '1.25rem',
                    borderRadius: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>{t('iOweThem')}</span>
                  <span style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--color-danger)', marginTop: '0.4rem' }}>
                    -12,500 TJS
                  </span>
                </div>
              </div>

              <div
                style={{
                  backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.03)',
                  borderRadius: '12px',
                  border: '1px solid var(--glass-border)',
                  padding: '1.25rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1rem',
                }}
              >
                <span style={{ fontSize: '0.85rem', fontWeight: 700, letterSpacing: '0.5px' }}>{t('mockupToday')}</span>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem' }}>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-success)' }} />
                    <span style={{ fontWeight: 500 }}>{isTj ? 'Алихон (Пардохти қарз)' : isRu ? 'Алихон (Возврат долга)' : 'Alikhon (Repayment)'}</span>
                  </div>
                  <span style={{ fontWeight: 700, color: 'var(--color-success)' }}>+15,000 TJS</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem' }}>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-danger)' }} />
                    <span style={{ fontWeight: 500 }}>{isTj ? 'ҶДММ Сомон (Пардохти мол)' : isRu ? 'ООО Сомон (Плата за товар)' : 'Somon LLC (Inventory)'}</span>
                  </div>
                  <span style={{ fontWeight: 700, color: 'var(--color-danger)' }}>-8,000 TJS</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Stats Section */}
      <section style={{ maxWidth: '1200px', margin: '4rem auto', padding: '2rem' }}>
        <div 
          className="glass-card" 
          style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', 
            gap: '3rem', 
            padding: '3rem',
            textAlign: 'center',
            background: theme === 'dark' 
              ? 'linear-gradient(135deg, rgba(12, 17, 29, 0.7) 0%, rgba(19, 27, 46, 0.4) 100%)' 
              : 'linear-gradient(135deg, rgba(255, 255, 255, 0.8) 0%, rgba(238, 242, 245, 0.6) 100%)',
            border: '1px solid var(--glass-border)'
          }}
        >
          <div>
            <div style={{ fontSize: '2.5rem', fontWeight: 800, background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-blue))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>100%</div>
            <div style={{ color: 'var(--text-secondary)', fontWeight: 600, marginTop: '0.5rem', fontSize: '0.95rem' }}>
              {t('systemHealth')}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '2.5rem', fontWeight: 800, background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-blue))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>0 TJS</div>
            <div style={{ color: 'var(--text-secondary)', fontWeight: 600, marginTop: '0.5rem', fontSize: '0.95rem' }}>
              {t('bronzeTier')}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '2.5rem', fontWeight: 800, background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-blue))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>1-Клик</div>
            <div style={{ color: 'var(--text-secondary)', fontWeight: 600, marginTop: '0.5rem', fontSize: '0.95rem' }}>
              {t('quickPay')}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '2.5rem', fontWeight: 800, background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-blue))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>3 Валюты</div>
            <div style={{ color: 'var(--text-secondary)', fontWeight: 600, marginTop: '0.5rem', fontSize: '0.95rem' }}>
              USD, TJS, RUB
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Calculator Section */}
      <section style={{ maxWidth: '1200px', margin: '6rem auto', padding: '0 2rem' }}>
        <div className="calc-grid">
          <div>
            <div
              className="badge"
              style={{
                backgroundColor: 'rgba(112, 0, 255, 0.1)',
                color: 'var(--accent-purple)',
                border: '1px solid rgba(112, 0, 255, 0.2)',
                padding: '0.4rem 0.8rem',
                fontSize: '0.8rem',
                fontWeight: 700,
                borderRadius: '99px',
                marginBottom: '1rem',
                display: 'inline-flex'
              }}
            >
              {t('quickPay')}
            </div>
            <h2 className="section-title">
              {t('calcTitle')}
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', lineHeight: '1.6', marginBottom: '2rem' }}>
              {t('calcDesc')}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, fontSize: '0.9rem' }}>
                  <span>{t('calcTotalDebt')} ({calcCurrency})</span>
                  <span style={{ color: 'var(--accent-cyan)', fontWeight: 700 }}>{calcDebt.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min="1000"
                  max="20000"
                  step="500"
                  value={calcDebt}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setCalcDebt(val);
                    if (calcPayment > val) setCalcPayment(val);
                  }}
                  style={{ width: '100%', accentColor: 'var(--accent-cyan)', cursor: 'pointer' }}
                />
              </div>

              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, fontSize: '0.9rem' }}>
                  <span>{t('calcPaymentPaid')} ({calcCurrency})</span>
                  <span style={{ color: 'var(--color-success)', fontWeight: 700 }}>{calcPayment.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max={calcDebt}
                  step="250"
                  value={calcPayment}
                  onChange={(e) => setCalcPayment(Number(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--color-success)', cursor: 'pointer' }}
                />
              </div>

              <div className="form-group">
                <label className="form-label">{t('calcCurrencyLabel')}</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {['USD', 'TJS', 'RUB'].map((curr) => (
                    <button
                      key={curr}
                      onClick={() => setCalcCurrency(curr)}
                      className={`btn btn-sm ${calcCurrency === curr ? 'btn-primary' : 'btn-secondary'}`}
                      style={{ padding: '0.4rem 1.25rem', borderRadius: '8px' }}
                    >
                      {curr}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center' }}>
            {/* Calculator Display Result */}
            <div
              className="glass-card animate-scale-in"
              style={{
                width: '100%',
                maxWidth: '420px',
                padding: '2rem',
                border: '1px solid var(--glass-border)',
                background: theme === 'dark' ? 'rgba(12, 17, 29, 0.9)' : 'rgba(255, 255, 255, 0.9)',
                borderRadius: '16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.5rem',
                boxShadow: 'var(--shadow-lg)'
              }}
            >
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.75rem' }}>
                {t('calcOutput')}
              </h3>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{t('statusState')}</span>
                <span
                  className={`badge ${
                    calcStatus === 'pending'
                      ? 'badge-danger'
                      : calcStatus === 'partial'
                      ? 'badge-warning'
                      : 'badge-success'
                  }`}
                  style={{ padding: '0.3rem 0.75rem', fontWeight: 700, borderRadius: '8px' }}
                >
                  {calcStatus === 'pending'
                    ? t('pendingDebts')
                    : calcStatus === 'partial'
                    ? t('partialDebts')
                    : t('paidDebts')}
                </span>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                  <span>{t('calcProgress')}</span>
                  <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{calcPercent}%</span>
                </div>
                <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--bg-primary)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${calcPercent}%`,
                      height: '100%',
                      background: 'linear-gradient(90deg, var(--accent-cyan), var(--color-success))',
                      transition: 'width 0.2s ease',
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', borderTop: '1px solid var(--glass-border)', paddingTop: '1.25rem' }}>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{t('calcSettled')}</span>
                  <p style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--color-success)', marginTop: '0.2rem' }}>
                    {calcPayment.toLocaleString()} {calcCurrency}
                  </p>
                </div>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{t('remaining')}</span>
                  <p style={{ fontSize: '1.2rem', fontWeight: 800, color: calcRemaining > 0 ? 'var(--color-warning)' : 'var(--color-success)', marginTop: '0.2rem' }}>
                    {calcRemaining.toLocaleString()} {calcCurrency}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3D Currency Showcase / Vault Section */}
      <section style={{ maxWidth: '1200px', margin: '6rem auto', padding: '0 2rem', position: 'relative', zIndex: 10 }}>
        <div 
          className="glass-card animate-scale-in"
          style={{
            padding: '3.5rem 2rem',
            background: theme === 'dark' 
              ? 'linear-gradient(135deg, rgba(12, 17, 29, 0.8) 0%, rgba(19, 27, 46, 0.5) 100%)' 
              : 'linear-gradient(135deg, rgba(255, 255, 255, 0.8) 0%, rgba(238, 242, 245, 0.6) 100%)',
            border: '1px solid var(--glass-border)',
            borderRadius: '24px',
            textAlign: 'center',
            overflow: 'hidden',
            position: 'relative'
          }}
        >
          {/* Subtle background glow */}
          <div style={{
            position: 'absolute',
            width: '300px',
            height: '300px',
            background: 'radial-gradient(circle, rgba(0, 242, 254, 0.1) 0%, transparent 70%)',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            pointerEvents: 'none'
          }} />

          <div
            className="badge"
            style={{
              backgroundColor: 'rgba(250, 204, 21, 0.08)',
              border: '1px solid rgba(250, 204, 21, 0.2)',
              padding: '0.4rem 0.8rem',
              fontSize: '0.8rem',
              fontWeight: 700,
              borderRadius: '99px',
              marginBottom: '1rem',
              display: 'inline-flex',
              gap: '0.5rem',
              color: '#d97706'
            }}
          >
            <Coins size={14} />
            <span>{t('vaultTitle')}</span>
          </div>

          <h2 className="section-title" style={{ marginBottom: '1rem' }}>
            {t('vaultHead')}
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.15rem', maxWidth: '600px', margin: '0 auto 3rem auto', lineHeight: '1.6' }}>
            {t('vaultDesc')}
          </p>

          <div className="vault-coins-container">
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
              <Coin3D symbol="TJS" color="#d97706" />
              <div>
                <h4 style={{ fontWeight: 700, fontSize: '1.1rem' }}>{isTj ? 'Сомонӣ' : isRu ? 'Сомони' : 'Somoni'}</h4>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>TJS (Tajikistan)</p>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
              <Coin3D symbol="USD" color="#6b7280" />
              <div>
                <h4 style={{ fontWeight: 700, fontSize: '1.1rem' }}>{isTj ? 'Доллар' : isRu ? 'Доллар' : 'Dollar'}</h4>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>USD (United States)</p>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
              <Coin3D symbol="RUB" color="#c2410c" />
              <div>
                <h4 style={{ fontWeight: 700, fontSize: '1.1rem' }}>{isTj ? 'Рубл' : isRu ? 'Рубль' : 'Ruble'}</h4>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>RUB (Russia)</p>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
              <Coin3D symbol="EUR" color="#1d4ed8" />
              <div>
                <h4 style={{ fontWeight: 700, fontSize: '1.1rem' }}>{isTj ? 'Евро' : isRu ? 'Евро' : 'Euro'}</h4>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>EUR (Eurozone)</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section style={{ maxWidth: '1200px', margin: '7rem auto', padding: '0 2rem', position: 'relative', zIndex: 10 }}>
        <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
          <h2 className="section-title" style={{ marginBottom: '1rem' }}>
            {t('pricingTitle')}
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.15rem', maxWidth: '600px', margin: '0 auto 2.5rem auto' }}>
            {t('pricingDesc')}
          </p>

          {/* Toggle Switch */}
          <div style={{ display: 'inline-flex', alignItems: 'center', backgroundColor: 'var(--bg-secondary)', padding: '0.35rem', borderRadius: '99px', border: '1px solid var(--glass-border)' }}>
            <button
              onClick={() => setBillingPeriod('monthly')}
              className={`btn btn-sm`}
              style={{
                borderRadius: '99px',
                padding: '0.5rem 1.5rem',
                backgroundColor: billingPeriod === 'monthly' ? 'var(--bg-tertiary)' : 'transparent',
                color: billingPeriod === 'monthly' ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                border: billingPeriod === 'monthly' ? '1px solid var(--glass-border)' : 'none',
              }}
            >
              {t('monthly')}
            </button>
            <button
              onClick={() => setBillingPeriod('yearly')}
              className={`btn btn-sm`}
              style={{
                borderRadius: '99px',
                padding: '0.5rem 1.5rem',
                backgroundColor: billingPeriod === 'yearly' ? 'var(--bg-tertiary)' : 'transparent',
                color: billingPeriod === 'yearly' ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                border: billingPeriod === 'yearly' ? '1px solid var(--glass-border)' : 'none',
              }}
            >
              {t('yearly')}
            </button>
          </div>
        </div>

        <div className="pricing-grid">
          
          {/* Card 1: Free */}
          <TiltCard
            className="glass-card"
            style={{
              padding: '2.5rem 2rem',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              backgroundColor: theme === 'dark' ? 'rgba(12, 17, 29, 0.7)' : 'rgba(255, 255, 255, 0.8)',
              border: '1px solid var(--glass-border)',
              borderRadius: '16px'
            }}
          >
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-secondary)' }}>{t('bronzeTier')}</h3>
              <div style={{ display: 'flex', alignItems: 'baseline', margin: '1.5rem 0' }}>
                <span style={{ fontSize: '2.5rem', fontWeight: 800 }}>0 TJS</span>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginLeft: '0.5rem' }}>/ {isTj ? 'ҳамеша' : isRu ? 'всегда' : 'forever'}</span>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.5', marginBottom: '2rem' }}>
                {t('bronzeDesc')}
              </p>
              
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.9rem' }}>
                  <Check size={16} style={{ color: 'var(--color-success)' }} />
                  <span>{t('bronzeLimitDebts')}</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.9rem' }}>
                  <Check size={16} style={{ color: 'var(--color-success)' }} />
                  <span>{t('bronzeLimitContacts')}</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.9rem' }}>
                  <Check size={16} style={{ color: 'var(--color-success)' }} />
                  <span>{t('bronzeCharts')}</span>
                </li>
              </ul>
            </div>

            <Link to="/register" className="btn btn-secondary" style={{ width: '100%', borderRadius: '10px' }}>
              {t('startFreeBtn')}
            </Link>
          </TiltCard>

          {/* Card 2: Pro */}
          <TiltCard
            className="glass-card"
            style={{
              padding: '2.5rem 2rem',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              backgroundColor: theme === 'dark' ? 'rgba(12, 17, 29, 0.95)' : 'rgba(255, 255, 255, 0.95)',
              border: '2px solid var(--accent-cyan)',
              borderRadius: '16px',
              position: 'relative',
              boxShadow: theme === 'dark' ? '0 20px 40px rgba(0, 242, 254, 0.1), var(--shadow-lg)' : '0 20px 40px rgba(14, 165, 233, 0.05), var(--shadow-lg)'
            }}
          >
            <div 
              style={{
                position: 'absolute',
                top: '-15px',
                left: '50%',
                transform: 'translateX(-50%)',
                backgroundColor: 'var(--accent-cyan)',
                color: '#fff',
                padding: '0.3rem 1.25rem',
                borderRadius: '99px',
                fontSize: '0.75rem',
                fontWeight: 800,
                letterSpacing: '1px',
                textTransform: 'uppercase'
              }}
            >
              POPULAR
            </div>

            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--accent-cyan)' }}>{t('silverTier')}</h3>
              <div style={{ display: 'flex', alignItems: 'baseline', margin: '1.5rem 0' }}>
                <span style={{ fontSize: '2.5rem', fontWeight: 800 }}>
                  {billingPeriod === 'monthly' ? '49 TJS' : '39 TJS'}
                </span>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginLeft: '0.5rem' }}>/ {isTj ? 'моҳ' : isRu ? 'месяц' : 'month'}</span>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.5', marginBottom: '2rem' }}>
                {t('silverDesc')}
              </p>

              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.9rem' }}>
                  <Check size={16} style={{ color: 'var(--accent-cyan)' }} />
                  <span><strong>{t('silverLimitDebts')}</strong></span>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.9rem' }}>
                  <Check size={16} style={{ color: 'var(--accent-cyan)' }} />
                  <span><strong>{t('silverLimitContacts')}</strong></span>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.9rem' }}>
                  <Check size={16} style={{ color: 'var(--accent-cyan)' }} />
                  <span>{t('silverFolders')}</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.9rem' }}>
                  <Check size={16} style={{ color: 'var(--accent-cyan)' }} />
                  <span>{t('silverExport')}</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.9rem' }}>
                  <Check size={16} style={{ color: 'var(--accent-cyan)' }} />
                  <span>{t('silverReminder')}</span>
                </li>
              </ul>
            </div>

            <Link to="/register" className="btn btn-primary" style={{ width: '100%', borderRadius: '10px' }}>
              {t('startTrialBtn')}
            </Link>
          </TiltCard>

          {/* Card 3: Enterprise */}
          <TiltCard
            className="glass-card"
            style={{
              padding: '2.5rem 2rem',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              backgroundColor: theme === 'dark' ? 'rgba(12, 17, 29, 0.7)' : 'rgba(255, 255, 255, 0.8)',
              border: '1px solid var(--glass-border)',
              borderRadius: '16px'
            }}
          >
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-secondary)' }}>{t('goldTier')}</h3>
              <div style={{ display: 'flex', alignItems: 'baseline', margin: '1.5rem 0' }}>
                <span style={{ fontSize: '2.5rem', fontWeight: 800 }}>Custom</span>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.5', marginBottom: '2rem' }}>
                {t('goldDesc')}
              </p>

              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.9rem' }}>
                  <Check size={16} style={{ color: 'var(--color-success)' }} />
                  <span>{t('goldTeam')}</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.9rem' }}>
                  <Check size={16} style={{ color: 'var(--color-success)' }} />
                  <span>{t('goldSupport')}</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.9rem' }}>
                  <Check size={16} style={{ color: 'var(--color-success)' }} />
                  <span>{t('goldApi')}</span>
                </li>
              </ul>
            </div>

            <a href="mailto:support@adl.com" className="btn btn-secondary" style={{ width: '100%', borderRadius: '10px', textDecoration: 'none' }}>
              {t('contactSupportBtn')}
            </a>
          </TiltCard>
        </div>
      </section>

      {/* Why Choose Section */}
      <section
        style={{
          borderTop: '1px solid var(--glass-border)',
          backgroundColor: theme === 'dark' ? 'rgba(0,0,0,0.15)' : 'rgba(0,0,0,0.02)',
          padding: '6rem 2rem',
        }}
      >
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h2 style={{ textAlign: 'center', fontSize: '2.5rem', fontWeight: 800, marginBottom: '4rem' }}>
            {t('whyTitle')}
          </h2>

          <div className="why-grid">
            
            <TiltCard className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', padding: '2.25rem', borderRadius: '16px' }}>
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '10px',
                  backgroundColor: 'rgba(0, 242, 254, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--accent-cyan)',
                }}
              >
                <Coins size={24} />
              </div>
              <h3 style={{ fontSize: '1.3rem', fontWeight: 700 }}>{t('why1Title')}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                {t('why1Desc')}
              </p>
            </TiltCard>

            <TiltCard className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', padding: '2.25rem', borderRadius: '16px' }}>
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '10px',
                  backgroundColor: 'rgba(112, 0, 255, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--accent-purple)',
                }}
              >
                <Users size={24} />
              </div>
              <h3 style={{ fontSize: '1.3rem', fontWeight: 700 }}>{t('why2Title')}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                {t('why2Desc')}
              </p>
            </TiltCard>

            <TiltCard className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', padding: '2.25rem', borderRadius: '16px' }}>
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '10px',
                  backgroundColor: 'rgba(16, 185, 129, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--color-success)',
                }}
              >
                <TrendingUp size={24} />
              </div>
              <h3 style={{ fontSize: '1.3rem', fontWeight: 700 }}>{t('why3Title')}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                {t('why3Desc')}
              </p>
            </TiltCard>

          </div>
        </div>
      </section>

      {/* Testimonials section */}
      <section style={{ maxWidth: '1200px', margin: '6rem auto', padding: '0 2rem' }}>
        <h2 style={{ textAlign: 'center', fontSize: '2.5rem', fontWeight: 800, marginBottom: '4rem' }}>
          {t('testimonialsTitle')}
        </h2>
        <div className="testimonials-grid">
          {[
            {
              name: isTj ? 'Алихон Собиров' : isRu ? 'Алихон Собиров' : 'Alikhon Sobirov',
              role: isTj ? 'Муассиси Somon LLC' : isRu ? 'Владелец Somon LLC' : 'Founder of Somon LLC',
              text: isTj 
                ? '«Ба шарофати Adl 5:8 мо дар ҳисобҳо бо таъминкунандагони ашёи хом тартиботи комил ҷорӣ кардем. Тақсими қарзҳо бо асъор ва пайгирии пардохтҳои қисман дар графикҳо хеле қулай аст.»'
                : isRu
                ? '«Благодаря Adl 5:8 мы навели идеальный порядок в расчетах с поставщиками сырья. Очень удобно разделять долги по валютам и отслеживать частичные возвраты на графике.»' 
                : '“With Adl 5:8 we organized our supplier credit records completely. Splitting debts by currencies and tracking partial payments on the charts works beautifully.”',
              stars: 5
            },
            {
              name: isTj ? 'Мадина Раҳимова' : isRu ? 'Мадина Рахимова' : 'Madina Rakhimova',
              role: isTj ? 'Тарроҳи фрилансер' : isRu ? 'Дизайнер-фрилансер' : 'Freelance Designer',
              text: isTj
                ? '«Қаблан ҳама чизро дар дафтарча менавиштам ва фаромӯш мекардам, ки кӣ ва чӣ қадар аз ман барои лоиҳаҳо қарздор аст. Ҳоло идоракунии муштариён ва пайгирии пардохтҳо сонияҳоро мегирад!»'
                : isRu 
                ? '«Раньше записывала всё в блокнот и забывала, кто и сколько мне должен за проекты. Теперь ведение клиентов и отслеживание оплат занимает пару секунд!»' 
                : '“I used to write design ledger debts in notes and forget client balances. Now managing clients and payment status indicators takes seconds!”',
              stars: 5
            },
            {
              name: isTj ? 'Фарҳод Каримов' : isRu ? 'Фарход Каримов' : 'Farkhod Karimov',
              role: isTj ? 'Сармоягузори хусусӣ' : isRu ? 'Частный инвестор' : 'Private Investor',
              text: isTj
                ? '«Тарҳи олиҷаноб ва суръати баланди кор. Дастгирии сезабона ва мавҷудияти TJS/USD — маҳз ҳамон чизест, ки барои кор дар бозори Тоҷикистон лозим аст.»'
                : isRu 
                ? '«Превосходный дизайн и высокая скорость работы. Мультиязычность и поддержка TJS/USD — это именно то, что нужно для работы на рынке Таджикистана.»' 
                : '“Stunning premium interface design and speed. Localized language TJ/RU/EN support and TJS currency options fit our regional business perfectly.”',
              stars: 5
            }
          ].map((t, idx) => (
            <TiltCard
              key={idx}
              className="glass-card"
              style={{
                padding: '2rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.25rem',
                backgroundColor: theme === 'dark' ? 'rgba(12, 17, 29, 0.7)' : 'rgba(255, 255, 255, 0.8)',
                border: '1px solid var(--glass-border)',
                borderRadius: '16px'
              }}
            >
              <div style={{ display: 'flex', gap: '0.2rem' }}>
                {Array.from({ length: t.stars }).map((_, i) => (
                  <Star key={i} size={16} fill="var(--color-warning)" stroke="none" />
                ))}
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.6', fontStyle: 'italic' }}>
                {t.text}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', borderTop: '1px solid var(--glass-border)', paddingTop: '1rem', marginTop: 'auto' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'var(--bg-tertiary)', color: 'var(--accent-cyan)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.85rem' }}>
                  {t.name[0]}
                </div>
                <div>
                  <h4 style={{ fontSize: '0.9rem', fontWeight: 700 }}>{t.name}</h4>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{t.role}</span>
                </div>
              </div>
            </TiltCard>
          ))}
        </div>
      </section>

      {/* FAQ Section */}
      <section style={{ maxWidth: '800px', margin: '7rem auto', padding: '0 2rem', position: 'relative', zIndex: 10 }}>
        <h2 style={{ textAlign: 'center', fontSize: '2.5rem', fontWeight: 800, marginBottom: '3.5rem' }}>
          {t('faqTitle')}
        </h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {[
            {
              q: isTj ? 'Маълумоти ман то чӣ андоза бехатар аст?' : isRu ? 'Насколько безопасны мои данные?' : 'Is my financial data safe?',
              a: isTj
                ? 'Мо рамзгузории муосири SSL/TLS-ро истифода мебарем ва базаи маълумоти ҳифзшуда дорем. Сессияҳои шумо бехатар нигоҳ дошта шуда, токенҳо ба таври худкор нав карда мешаванд.'
                : isRu 
                ? 'Мы используем современное шифрование SSL/TLS при передаче всех данных и защищенные базы данных. Ваши сессии надежно хранятся, а токены обновляются автоматически.'
                : 'We prioritize security with full SSL/TLS session encryptions and secure databases. Your credentials and auth tokens refresh automatically to prevent unauthorized access.'
            },
            {
              q: isTj ? 'Оё ман метавонам маълумотро ба Excel/PDF содирот кунам?' : isRu ? 'Могу ли я экспортировать данные в Excel/PDF?' : 'Can I export my debts ledger?',
              a: isTj
                ? 'Бале, дар версияи пулакии Pro ба шумо содироти фаврии ҳисоботҳо ва ҷадвалҳо ба форматҳои PDF ва Excel рост аз саҳифаи идоракунии қарзҳо дастрас аст.'
                : isRu 
                ? 'Да, в платной Pro-версии вам доступен моментальный экспорт отчетов и таблиц в форматы PDF и Excel прямо со страницы управления долгами.'
                : 'Yes! Pro plan accounts have instant access to export filtered charts and tables into high-quality PDF and Excel spreadsheets with a single click.'
            },
            {
              q: isTj ? 'Пардохтҳои қисман чӣ гуна кор мекунанд?' : isRu ? 'Как работают частичные платежи?' : 'How do partial payments behave?',
              a: isTj
                ? 'Вақте ки шумо ба қарз пардохт илова мекунед, система ба таври худкор тавозуни боқимондаро кам мекунад ва қарзро ба ҳолати «Қисман пардохтшуда» мегузарад. Самате, ки маблағи пардохтҳо бо қарз баробар мешавад, ҳолат ба «Пардохтшуда» тағйир меёбад.'
                : isRu 
                ? 'Когда вы добавляете платеж к долгу, система автоматически уменьшает оставшийся баланс и переводит долг в статус «Частично оплачен». Как только сумма платежей сравняется с долгом, статус изменится на «Оплачен».'
                : 'Adding a payment deducts from the total debt. The balance decreases, updating status indicator badges from pending to partial. Once completely settled, status changes to paid.'
            },
            {
              q: isTj ? 'Оё асъори Сомонӣ (TJS) дастгирӣ мешавад?' : isRu ? 'Поддерживается ли валюта Сомони (TJS)?' : 'Is TJS currency supported?',
              a: isTj
                ? 'Албатта! Платформаи мо асъори TJS (сомонӣ), инчунин USD (доллар), RUB (рубл) ва EUR (евро)-ро барои ҳамаи амалиётҳо пурра дастгирӣ мекунад.'
                : isRu 
                ? 'Конечно! Наша платформа полностью поддерживает TJS (сомони), а также USD (доллар), RUB (рубль) и EUR (евро) для любых операций.'
                : 'Absolutely! Our ledger fully supports TJS (Somoni) alongside USD, RUB, and EUR, with localized dashboard summaries for each.'
            }
          ].map((faq, idx) => (
            <div
              key={idx}
              className="glass-card"
              style={{
                padding: '1.25rem 1.75rem',
                borderRadius: '12px',
                border: '1px solid var(--glass-border)',
                backgroundColor: theme === 'dark' ? 'rgba(12, 17, 29, 0.6)' : 'rgba(255, 255, 255, 0.7)',
                cursor: 'pointer'
              }}
              onClick={() => toggleFaq(idx)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h4 style={{ fontSize: '1.05rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <HelpCircle size={18} style={{ color: 'var(--accent-cyan)' }} />
                  <span>{faq.q}</span>
                </h4>
                <Plus
                  size={18}
                  style={{
                    transform: expandedFaq === idx ? 'rotate(45deg)' : 'rotate(0deg)',
                    transition: 'transform var(--transition-fast)',
                    color: 'var(--text-secondary)'
                  }}
                />
              </div>

              <div
                style={{
                  maxHeight: expandedFaq === idx ? '200px' : '0',
                  opacity: expandedFaq === idx ? '1' : '0',
                  overflow: 'hidden',
                  transition: 'max-height 0.3s ease, opacity 0.3s ease',
                  paddingTop: expandedFaq === idx ? '1rem' : '0',
                  color: 'var(--text-secondary)',
                  fontSize: '0.9rem',
                  lineHeight: '1.6'
                }}
              >
                {faq.a}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section style={{ maxWidth: '1000px', margin: '6rem auto', padding: '0 2rem', position: 'relative', zIndex: 10 }}>
        <div
          className="glass-card animate-scale-in cta-card"
          style={{
            padding: '4rem 2rem',
            textAlign: 'center',
            borderRadius: '24px',
            background: theme === 'dark' 
              ? 'linear-gradient(135deg, rgba(12, 17, 29, 0.9) 0%, rgba(112, 0, 255, 0.08) 50%, rgba(0, 242, 254, 0.08) 100%)'
              : 'linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(139, 92, 246, 0.05) 50%, rgba(14, 165, 233, 0.05) 100%)',
            border: '2px solid rgba(0, 242, 254, 0.2)',
            boxShadow: theme === 'dark' ? '0 30px 60px rgba(0, 242, 254, 0.05), var(--shadow-lg)' : '0 30px 60px rgba(14, 165, 233, 0.02), var(--shadow-lg)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '1.5rem'
          }}
        >
          <Award size={48} style={{ color: 'var(--accent-cyan)' }} />
          <h2 className="cta-title" style={{ fontSize: '2.5rem', fontWeight: 800 }}>
            {t('ctaTitle')}
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.15rem', maxWidth: '600px', lineHeight: '1.6' }}>
            {t('ctaDesc')}
          </p>

          <div className="cta-buttons" style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
            {isAuthenticated ? (
              <Link to="/dashboard" className="btn btn-primary" style={{ padding: '0.9rem 2.25rem', borderRadius: '12px' }}>
                <span>{t('dashboardBtn')}</span>
                <ArrowRight size={18} />
              </Link>
            ) : (
              <>
                <Link to="/register" className="btn btn-primary" style={{ padding: '0.9rem 2.25rem', borderRadius: '12px' }}>
                  <span>{t('startFreeBtn')}</span>
                  <ArrowRight size={18} />
                </Link>
                <Link to="/login" className="btn btn-secondary" style={{ padding: '0.9rem 2.25rem', borderRadius: '12px' }}>
                  <span>{t('loginBtn')}</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        style={{
          borderTop: '1px solid var(--glass-border)',
          padding: '2.5rem 2rem',
          textAlign: 'center',
          color: 'var(--text-muted)',
          fontSize: '0.85rem',
          position: 'relative',
          zIndex: 10
        }}
      >
        <p>&copy; {new Date().getFullYear()} Adl 5:8 CRM. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Landing;
