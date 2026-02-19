import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { cbamAPI } from '../services/api';
import AddMaterialModal from '../components/AddMaterialModal';
import ResultCard from '../components/ResultCard';

/* ── Helpers ─────────────────────────────────────────────────────────────── */
const EMPTY_FLOW = () => ({
    material_id: '',
    quantity_ton: '',
    is_actual_data: true,
    supplier_see_tco2e_per_ton: '',
    data_source_description: '',
});

const DEFAULTS = {
    process_name: '',
    reporting_period: '',
    net_mass_produced_ton: '',
    fuel_type: 'Doğalgaz',
    fuel_quantity: '',
    net_calorific_value: '0.036',
    emission_factor: '0.0000561',
    oxidation_factor: '1.0',
};

const Spinner = () => (
    <div className="animate-spin-slow" style={{
        width: 16, height: 16, borderRadius: '50%',
        border: '2.5px solid rgba(255,255,255,0.2)',
        borderTopColor: '#fff',
        flexShrink: 0,
    }} />
);

/* ── Form field wrapper ──────────────────────────────────────────────────── */
const Field = ({ label, hint, children, span2 }) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 7, gridColumn: span2 ? '1 / -1' : undefined }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <label style={{
                fontSize: 13, fontWeight: 600, color: '#94a3b8',
                letterSpacing: '0.01em', lineHeight: 1,
            }}>{label}</label>
            {hint && <span style={{ fontSize: 11.5, color: '#3d4f72' }}>{hint}</span>}
        </div>
        {children}
    </div>
);

/* ── Section heading ─────────────────────────────────────────────────────── */
const SectionHead = ({ icon, title, sub }) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 24 }}>
        <div style={{
            width: 40, height: 40, borderRadius: 11, flexShrink: 0,
            background: 'rgba(59,130,246,0.1)',
            border: '1px solid rgba(59,130,246,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 19,
        }}>{icon}</div>
        <div>
            <p style={{ fontWeight: 700, fontSize: 15, color: '#e2e8f0', letterSpacing: '-0.01em' }}>{title}</p>
            {sub && <p style={{ fontSize: 12.5, color: '#3d4f72', marginTop: 2 }}>{sub}</p>}
        </div>
    </div>
);

/* ── Card wrapper ────────────────────────────────────────────────────────── */
const Card = ({ children, style }) => (
    <div style={{
        background: 'var(--color-surface)',
        border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: 18,
        padding: '28px 32px',
        ...style,
    }}>
        {children}
    </div>
);

