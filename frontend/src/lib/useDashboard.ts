import axios from 'axios';
import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from './api';
import type { Insight, Summary } from './types';
import { useDataStore } from '../store/useDataStore';

/** Loads the Dashboard data for a month (empty = latest). */
export function useDashboard(month: string) {
  const [data, setData] = useState<Summary | null>(null);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [error, setError] = useState('');
  const [tick, setTick] = useState(0); // bump to reload
  const version = useDataStore((s) => s.version); // changes when a transaction is saved

  useEffect(() => {
    let live = true;
    const q = month ? `?month=${month}` : '';
    Promise.all([
      axios.get<Summary>(`/api/analytics/summary${q}`),
      axios.get<Insight[]>(`/api/analytics/insights${q}`),
    ])
      .then(([s, i]) => {
        if (!live) return;
        setData(s.data);
        setInsights(i.data);
        setError('');
      })
      .catch((e: unknown) => {
        if (live) setError(getErrorMessage(e, 'Couldn’t load your data'));
      });
    return () => {
      live = false;
    };
  }, [month, tick, version]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { data, insights, loading: data === null && error === '', error, reload };
}
