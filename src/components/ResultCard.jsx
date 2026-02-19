export default function ResultCard({ data, onReset }) {
    const ok = data.report_status === 'REPORTABLE';
    const ratio = Math.round(data.actual_data_ratio * 100);

    const Metric = ({ label, value, unit, accent }) => (
        <div style={{
            padding: '16px 18px', borderRadius: 12,
            background: accent ? 'rgba(59,130,246,0.07)' : 'var(--color-bg)',
            border: accent ? '1px solid rgba(59,130,246,0.2)' : '1px solid rgba(255,255,255,0.05)',
        }}>
            <p style={{
                fontSize: 11.5, fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase',
                color: '#3d4f72', marginBottom: 6
            }}>{label}</p>
            <p style={{
                fontSize: 18, fontWeight: 800, color: accent ? '#60a5fa' : '#e2e8f0',
                letterSpacing: '-0.02em', lineHeight: 1.2
            }}>
                {value}
                {unit && <span style={{ fontSize: 12, fontWeight: 400, color: '#4a5d82', marginLeft: 5 }}>{unit}</span>}
            </p>
        </div>
    );

    return (
        <div className="animate-fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {/* Status banner */}
            <div style={{
                padding: '24px 28px', borderRadius: 18,
                background: ok ? 'rgba(16,185,129,0.07)' : 'rgba(239,68,68,0.07)',
                border: `1px solid ${ok ? 'rgba(16,185,129,0.25)' : 'rgba(239,68,68,0.25)'}`,
            }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 18 }}>
                    <div style={{
                        width: 52, height: 52, borderRadius: 14, flexShrink: 0,
                        background: ok ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 24,
                    }}>
                        {ok ? '✅' : '⚠️'}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 8 }}>
                            <span style={{
                                display: 'inline-flex', alignItems: 'center', gap: 6,
                                fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase',
                                padding: '4px 12px', borderRadius: 100,
                                background: ok ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
                                border: `1px solid ${ok ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}`,
                                color: ok ? '#34d399' : '#f87171',
                            }}>
                                <span style={{
                                    width: 6, height: 6, borderRadius: '50%',
                                    background: ok ? '#34d399' : '#f87171',
                                }} />
                                {data.report_status}
                            </span>
                            <span style={{ fontSize: 12.5, color: '#3d4f72' }}>Proses #{data.process_id}</span>
                        </div>
                        <h2 style={{
                            fontSize: '1.2rem', fontWeight: 800, color: '#f1f5f9',
                            letterSpacing: '-0.02em', marginBottom: 6
                        }}>
                            {data.process_name}
                        </h2>
                        <p style={{ fontSize: 13.5, lineHeight: 1.55, color: ok ? '#6ee7b7' : '#fca5a5' }}>
                            {ok
                                ? 'Bu hesaplama AB CBAM mevzuatına göre raporlanabilir. Gerçek veri oranı eşiği sağlanmıştır.'
                                : 'Bu hesaplama raporlanamaz. Gerçek veri oranı %80 eşiğinin altında kalmıştır.'}
                        </p>
                    </div>
                </div>

                {/* Gap notes */}
                {!ok && data.gap_register_notes && (
                    <div style={{
                        marginTop: 18, padding: '14px 18px', borderRadius: 12,
                        background: 'rgba(239,68,68,0.06)',
                        border: '1px solid rgba(239,68,68,0.15)',
                    }}>
                        <p style={{
                            fontSize: 11.5, fontWeight: 700, letterSpacing: '0.06em',
                            textTransform: 'uppercase', color: '#f87171', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6
                        }}>
                            ⚠ Gap Register Notları
                        </p>
                        <p style={{ fontSize: 13.5, color: '#94a3b8', lineHeight: 1.65 }}>
                            {data.gap_register_notes}
                        </p>
                    </div>
                )}
            </div>

            {/* Metrics */}
            <div style={{
                background: 'var(--color-surface)',
                border: '1px solid rgba(255,255,255,0.07)',
                borderRadius: 18, padding: '24px 28px',
            }}>
                <p style={{
                    fontSize: 11.5, fontWeight: 700, letterSpacing: '0.07em',
                    textTransform: 'uppercase', color: '#3d4f72', marginBottom: 18
                }}>
                    Hesaplama Sonuçları
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
                    <Metric label="SEE — Spesifik Gömülü Emisyon"
                        value={data.see_tco2e_per_ton?.toFixed(4)} unit="tCO₂e/ton" accent />
                    <Metric label="Gerçek Veri Oranı"
                        value={`%${ratio}`} accent={ratio >= 80} />
                    <Metric label="Doğrudan Yanma Emisyonu"
                        value={data.direct_emission_tco2e?.toFixed(4)} unit="tCO₂e" />
                    <Metric label="Tedarikçi Emisyonu"
                        value={data.total_supplier_emission_tco2e?.toFixed(4)} unit="tCO₂e" />
                    <Metric label="Enerji Tüketimi (AD)"
                        value={data.activity_data_mj?.toFixed(1)} unit="MJ" />
                    <Metric label="Raporlama Dönemi"
                        value={data.reporting_period || '—'} />
                </div>

                {/* Progress bar */}
                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 8 }}>
                        <span style={{ color: '#4a5d82', fontWeight: 500 }}>Gerçek Veri Oranı</span>
                        <span style={{ fontWeight: 700, color: ratio >= 80 ? '#34d399' : '#f87171' }}>
                            %{ratio} / %80 eşiği
                        </span>
                    </div>
                    <div style={{ height: 7, borderRadius: 100, background: 'var(--color-bg)', overflow: 'hidden' }}>
                        <div style={{
                            height: '100%', borderRadius: 100,
                            width: `${Math.min(ratio, 100)}%`,
                            background: ratio >= 80
                                ? 'linear-gradient(90deg, #10b981, #34d399)'
                                : 'linear-gradient(90deg, #dc2626, #ef4444)',
                            transition: 'width 1.2s cubic-bezier(.22,.68,0,1)',
                        }} />
                    </div>
                    <p style={{ fontSize: 11.5, color: '#2a3550', marginTop: 5 }}>
                        ▲ %80 eşiğinin{' '}
                        {ratio >= 80
                            ? <span style={{ color: '#34d399' }}>üzerinde — REPORTABLE ✓</span>
                            : <span style={{ color: '#f87171' }}>altında — NOT_REPORTABLE</span>}
                    </p>
                </div>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: 12 }}>
                <button onClick={onReset} className="btn-secondary" style={{ flex: 1, padding: '13px 0' }}>
                    ← Yeni Hesaplama
                </button>
                <button
                    onClick={() => {
                        const b = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
                        const u = URL.createObjectURL(b);
                        const a = document.createElement('a');
                        a.href = u; a.download = `cbam-report-${data.process_id}.json`;
                        a.click(); URL.revokeObjectURL(u);
                    }}
                    className="btn-primary" style={{ flex: 1, padding: '13px 0' }}>
                    ⬇ Raporu İndir
                </button>
            </div>
        </div>
    );
}