/* ── Navbar ──────────────────────────────────────────────────────────────── */
function Navbar({ user, onLogout, onAddMaterial }) {
    return (
        <nav style={{
            position: 'sticky', top: 0, zIndex: 40,
            background: 'rgba(9,14,26,0.85)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            borderBottom: '1px solid rgba(255,255,255,0.06)',
        }}>
            <div style={{
                maxWidth: 1200, margin: '0 auto',
                padding: '0 24px',
                height: 64,
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                gap: 16,
            }}>
                {/* Brand */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                        width: 36, height: 36, borderRadius: 10,
                        background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: '0 4px 14px rgba(59,130,246,0.3)',
                        flexShrink: 0,
                    }}>
                        <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3C12 3 19 6 19 13a7 7 0 01-14 0C5 6 12 3 12 3z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18" />
                        </svg>
                    </div>
                    <div className="hidden sm:block">
                        <p style={{ fontWeight: 700, fontSize: 14.5, color: '#f1f5f9', letterSpacing: '-0.01em', lineHeight: 1.2 }}>
                            CBAM Compliance
                        </p>
                        <p style={{ fontSize: 11.5, color: '#3d4f72', marginTop: 1 }}>AB Emisyon Uyum Motoru</p>
                    </div>
                </div>

                {/* Centre pill */}
                <div className="hidden md:flex" style={{
                    alignItems: 'center', gap: 7,
                    padding: '6px 14px', borderRadius: 100,
                    background: 'rgba(59,130,246,0.08)',
                    border: '1px solid rgba(59,130,246,0.18)',
                }}>
                    <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#3b82f6', flexShrink: 0 }} className="animate-pulse" />
                    <span style={{ fontSize: 12, fontWeight: 600, color: '#60a5fa', letterSpacing: '0.02em' }}>
                        MVP v0.1 · OSTİM
                    </span>
                </div>

                {/* Right */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <button onClick={onAddMaterial} className="btn-secondary hidden sm:flex"
                        style={{ fontSize: 13, padding: '8px 16px' }}>
                        + Hammadde Ekle
                    </button>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                            width: 34, height: 34, borderRadius: '50%', flexShrink: 0,
                            background: 'linear-gradient(135deg, #1e3a5f, #0f2340)',
                            border: '2px solid rgba(59,130,246,0.3)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                            <span style={{ fontWeight: 700, fontSize: 13, color: '#60a5fa' }}>
                                {user?.company_name?.[0] || '?'}
                            </span>
                        </div>
                        <div className="hidden md:block" style={{ maxWidth: 140 }}>
                            <p style={{
                                fontSize: 13, fontWeight: 600, color: '#e2e8f0',
                                lineHeight: 1.3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                            }}>
                                {user?.company_name}
                            </p>
                            <p style={{
                                fontSize: 11.5, color: '#3d4f72', lineHeight: 1.3,
                                whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                            }}>
                                {user?.email}
                            </p>
                        </div>
                    </div>

                    <button onClick={onLogout} className="btn-secondary"
                        style={{ fontSize: 13, padding: '8px 16px' }}>
                        Çıkış
                    </button>
                </div>
            </div>
        </nav>
    );
}

