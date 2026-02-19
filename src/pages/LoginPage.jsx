import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { authAPI } from '../services/api';

/* ── Eye icon ──────────────────────────────────────────────────────────── */
const EyeIcon = ({ open }) => open ? (
    <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
    </svg>
) : (
    <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19M1 1l22 22" />
    </svg>
);

/* ── Input field ───────────────────────────────────────────────────────── */
function Field({ label, type = 'text', value, onChange, placeholder, required, disabled }) {
    const [show, setShow] = useState(false);
    const isPw = type === 'password';
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
            <label style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontSize: '13px',
                fontWeight: 600,
                color: '#94a3b8',
                letterSpacing: '0.01em',
            }}>{label}</label>
            <div style={{ position: 'relative' }}>
                <input
                    className="cbam-input"
                    type={isPw ? (show ? 'text' : 'password') : type}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    required={required}
                    disabled={disabled}
                    style={{ paddingRight: isPw ? '44px' : undefined }}
                />
                {isPw && (
                    <button
                        type="button"
                        onClick={() => setShow(s => !s)}
                        tabIndex={-1}
                        style={{
                            position: 'absolute', right: '14px', top: '50%',
                            transform: 'translateY(-50%)',
                            background: 'none', border: 'none', cursor: 'pointer',
                            color: '#4a5d82', display: 'flex', alignItems: 'center',
                            transition: 'color 0.15s',
                        }}
                        onMouseEnter={e => e.currentTarget.style.color = '#94a3b8'}
                        onMouseLeave={e => e.currentTarget.style.color = '#4a5d82'}
                    >
                        <EyeIcon open={show} />
                    </button>
                )}
            </div>
        </div>
    );
}

/* ── Spinner ───────────────────────────────────────────────────────────── */
const Spinner = () => (
    <div className="animate-spin-slow" style={{
        width: 16, height: 16,
        borderRadius: '50%',
        border: '2px solid rgba(255,255,255,0.25)',
        borderTopColor: '#fff',
    }} />
);

