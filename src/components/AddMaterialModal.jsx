import { useState } from 'react';
import { cbamAPI } from '../services/api';

const Spinner = () => (
    <div className="animate-spin-slow" style={{
        width: 15, height: 15, borderRadius: '50%',
        border: '2px solid rgba(255,255,255,0.2)', borderTopColor: '#fff',
        flexShrink: 0,
    }} />
);

const Field = ({ label, hint, children }) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <label style={{ fontSize: 13, fontWeight: 600, color: '#94a3b8', letterSpacing: '0.01em' }}>
                {label}
            </label>
            {hint && <span style={{ fontSize: 11.5, color: '#3d4f72' }}>{hint}</span>}
        </div>
        {children}
    </div>
);

export default function AddMaterialModal({ onClose, onSuccess }) {
    const [name, setName] = useState('');
    const [cnCode, setCnCode] = useState('');
    const [materialType, setMaterialType] = useState('PRECURSOR');
    const [unit, setUnit] = useState('ton');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const res = await cbamAPI.createMaterial({
                name,
                cn_code: cnCode || null,
                material_type: materialType,
                unit,
            });
            onSuccess(res.data);
        } catch (err) {
            const d = err.response?.data?.detail;
            setError(Array.isArray(d) ? d[0]?.msg : (d || 'Hammadde oluşturulamadı.'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            position: 'fixed', inset: 0, zIndex: 50,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: 24,
        }}>
            {/* Backdrop */}
            <div
                onClick={onClose}
                style={{
                    position: 'absolute', inset: 0,
                    background: 'rgba(0,0,0,0.65)',
                    backdropFilter: 'blur(8px)',
                    WebkitBackdropFilter: 'blur(8px)',
                }}
            />

            {/* Modal */}
            <div className="animate-fade-in-up" style={{
                position: 'relative',
                width: '100%', maxWidth: 480,
                background: 'var(--color-surface)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 20,
                padding: '32px 36px',
                boxShadow: '0 24px 64px rgba(0,0,0,0.5)',
            }}>
                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 28 }}>
                    <div>
                        <h2 style={{
                            fontSize: '1.2rem', fontWeight: 800, color: '#f1f5f9',
                            letterSpacing: '-0.02em', marginBottom: 5,
                        }}>
                            Hammadde Tanımla
                        </h2>
                        <p style={{ fontSize: 13, color: '#4a5d82', lineHeight: 1.5 }}>
                            CBAM sistemine yeni malzeme ekleyin
                        </p>
                    </div>
                    <button onClick={onClose} style={{
                        width: 32, height: 32, borderRadius: 9, flexShrink: 0,
                        background: 'rgba(255,255,255,0.04)',
                        border: '1px solid rgba(255,255,255,0.08)',
                        color: '#64748b', fontSize: 16, cursor: 'pointer', lineHeight: 1,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        transition: 'all 0.15s',
                    }}
                        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = '#e2e8f0'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.color = '#64748b'; }}
                    >×</button>
                </div>

                {error && (
                    <div style={{
                        display: 'flex', alignItems: 'flex-start', gap: 10,
                        padding: '11px 15px', borderRadius: 10, marginBottom: 22,
                        background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)',
                        color: '#fca5a5', fontSize: 13, lineHeight: 1.5,
                    }}>
                        ⚠ {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                    {/* Name */}
                    <Field label="Malzeme Adı" hint="zorunlu">
                        <input className="cbam-input" value={name} onChange={e => setName(e.target.value)}
                            placeholder="Ham Çelik Kütük 8mm" required minLength={2} disabled={loading} />
                    </Field>

                    {/* Type toggle */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                        <label style={{ fontSize: 13, fontWeight: 600, color: '#94a3b8', letterSpacing: '0.01em' }}>
                            Malzeme Türü <span style={{ color: '#ef4444' }}>*</span>
                        </label>
                        <div style={{ display: 'flex', gap: 10 }}>
                            {[
                                { v: 'PRECURSOR', label: '🔩 Öncül Madde', sub: 'Prosese giren hammadde' },
                                { v: 'PRODUCT', label: '📦 Ürün', sub: 'Prosesten çıkan ürün' },
                            ].map(({ v, label, sub }) => (
                                <button key={v} type="button" onClick={() => setMaterialType(v)} style={{
                                    flex: 1, padding: '12px 14px', borderRadius: 12, border: 'none', cursor: 'pointer',
                                    background: materialType === v ? 'rgba(59,130,246,0.12)' : 'var(--color-bg)',
                                    border: `1px solid ${materialType === v ? 'rgba(59,130,246,0.35)' : 'rgba(255,255,255,0.07)'}`,
                                    textAlign: 'left', transition: 'all 0.2s',
                                }}>
                                    <p style={{ fontSize: 13, fontWeight: 600, color: materialType === v ? '#93c5fd' : '#64748b', marginBottom: 2, fontFamily: 'var(--font-sans)' }}>
                                        {label}
                                    </p>
                                    <p style={{ fontSize: 11, color: '#3d4f72', fontFamily: 'var(--font-sans)' }}>{sub}</p>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* CN Code */}
                    <Field label="CN Gümrük Tarife Kodu" hint="isteğe bağlı">
                        <input className="cbam-input" value={cnCode} onChange={e => setCnCode(e.target.value)}
                            placeholder="7207" disabled={loading} />
                    </Field>

                    {/* Unit */}
                    <Field label="Ölçü Birimi">
                        <select className="cbam-input" value={unit} onChange={e => setUnit(e.target.value)} disabled={loading}>
                            <option value="ton">ton</option>
                            <option value="kg">kg</option>
                            <option value="adet">adet</option>
                            <option value="m³">m³</option>
                        </select>
                    </Field>

                    {/* Buttons */}
                    <div style={{ display: 'flex', gap: 12, marginTop: 6 }}>
                        <button type="button" onClick={onClose} className="btn-secondary" disabled={loading}
                            style={{ flex: 1, padding: '12px 0', fontSize: 14 }}>
                            İptal
                        </button>
                        <button type="submit" className="btn-primary" disabled={loading}
                            style={{ flex: 1, padding: '12px 0', fontSize: 14 }}>
                            {loading ? <><Spinner /> Kaydediliyor…</> : '+ Hammadde Ekle'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
