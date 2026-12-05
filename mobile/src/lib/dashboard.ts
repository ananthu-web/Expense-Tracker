import { useEffect, useState } from "react";
import { api, getErrorMessage } from "@/lib/api";
import { useDataStore } from "@/store/data";

export interface Summary {
  summary: { income: number; expense: number; balance: number };
  availableMonths: string[];
  pieChartData: { name: string; value: number }[];
  trendData: { month: string; Income: number; Expense: number }[];
}

export interface Insight {
  id: number;
  type: "danger" | "success" | "warning" | "info";
  icon: string;
  title: string;
  message: string;
}

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/** "2026-12" -> "Dec 2026" */
export function monthLabel(m: string): string {
  const [y, mm] = m.split("-");
  return `${MONTHS[Number(mm) - 1] ?? mm} ${y}`;
}

/** 123456.5 -> "₹1,23,456.50" (Indian grouping) */
export function rupees(n: number, decimals = 2): string {
  const [int, dec] = Math.abs(n).toFixed(decimals).split(".");
  const last3 = int.slice(-3);
  const rest = int.slice(0, -3);
  const grouped = rest
    ? `${rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",")},${last3}`
    : last3;
  return `${n < 0 ? "-" : ""}₹${grouped}${dec ? `.${dec}` : ""}`;
}

/** Loads the Dashboard data for a month (empty = latest). */
export function useDashboard(month: string) {
  const [data, setData] = useState<Summary | null>(null);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [tick, setTick] = useState(0); // bump to reload
  const version = useDataStore((s) => s.version); // changes when a transaction is saved

  useEffect(() => {
    let live = true;
    const q = month ? `?month=${month}` : "";
    Promise.all([
      api.get<Summary>(`/api/analytics/summary${q}`),
      api.get<Insight[]>(`/api/analytics/insights${q}`),
    ])
      .then(([s, i]) => {
        if (!live) return;
        setData(s.data);
        setInsights(i.data);
        setError("");
      })
      .catch((e: unknown) => {
        if (live) setError(getErrorMessage(e, "Couldn’t load your data"));
      })
      .finally(() => {
        if (live) setRefreshing(false);
      });
    return () => {
      live = false;
    };
  }, [month, tick, version]);

  return {
    data,
    insights,
    loading: data === null && error === "",
    refreshing,
    error,
    reload: () => {
      setRefreshing(true);
      setTick((t) => t + 1);
    },
  };
}
