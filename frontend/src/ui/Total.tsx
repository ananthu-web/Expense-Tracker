import { rupees } from '../lib/format';
import { look } from '../lib/look';

export function Total({ label, value, income }: { label: string; value: number; income: boolean }) {
  const glow = income ? '16,185,129' : '244,63,94';
  return (
    <div
      style={{
        flex: 1,
        padding: 16,
        borderRadius: 24,
        backgroundColor: income ? '#173050' : '#2e234c',
        border: `1px solid ${look.cardBorder}`,
        boxShadow: `0 3px 6px rgba(${glow},0.3)`,
      }}
    >
      <div style={{ color: look.muted, fontSize: 12, fontWeight: 700 }}>{label}</div>
      <div style={{ color: income ? '#34d399' : '#fb7185', fontSize: 20, fontWeight: 800, marginTop: 4 }}>
        {rupees(value, 0)}
      </div>
    </div>
  );
}