/* ── Main ──────────────────────────────────────────────────────────────── */
export default function LoginPage() {
    const { login, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const [mode, setMode] = useState('login');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [regCompany, setRegCompany] = useState('');
    const [regTax, setRegTax] = useState('');
    const [regEmail, setRegEmail] = useState('');
    const [regPassword, setRegPassword] = useState('');

    useEffect(() => {
        if (isAuthenticated) navigate('/dashboard', { replace: true });
    }, [isAuthenticated, navigate]);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await login(email, password);
            navigate('/dashboard', { replace: true });
        } catch (err) {
            setError(err.response?.data?.detail || 'Giriş başarısız. E-posta veya şifrenizi kontrol edin.');
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await authAPI.register({ company_name: regCompany, tax_number: regTax, email: regEmail, password: regPassword });
            setSuccess('Hesap oluşturuldu! Giriş yapabilirsiniz.');
            setMode('login');
            setEmail(regEmail);
        } catch (err) {
            const d = err.response?.data?.detail;
            setError(Array.isArray(d) ? d[0]?.msg : (d || 'Kayıt başarısız.'));
        } finally {
            setLoading(false);
        }
    };

    const switchMode = (m) => { setMode(m); setError(''); setSuccess(''); };

    /* ── Background decoration ────────────────────────────────────────── */
    const BgDecor = () => (
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
            <div style={{
                position: 'absolute', top: '-120px', left: '-80px',
                width: '420px', height: '420px', borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(59,130,246,0.08) 0%, transparent 70%)',
            }} />
            <div style={{
                position: 'absolute', bottom: '-60px', right: '-60px',
                width: '300px', height: '300px', borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(16,185,129,0.06) 0%, transparent 70%)',
            }} />
            <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.025 }}>
                <defs>
                    <pattern id="g" width="48" height="48" patternUnits="userSpaceOnUse">
                        <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#94a3b8" strokeWidth="1" />
                    </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#g)" />
            </svg>
        </div>
    );

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--color-bg)' }}>

            {/* ── Left branding panel ── */}
            <div style={{
                display: 'none',
                position: 'relative',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: '48px 56px',
                background: 'linear-gradient(160deg, #0d1424 0%, #090e1a 100%)',
                borderRight: '1px solid var(--color-border)',
                '@media (min-width: 1024px)': { display: 'flex' },
            }}
                className="hidden lg:flex lg:w-[52%]"
            >
                <BgDecor />

                {/* Logo */}
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                        width: 40, height: 40, borderRadius: 12,
                        background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: '0 6px 24px rgba(59,130,246,0.35)',
                    }}>
                        <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round"
                                d="M12 3C12 3 19 6 19 13a7 7 0 01-14 0C5 6 12 3 12 3z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18" />
                        </svg>
                    </div>
                    <div>
                        <p style={{ fontWeight: 700, fontSize: 15, color: '#f1f5f9', letterSpacing: '-0.01em' }}>
                            CBAM Compliance
                        </p>
                        <p style={{ fontSize: 12, color: '#4a5d82', marginTop: 1 }}>OSTİM KOBİ Uyum Motoru</p>
                    </div>
                </div>

                {/* Hero text */}
                <div style={{ position: 'relative' }}>
                    <div style={{
                        display: 'inline-block',
                        fontSize: 12, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase',
                        color: '#60a5fa', background: 'rgba(59,130,246,0.1)',
                        border: '1px solid rgba(59,130,246,0.25)',
                        borderRadius: 100, padding: '5px 14px', marginBottom: 20,
                    }}>
                        AB CBAM Mevzuatı Uyumlu
                    </div>

                    <h1 style={{
                        fontSize: '2.75rem', fontWeight: 800, lineHeight: 1.15,
                        color: '#f1f5f9', letterSpacing: '-0.03em', marginBottom: 16,
                    }}>
                        Emisyon<br />
                        <span style={{
                            background: 'linear-gradient(90deg, #60a5fa, #34d399)',
                            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                        }}>Hesaplama</span>
                        <br />Platformu
                    </h1>

                    <p style={{
                        fontSize: 15, color: '#64748b', lineHeight: 1.7, marginBottom: 36,
                        maxWidth: 380,
                    }}>
                        OSTİM sanayisindeki ihracatçı KOBİ'ler için AB CBAM
                        mevzuatına uygun otomatik emisyon hesaplama ve denetim
                        raporlama sistemi.
                    </p>

                    {/* Feature list */}
                    {[
                        { icon: '⚡', t: 'Anlık SEE Hesabı', d: 'Denklem 48 — tCO₂e/ton otomatik' },
                        { icon: '🎯', t: '%80/20 Kural Denetimi', d: 'Gerçek veri oranı canlı takip' },
                        { icon: '📋', t: 'Audit-Ready Çıktı', d: 'Gap register notları dahil' },
                    ].map(f => (
                        <div key={f.t} style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 18 }}>
                            <div style={{
                                width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                                background: 'rgba(255,255,255,0.04)',
                                border: '1px solid rgba(255,255,255,0.07)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: 17,
                            }}>{f.icon}</div>
                            <div>
                                <p style={{ fontSize: 14, fontWeight: 600, color: '#cbd5e1', marginBottom: 2 }}>{f.t}</p>
                                <p style={{ fontSize: 12.5, color: '#4a5d82' }}>{f.d}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <p style={{ position: 'relative', fontSize: 12, color: '#2a3550' }}>
                    © 2024 CBAM Compliance Bundle · OSTİM Projesi
                </p>
            </div>

            {/* ── Right auth panel ── */}
            <div style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '40px 24px',
            }}>
                <div className="animate-fade-in-up" style={{ width: '100%', maxWidth: 440 }}>

                    {/* Mobile logo */}
                    <div className="lg:hidden" style={{
                        display: 'flex', alignItems: 'center', gap: 10,
                        justifyContent: 'center', marginBottom: 36,
                    }}>
                        <div style={{
                            width: 36, height: 36, borderRadius: 10,
                            background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                            <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3C12 3 19 6 19 13a7 7 0 01-14 0C5 6 12 3 12 3z" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18" />
                            </svg>
                        </div>
                        <span style={{ fontSize: 16, fontWeight: 700, color: '#f1f5f9' }}>CBAM Compliance</span>
                    </div>

                    {/* Card */}
                    <div style={{
                        background: 'var(--color-surface)',
                        border: '1px solid var(--color-border)',
                        borderRadius: 20,
                        padding: '36px 40px',
                    }}>

                        {/* Tab switcher */}
                        <div style={{
                            display: 'flex',
                            background: 'var(--color-bg)',
                            borderRadius: 12,
                            padding: 5,
                            marginBottom: 32,
                        }}>
                            {['login', 'register'].map(m => (
                                <button
                                    key={m}
                                    onClick={() => switchMode(m)}
                                    style={{
                                        flex: 1,
                                        padding: '9px 0',
                                        border: 'none',
                                        borderRadius: 9,
                                        fontSize: 14,
                                        fontWeight: 600,
                                        fontFamily: 'var(--font-sans)',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s',
                                        background: mode === m
                                            ? 'linear-gradient(135deg, #3b82f6, #2563eb)'
                                            : 'transparent',
                                        color: mode === m ? '#fff' : '#4a5d82',
                                        boxShadow: mode === m ? '0 4px 14px rgba(59,130,246,0.3)' : 'none',
                                    }}
                                >
                                    {m === 'login' ? 'Giriş Yap' : 'Kayıt Ol'}
                                </button>
                            ))}
                        </div>

                        {/* Heading */}
                        <div style={{ marginBottom: 28 }}>
                            <h2 style={{
                                fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.025em',
                                color: '#f1f5f9', marginBottom: 6,
                            }}>
                                {mode === 'login' ? 'Hoş Geldiniz' : 'Hesap Oluştur'}
                            </h2>
                            <p style={{ fontSize: 14, color: '#4a5d82', lineHeight: 1.5 }}>
                                {mode === 'login'
                                    ? 'CBAM hesabınıza giriş yapın'
                                    : 'Yeni KOBİ firma hesabı oluşturun'}
                            </p>
                        </div>

                        {/* Alerts */}
                        {error && (
                            <div style={{
                                display: 'flex', alignItems: 'flex-start', gap: 10,
                                padding: '12px 16px', borderRadius: 10, marginBottom: 20,
                                background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)',
                                color: '#fca5a5', fontSize: 13.5, lineHeight: 1.5,
                            }}>
                                <span style={{ flexShrink: 0, marginTop: 1 }}>⚠</span>
                                {error}
                            </div>
                        )}
                        {success && (
                            <div style={{
                                display: 'flex', alignItems: 'flex-start', gap: 10,
                                padding: '12px 16px', borderRadius: 10, marginBottom: 20,
                                background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)',
                                color: '#6ee7b7', fontSize: 13.5, lineHeight: 1.5,
                            }}>
                                <span style={{ flexShrink: 0 }}>✓</span>
                                {success}
                            </div>
                        )}

                        {mode === 'login' ? (
                            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                                <Field label="E-posta adresi" type="email" value={email} onChange={e => setEmail(e.target.value)}
                                    placeholder="firma@sirket.com.tr" required disabled={loading} />
                                <Field label="Şifre" type="password" value={password} onChange={e => setPassword(e.target.value)}
                                    placeholder="En az 8 karakter" required disabled={loading} />
                                <button type="submit" className="btn-primary" disabled={loading}
                                    style={{ width: '100%', padding: '13px 0', fontSize: 15, marginTop: 6 }}>
                                    {loading ? <><Spinner /> Giriş yapılıyor…</> : 'Giriş Yap →'}
                                </button>
                            </form>
                        ) : (
                            <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                                <Field label="Şirket Ticari Unvanı" value={regCompany} onChange={e => setRegCompany(e.target.value)}
                                    placeholder="OSTİM Metal Sanayi A.Ş." required disabled={loading} />
                                <Field label="Vergi Numarası (10 hane)" value={regTax} onChange={e => setRegTax(e.target.value)}
                                    placeholder="1234567890" required disabled={loading} />
                                <Field label="E-posta adresi" type="email" value={regEmail} onChange={e => setRegEmail(e.target.value)}
                                    placeholder="cbam@sirket.com.tr" required disabled={loading} />
                                <Field label="Şifre (min. 8 karakter)" type="password" value={regPassword} onChange={e => setRegPassword(e.target.value)}
                                    placeholder="Güçlü bir şifre girin" required disabled={loading} />
                                <button type="submit" className="btn-primary" disabled={loading}
                                    style={{ width: '100%', padding: '13px 0', fontSize: 15, marginTop: 6 }}>
                                    {loading ? <><Spinner /> Kaydediliyor…</> : 'Hesap Oluştur →'}
                                </button>
                            </form>
                        )}
                    </div>

                    <p style={{
                        textAlign: 'center', marginTop: 20, fontSize: 12.5, color: '#2a3550',
                    }}>
                        Destek için{' '}
                        <a href="mailto:cbam@ostim.com.tr" style={{ color: '#3b82f6', textDecoration: 'none' }}>
                            cbam@ostim.com.tr
                        </a>
                    </p>
                </div>
            </div>
        </div>
    );
}