/* ── Precursor flow row ──────────────────────────────────────────────────── */
function FlowRow({ flow, index, onUpdate, onRemove, materials }) {
    return (
        <div style={{
            background: 'var(--color-bg)',
            border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: 14,
            padding: '20px 24px',
            transition: 'border-color 0.2s',
        }}>
            {/* Row header */}
            <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                marginBottom: 18,
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{
                        width: 26, height: 26, borderRadius: 8,
                        background: 'rgba(59,130,246,0.15)',
                        border: '1px solid rgba(59,130,246,0.25)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 12, fontWeight: 700, color: '#60a5fa',
                    }}>{index + 1}</div>
                    <span style={{ fontSize: 13, fontWeight: 600, color: '#64748b' }}>
                        Tedarikçi Girdisi
                    </span>
                </div>
                <button onClick={() => onRemove(index)} className="btn-danger">
                    × Kaldır
                </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px 18px' }}>
                {/* Material */}
                <Field label="Hammadde" hint="Zorunlu" span2>
                    <select className="cbam-input" value={flow.material_id}
                        onChange={e => onUpdate(index, 'material_id', parseInt(e.target.value) || '')}
                        required>
                        <option value="">— Hammadde seçin —</option>
                        {materials.map(m => (
                            <option key={m.id} value={m.id}>
                                [{m.material_type}] {m.name}{m.cn_code ? ` · CN: ${m.cn_code}` : ''}
                            </option>
                        ))}
                    </select>
                    {materials.length === 0 && (
                        <p style={{ fontSize: 12, color: '#3b82f6', marginTop: 5 }}>
                            ↑ Sağ üst köşedeki "+ Hammadde Ekle" ile önce hammadde tanımlayın
                        </p>
                    )}
                </Field>

                {/* Quantity */}
                <Field label="Miktar" hint="ton">
                    <input className="cbam-input" type="number" step="any" min="0.001"
                        placeholder="80" value={flow.quantity_ton}
                        onChange={e => onUpdate(index, 'quantity_ton', e.target.value)} required />
                </Field>

                {/* SEE */}
                <Field label="Tedarikçi SEE" hint="tCO₂e/ton">
                    <input className="cbam-input" type="number" step="any" min="0"
                        placeholder="2.00" value={flow.supplier_see_tco2e_per_ton}
                        onChange={e => onUpdate(index, 'supplier_see_tco2e_per_ton', e.target.value)} required />
                </Field>

                {/* is_actual_data checkbox */}
                <div style={{ gridColumn: '1 / -1' }}>
                    <label style={{
                        display: 'flex', alignItems: 'flex-start', gap: 12, cursor: 'pointer',
                        padding: '12px 16px', borderRadius: 10,
                        background: flow.is_actual_data ? 'rgba(59,130,246,0.06)' : 'rgba(255,255,255,0.02)',
                        border: `1px solid ${flow.is_actual_data ? 'rgba(59,130,246,0.2)' : 'rgba(255,255,255,0.06)'}`,
                        transition: 'all 0.2s',
                    }}>
                        <div onClick={() => onUpdate(index, 'is_actual_data', !flow.is_actual_data)} style={{
                            width: 20, height: 20, borderRadius: 6, flexShrink: 0, marginTop: 1,
                            background: flow.is_actual_data ? '#3b82f6' : 'transparent',
                            border: `2px solid ${flow.is_actual_data ? '#3b82f6' : '#2a3550'}`,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            transition: 'all 0.18s', cursor: 'pointer',
                        }}>
                            {flow.is_actual_data && (
                                <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
                                    <path d="M2 6.5L5 9.5L10 3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            )}
                        </div>
                        <div>
                            <p style={{ fontSize: 13.5, fontWeight: 600, color: flow.is_actual_data ? '#93c5fd' : '#64748b', marginBottom: 3 }}>
                                Gerçek Veri (is_actual_data)
                            </p>
                            <p style={{ fontSize: 12, color: '#3d4f72', lineHeight: 1.5 }}>
                                {flow.is_actual_data
                                    ? '✅ Tedarikçi belgesi / ölçümle doğrulanmış → %80 kuralına sayılır'
                                    : '⚠️  AB varsayılan değeri kullanıldı → %80 kuralına sayılmaz'}
                            </p>
                        </div>
                    </label>
                </div>

                {/* Data source */}
                <Field label="Veri Kaynağı" hint="audit için" span2>
                    <input className="cbam-input" placeholder="Tedarikçi Sertifikası TSE-2024-07 · Fatura: INV-2024-042"
                        value={flow.data_source_description}
                        onChange={e => onUpdate(index, 'data_source_description', e.target.value)} />
                </Field>
            </div>
        </div>
    );
}

/* ── Dashboard page ──────────────────────────────────────────────────────── */
export default function DashboardPage() {
    const { user, logout } = useAuth();
    const [showModal, setShowModal] = useState(false);
    const [materials, setMaterials] = useState([]);
    const [form, setForm] = useState(DEFAULTS);
    const [flows, setFlows] = useState([EMPTY_FLOW()]);
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const set = (key, val) => setForm(p => ({ ...p, [key]: val }));
    const updFlow = (i, k, v) => setFlows(p => p.map((f, idx) => idx === i ? { ...f, [k]: v } : f));
    const remFlow = (i) => setFlows(p => p.filter((_, idx) => idx !== i));

    // Ratio preview
    const totalTon = flows.reduce((s, f) => s + (parseFloat(f.quantity_ton) || 0), 0);
    const actualTon = flows.reduce((s, f) => s + (f.is_actual_data ? (parseFloat(f.quantity_ton) || 0) : 0), 0);
    const ratio = totalTon > 0 ? Math.round((actualTon / totalTon) * 100) : 0;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        for (const f of flows) {
            if (!f.material_id) { setError('Tüm tedarikçi girdileri için hammadde seçmelisiniz.'); return; }
        }
        setLoading(true);
        try {
            const res = await cbamAPI.calculate({
                process_name: form.process_name,
                reporting_period: form.reporting_period || null,
                net_mass_produced_ton: parseFloat(form.net_mass_produced_ton),
                fuel_type: form.fuel_type,
                fuel_quantity: parseFloat(form.fuel_quantity),
                net_calorific_value: parseFloat(form.net_calorific_value),
                emission_factor: parseFloat(form.emission_factor),
                oxidation_factor: parseFloat(form.oxidation_factor),
                precursor_flows: flows.map(f => ({
                    material_id: parseInt(f.material_id),
                    quantity_ton: parseFloat(f.quantity_ton),
                    is_actual_data: f.is_actual_data,
                    supplier_see_tco2e_per_ton: parseFloat(f.supplier_see_tco2e_per_ton),
                    data_source_description: f.data_source_description || null,
                })),
            });
            setResult(res.data);
        } catch (err) {
            const d = err.response?.data?.detail;
            setError(Array.isArray(d) ? d.map(x => x.msg).join(' · ') : (d || 'Hesaplama başarısız.'));
        } finally {
            setLoading(false);
        }
    };

    /* inputGrid helper */
    const G = ({ cols = 2, gap = '14px 20px', children }) => (
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap }}>
            {children}
        </div>
    );

    return (
        <div style={{ minHeight: '100vh', background: 'var(--color-bg)' }}>
            <Navbar user={user} onLogout={logout} onAddMaterial={() => setShowModal(true)} />

            <div style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 24px' }}>

                {result ? (
                    /* ── Result view ──────────────────────────────────────────── */
                    <div style={{ maxWidth: 680, margin: '0 auto' }}>
                        <div style={{ marginBottom: 28 }}>
                            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#f1f5f9', letterSpacing: '-0.025em' }}>
                                Hesaplama Sonucu
                            </h1>
                            <p style={{ fontSize: 14, color: '#4a5d82', marginTop: 6 }}>
                                CBAM Emisyon Analizi Raporu · Proses #{result.process_id}
                            </p>
                        </div>
                        <ResultCard data={result} onReset={() => { setResult(null); setError(''); setForm(DEFAULTS); setFlows([EMPTY_FLOW()]); }} />
                    </div>
                ) : (
                    /* ── Calculator form ──────────────────────────────────────── */
                    <>
                        {/* Page header */}
                        <div style={{ marginBottom: 36 }}>
                            <div style={{ marginBottom: 10 }}>
                                <span style={{
                                    display: 'inline-flex', alignItems: 'center', gap: 6,
                                    fontSize: 11.5, fontWeight: 700, letterSpacing: '0.07em',
                                    textTransform: 'uppercase', color: '#3b82f6',
                                    background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)',
                                    borderRadius: 100, padding: '4px 12px',
                                }}>
                                    <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#3b82f6' }} />
                                    AB CBAM Denklem 48
                                </span>
                            </div>
                            <h1 style={{
                                fontSize: '2rem', fontWeight: 800, color: '#f1f5f9',
                                letterSpacing: '-0.03em', marginBottom: 8,
                            }}>
                                Emisyon Hesaplama Paneli
                            </h1>
                            <p style={{ fontSize: 14.5, color: '#4a5d82', lineHeight: 1.65, maxWidth: 560 }}>
                                Üretim sürecinizin yakıt tüketimini ve tedarikçi girdilerini girerek
                                AB CBAM uyum durumunuzu ve SEE değerinizi hesaplayın.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, alignItems: 'start' }}>

                                {/* ── Left column ────────────────────────────────────── */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

                                    {/* Section 1 – Process */}
                                    <Card>
                                        <SectionHead icon="🏭" title="Proses Bilgileri" sub="Üretim adı, dönemi ve çıktı kütlesi" />
                                        <G>
                                            <Field label="Proses Adı" hint="zorunlu" span2>
                                                <input className="cbam-input" value={form.process_name}
                                                    onChange={e => set('process_name', e.target.value)}
                                                    placeholder="2024-Q4 M6 Vida Üretimi" required minLength={2} disabled={loading} />
                                            </Field>
                                            <Field label="Raporlama Dönemi" hint="isteğe bağlı">
                                                <input className="cbam-input" value={form.reporting_period}
                                                    onChange={e => set('reporting_period', e.target.value)}
                                                    placeholder="2024-Q4" disabled={loading} />
                                            </Field>
                                            <Field label="Üretilen Net Kütle" hint="ton">
                                                <input className="cbam-input" type="number" step="any" min="0.001"
                                                    value={form.net_mass_produced_ton}
                                                    onChange={e => set('net_mass_produced_ton', e.target.value)}
                                                    placeholder="50" required disabled={loading} />
                                            </Field>
                                        </G>
                                    </Card>

                                    {/* Section 2 – Fuel */}
                                    <Card>
                                        <SectionHead icon="🔥" title="Yakıt & Enerji" sub="Doğalgaz veya diğer yakıt tüketim verileri" />
                                        <G>
                                            <Field label="Yakıt Türü">
                                                <select className="cbam-input" value={form.fuel_type}
                                                    onChange={e => set('fuel_type', e.target.value)} disabled={loading}>
                                                    <option>Doğalgaz</option>
                                                    <option>Kömür</option>
                                                    <option>Fuel Oil</option>
                                                    <option>LPG</option>
                                                    <option>Diğer</option>
                                                </select>
                                            </Field>
                                            <Field label="Yakıt Miktarı (FQ)" hint="m³ veya ton">
                                                <input className="cbam-input" type="number" step="any" min="0.001"
                                                    value={form.fuel_quantity}
                                                    onChange={e => set('fuel_quantity', e.target.value)}
                                                    placeholder="10 000" required disabled={loading} />
                                            </Field>
                                            <Field label="Alt Isıl Değer (NCV)" hint="MJ/m³">
                                                <input className="cbam-input" type="number" step="any" min="0"
                                                    value={form.net_calorific_value}
                                                    onChange={e => set('net_calorific_value', e.target.value)}
                                                    placeholder="0.036" required disabled={loading} />
                                            </Field>
                                            <Field label="Emisyon Faktörü (EF)" hint="tCO₂/MJ">
                                                <input className="cbam-input" type="number" step="any" min="0"
                                                    value={form.emission_factor}
                                                    onChange={e => set('emission_factor', e.target.value)}
                                                    placeholder="0.0000561" required disabled={loading} />
                                            </Field>
                                            <Field label="Oksidasyon Faktörü (OF)" hint="maks. 1.0">
                                                <input className="cbam-input" type="number" step="any" min="0" max="1"
                                                    value={form.oxidation_factor}
                                                    onChange={e => set('oxidation_factor', e.target.value)}
                                                    placeholder="1.0" disabled={loading} />
                                            </Field>
                                        </G>
                                    </Card>

                                    {/* Section 3 – Precursor flows */}
                                    <Card>
                                        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
                                            <SectionHead icon="🔩" title="Tedarikçi Girdileri"
                                                sub={`${flows.length} hammadde akışı · gerçek veri %${ratio}`} />
                                            <button type="button" onClick={() => setShowModal(true)}
                                                className="btn-secondary" style={{ fontSize: 12.5, padding: '7px 14px', flexShrink: 0 }}>
                                                + Hammadde Tanımla
                                            </button>
                                        </div>

                                        {/* Mini ratio bar */}
                                        <div style={{
                                            padding: '12px 16px', borderRadius: 12,
                                            background: 'var(--color-bg)',
                                            border: '1px solid rgba(255,255,255,0.05)',
                                            marginBottom: 20,
                                        }}>
                                            <div style={{
                                                display: 'flex', justifyContent: 'space-between',
                                                fontSize: 12.5, marginBottom: 8,
                                            }}>
                                                <span style={{ color: '#4a5d82', fontWeight: 500 }}>%80/20 Kural Önizleme</span>
                                                <span style={{ fontWeight: 700, color: ratio >= 80 ? '#34d399' : '#f59e0b' }}>
                                                    %{ratio} gerçek veri {ratio >= 80 ? '✓ Yeterli' : '⚠ Eşik altında'}
                                                </span>
                                            </div>
                                            <div style={{ height: 6, borderRadius: 100, background: '#0f1929', overflow: 'hidden' }}>
                                                <div style={{
                                                    width: `${Math.min(ratio, 100)}%`, height: '100%',
                                                    borderRadius: 100,
                                                    background: ratio >= 80
                                                        ? 'linear-gradient(90deg, #10b981, #34d399)'
                                                        : 'linear-gradient(90deg, #d97706, #f59e0b)',
                                                    transition: 'width 0.5s ease',
                                                }} />
                                            </div>
                                        </div>

                                        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                                            {flows.map((f, i) => (
                                                <FlowRow key={i} flow={f} index={i}
                                                    onUpdate={updFlow} onRemove={remFlow} materials={materials} />
                                            ))}
                                        </div>

                                        <button type="button" onClick={() => setFlows(p => [...p, EMPTY_FLOW()])}
                                            style={{
                                                width: '100%', marginTop: 14,
                                                padding: '14px 0', borderRadius: 12,
                                                background: 'transparent',
                                                border: '2px dashed rgba(255,255,255,0.09)',
                                                color: '#3d4f72', fontSize: 13.5, fontWeight: 600,
                                                cursor: 'pointer', transition: 'all 0.2s',
                                                fontFamily: 'var(--font-sans)',
                                            }}
                                            onMouseEnter={e => {
                                                e.currentTarget.style.borderColor = 'rgba(59,130,246,0.4)';
                                                e.currentTarget.style.color = '#60a5fa';
                                                e.currentTarget.style.background = 'rgba(59,130,246,0.04)';
                                            }}
                                            onMouseLeave={e => {
                                                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.09)';
                                                e.currentTarget.style.color = '#3d4f72';
                                                e.currentTarget.style.background = 'transparent';
                                            }}>
                                            + Tedarikçi Girdisi Ekle
                                        </button>
                                    </Card>
                                </div>

                                {/* ── Right sticky column ─────────────────────────────── */}
                                <div style={{ position: 'sticky', top: 84, display: 'flex', flexDirection: 'column', gap: 18 }}>

                                    {/* Summary */}
                                    <Card style={{ padding: '24px 28px' }}>
                                        <p style={{
                                            fontSize: 11.5, fontWeight: 700, letterSpacing: '0.07em',
                                            textTransform: 'uppercase', color: '#3d4f72', marginBottom: 18,
                                        }}>Hesaplama Özeti</p>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
                                            {[
                                                { l: 'Proses', v: form.process_name || '—' },
                                                { l: 'Üretim', v: form.net_mass_produced_ton ? `${form.net_mass_produced_ton} ton` : '—' },
                                                { l: 'Yakıt Miktarı', v: form.fuel_quantity ? `${form.fuel_quantity} m³` : '—' },
                                                { l: 'Tedarikçi Akışı', v: `${flows.length} kayıt` },
                                                { l: 'Gerçek Veri', v: `%${ratio}`, accent: ratio >= 80 },
                                                { l: 'AB Uyumu?', v: ratio >= 80 ? '✓ Evet' : '⚠ Hayır', accent: ratio >= 80, warn: ratio < 80 },
                                            ].map(({ l, v, accent, warn }) => (
                                                <div key={l} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                                                    <span style={{ fontSize: 12.5, color: '#3d4f72', flexShrink: 0 }}>{l}</span>
                                                    <span style={{
                                                        fontSize: 12.5, fontWeight: 600,
                                                        color: accent ? '#34d399' : warn ? '#f59e0b' : '#94a3b8',
                                                        textAlign: 'right', wordBreak: 'break-word', maxWidth: 140,
                                                    }}>{v}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </Card>

                                    {/* Materials panel */}
                                    {materials.length > 0 && (
                                        <Card style={{ padding: '20px 24px' }}>
                                            <p style={{
                                                fontSize: 11.5, fontWeight: 700, letterSpacing: '0.07em',
                                                textTransform: 'uppercase', color: '#3d4f72', marginBottom: 14,
                                            }}>Tanımlı Hammaddeler</p>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                                {materials.map(m => (
                                                    <div key={m.id} style={{
                                                        display: 'flex', alignItems: 'center', gap: 10,
                                                        padding: '8px 10px', borderRadius: 8,
                                                        background: 'var(--color-bg)',
                                                        border: '1px solid rgba(255,255,255,0.05)',
                                                    }}>
                                                        <span style={{
                                                            width: 22, height: 22, borderRadius: 6, flexShrink: 0,
                                                            background: 'rgba(59,130,246,0.12)',
                                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                            fontSize: 11, fontWeight: 700, color: '#60a5fa',
                                                            fontFamily: 'var(--font-mono)',
                                                        }}>{m.id}</span>
                                                        <span style={{
                                                            fontSize: 12.5, color: '#cbd5e1', flex: 1,
                                                            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                                                        }}>{m.name}</span>
                                                        <span style={{
                                                            fontSize: 10.5, fontWeight: 600, padding: '2px 7px', borderRadius: 5,
                                                            background: m.material_type === 'PRECURSOR' ? 'rgba(59,130,246,0.12)' : 'rgba(16,185,129,0.12)',
                                                            color: m.material_type === 'PRECURSOR' ? '#60a5fa' : '#34d399',
                                                            flexShrink: 0,
                                                        }}>{m.material_type}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </Card>
                                    )}

                                    {/* Error */}
                                    {error && (
                                        <div style={{
                                            padding: '14px 18px', borderRadius: 12,
                                            background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)',
                                            color: '#fca5a5', fontSize: 13, lineHeight: 1.55,
                                        }}>
                                            ⚠ {error}
                                        </div>
                                    )}

                                    {/* Info */}
                                    <div style={{
                                        padding: '14px 18px', borderRadius: 12,
                                        background: 'rgba(59,130,246,0.05)', border: '1px solid rgba(59,130,246,0.15)',
                                    }}>
                                        <p style={{ fontSize: 12.5, fontWeight: 600, color: '#60a5fa', marginBottom: 6 }}>
                                            ℹ %80/20 Kuralı Nedir?
                                        </p>
                                        <p style={{ fontSize: 12, color: '#4a5d82', lineHeight: 1.6 }}>
                                            Tedarikçi girdilerinin en az <strong style={{ color: '#94a3b8' }}>%80'i</strong> Gerçek
                                            Veri işaretli olmalıdır. Aksi hâlde sonuç{' '}
                                            <strong style={{ color: '#f87171' }}>NOT_REPORTABLE</strong> döner.
                                        </p>
                                    </div>

                                    {/* Submit */}
                                    <button type="submit" className="btn-primary animate-pulse-ring"
                                        disabled={loading}
                                        style={{ width: '100%', padding: '14px 0', fontSize: 15, borderRadius: 12 }}>
                                        {loading
                                            ? <><Spinner /> Hesaplanıyor…</>
                                            : '⚡ CBAM Hesapla →'}
                                    </button>
                                </div>
                            </div>
                        </form>
                    </>
                )}
            </div>

            {showModal && (
                <AddMaterialModal
                    onClose={() => setShowModal(false)}
                    onSuccess={(mat) => { setMaterials(p => [...p, mat]); setShowModal(false); }}
                />
            )}
        </div>
    );
}
