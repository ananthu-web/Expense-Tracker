'use client';

import { useState } from 'react';
import { useDesktop } from '../lib/useDesktop';
import { monthLabel } from '../lib/format';
import { look } from '../lib/look';
import { useDashboard } from '../lib/useDashboard';
import { useRevealed } from '../lib/useWidth';
import { useAppStore } from '../store/useAppStore';
import { useAppReady } from '../store/useAppReadyStore';
import { BalanceCard } from '../ui/BalanceCard';
import { FlowChart } from '../ui/FlowChart';
import { InsightsRow } from '../ui/InsightsRow';
import { Reveal } from '../ui/Reveal';
import { Screen } from '../ui/Screen';
import { HomeSkeleton } from '../ui/Skeleton';
import { SpendingChart } from '../ui/SpendingChart';

function greeting() {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return 'Good Morning ☀️';
  if (h >= 12 && h < 18) return 'Good Afternoon 🌤️';
  if (h >= 18 && h < 22) return 'Good Evening 🌙';
  return 'Good Night 🌙';
}

export default function Home() {
  const desktop = useDesktop();
  const user = useAppStore((s) => s.user);
  const ready = useAppReady((s) => s.splashDone);
  const [month, setMonth] = useState('');
  const { data, insights, loading, error, reload } = useDashboard(month);
  const [flowRef, revealed] = useRevealed<HTMLDivElement>(ready && !!data);

  const firstName = user?.name?.split(' ')[0] ?? '';
  const activeMonth = month || data?.availableMonths[0] || '';

  return (
    <Screen gap={18}>
      {/* Header */}
      <Reveal index={0}>
        <div style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ gap: 14, flex: 1 }}>
            <div style={{ color: look.muted, fontWeight: 700, fontSize: 17, display: 'block' }}>
              {greeting()} <span style={{ color: look.accent }}>{firstName}! 👋</span>
            </div>
            <div style={{ color: look.title, fontSize: 20, fontWeight: 800 }}>Your Overview</div>
          </div>
        </div>
      </Reveal>

      {/* Month chips */}
      {data && (
        <Reveal index={1}>
          <div className="no-scrollbar" style={{ flexDirection: 'row', gap: 8, overflowX: 'auto' }}>
            {data.availableMonths.map((m) => {
              const on = m === activeMonth;
              return (
                <button
                  key={m}
                  onClick={() => setMonth(m)}
                  style={{
                    padding: '8px 14px',
                    borderRadius: 999,
                    backgroundColor: '#0a0d1a',
                    border: `1px solid ${on ? '#a24cf7' : 'rgba(255,255,255,0.08)'}`,
                    fontWeight: 700,
                    fontSize: 13,
                    color: on ? '#fff' : 'rgba(255,255,255,0.55)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {monthLabel(m)}
                </button>
              );
            })}
          </div>
        </Reveal>
      )}

      {loading && !data && <HomeSkeleton />}

      {error !== '' && (
        <button
          onClick={reload}
          style={{ padding: 14, borderRadius: 16, backgroundColor: 'rgba(244,63,94,0.12)', display: 'flex' }}
        >
          <div style={{ color: '#f43f5e', fontWeight: 600 }}>{error}</div>
          <div style={{ color: look.muted, marginTop: 2, fontSize: 12 }}>Tap to try again.</div>
        </button>
      )}

      {data && (
        <>
          <Reveal index={2}>
            <BalanceCard {...data.summary} />
          </Reveal>

          {insights.length > 0 && (
            <Reveal index={3} style={{ gap: 10 }}>
              <div style={{ color: look.title, fontWeight: 700 }}>✨ Smart Insights</div>
              <InsightsRow insights={insights} />
            </Reveal>
          )}

          <div style={{ flexDirection: desktop ? 'row' : 'column', gap: 18, alignItems: 'stretch' }}>
          {data.pieChartData.length > 0 && (
            <Reveal index={4} style={{ flex: 1 }}>
              <SpendingChart data={data.pieChartData} playKey={ready ? 1 : 0} />
            </Reveal>
          )}
          {data.trendData.length > 0 && (
            <Reveal index={5} style={{ flex: 1 }}>
              <div ref={flowRef}>
                <FlowChart data={data.trendData} play={revealed} playKey={1} />
              </div>
            </Reveal>
          )}
          </div>
        </>
      )}
    </Screen>
  );
}
