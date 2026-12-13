import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect } from "expo-router";
import { ChevronRight, TrendingDown, TrendingUp, X } from "lucide-react-native";
import { useCallback, useEffect, useState } from "react";
import {
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Card } from "@/components/dashboard/Card";
import { DailyChart } from "@/components/dashboard/DailyChart";
import { FlowChart } from "@/components/dashboard/FlowChart";
import { useHeaderHeight, useHeaderScroll } from "@/components/AppHeader";
import { AnalyticsSkeleton, RowsSkeleton } from "@/components/Skeleton";
import { Stagger } from "@/components/Reveal";
import { HOME_BG, look } from "@/components/dashboard/look";
import {
  PIE_COLORS,
  SpendingChart,
} from "@/components/dashboard/SpendingChart";
import type { Txn } from "@/components/EditTransaction";
import { api, getErrorMessage } from "@/lib/api";
import { monthLabel, rupees, type Summary } from "@/lib/dashboard";
import { useDataStore } from "@/store/data";

type Data = Summary & {
  changes: {
    incomeChange: number;
    expenseChange: number;
    balanceChange: number;
  };
  currentMonthLabel: string;
};
type Period = "monthly" | "yearly" | "all";

const PERIODS: { id: Period; label: string }[] = [
  { id: "monthly", label: "Monthly" },
  { id: "yearly", label: "Yearly" },
  { id: "all", label: "All time" },
];

export default function Analytics() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const headerScroll = useHeaderScroll("analytics");
  const version = useDataStore((s) => s.version);
  const [period, setPeriod] = useState<Period>("monthly");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [tick, setTick] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [daily, setDaily] = useState<Record<string, number>>({});

  const years = [
    ...new Set((data?.availableMonths ?? []).map((m) => m.slice(0, 4))),
  ];
  const activeMonth = month || data?.availableMonths[0] || "";
  const activeYear = year || years[0] || String(new Date().getFullYear());

  const query =
    period === "monthly"
      ? activeMonth
        ? `?month=${activeMonth}`
        : ""
      : period === "yearly"
        ? `?filter=yearly&year=${activeYear}`
        : "?filter=all";

  // Reload when the tab opens, the filter changes, or a transaction changes
  useFocusEffect(
    useCallback(() => {
      setTick((n) => n + 1);
    }, []),
  );
  useEffect(() => {
    let live = true;
    api
      .get<Data>(`/api/analytics/summary${query}`)
      .then((r) => {
        if (!live) return;
        setData(r.data);
        setError("");
      })
      .catch((e: unknown) => {
        if (live) setError(getErrorMessage(e, "Couldn’t load analytics"));
      })
      .finally(() => {
        if (live) setRefreshing(false);
      });
    return () => {
      live = false;
    };
  }, [query, tick, version]);

  // Daily spending line (monthly view only)
  useEffect(() => {
    if (period !== "monthly" || !activeMonth) return;
    let live = true;
    api
      .get<Record<string, { expense: number }>>(
        `/api/analytics/calendar?month=${activeMonth}`,
      )
      .then((r) => {
        if (!live) return;
        setDaily(
          Object.fromEntries(
            Object.entries(r.data).map(([k, v]) => [k, v.expense]),
          ),
        );
      })
      .catch(() => {
        if (live) setDaily({});
      });
    return () => {
      live = false;
    };
  }, [period, activeMonth, tick, version]);

  const chips =
    period === "monthly"
      ? (data?.availableMonths ?? []).map((m) => ({
          id: m,
          label: monthLabel(m),
        }))
      : period === "yearly"
        ? years.map((y) => ({ id: y, label: y }))
        : [];
  const activeChip = period === "monthly" ? activeMonth : activeYear;

  const total = data?.pieChartData.reduce((s, d) => s + d.value, 0) ?? 0;

  return (
    <LinearGradient
      colors={HOME_BG}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ flex: 1 }}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            tintColor="#fff"
            onRefresh={() => {
              setRefreshing(true);
              setTick((n) => n + 1);
            }}
          />
        }
        {...headerScroll}
        contentContainerStyle={{
          paddingTop: headerHeight + 12,
          paddingBottom: insets.bottom + 120,
          paddingHorizontal: 20,
          gap: 16,
        }}
      >
        <Stagger>
          <Text style={{ color: look.title, fontSize: 22, fontWeight: "800" }}>
            Analytics
          </Text>

          {/* Period toggle */}
          <View
            style={{
              flexDirection: "row",
              padding: 4,
              borderRadius: 18,
              backgroundColor: "rgba(0,0,0,0.25)",
            }}
          >
            {PERIODS.map((p) => (
              <Pressable
                key={p.id}
                onPress={() => setPeriod(p.id)}
                style={{
                  flex: 1,
                  alignItems: "center",
                  paddingVertical: 10,
                  borderRadius: 14,
                  backgroundColor: period === p.id ? "#000" : "transparent",
                }}
              >
                <Text
                  style={{
                    fontWeight: "700",
                    color: period === p.id ? "#fff" : look.muted,
                  }}
                >
                  {p.label}
                </Text>
              </Pressable>
            ))}
          </View>

          {chips.length > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8 }}
            >
              {chips.map((c) => (
                <Pressable
                  key={c.id}
                  onPress={() =>
                    period === "monthly" ? setMonth(c.id) : setYear(c.id)
                  }
                  style={{
                    paddingHorizontal: 16,
                    paddingVertical: 8,
                    borderRadius: 999,
                    backgroundColor:
                      c.id === activeChip ? "#000" : "rgba(255,255,255,0.08)",
                  }}
                >
                  <Text
                    style={{
                      color: c.id === activeChip ? "#fff" : look.muted,
                      fontWeight: "700",
                      fontSize: 13,
                    }}
                  >
                    {c.label}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          )}

          {!data ? (
            error ? (
              <Text
                style={{ color: "#fb7185", textAlign: "center", marginTop: 30 }}
              >
                {error}
              </Text>
            ) : (
              <AnalyticsSkeleton />
            )
          ) : (
            <>
              {/* Totals with change vs the previous period */}
              <View style={{ gap: 10 }}>
                <Stat
                  label="Income"
                  value={data.summary.income}
                  change={data.changes.incomeChange}
                  goodWhenUp
                  tone="income"
                  show={period !== "all"}
                />
                <Stat
                  label="Expenses"
                  value={data.summary.expense}
                  change={data.changes.expenseChange}
                  goodWhenUp={false}
                  tone="expense"
                  show={period !== "all"}
                />
                <Stat
                  label="Net Balance"
                  value={data.summary.balance}
                  change={data.changes.balanceChange}
                  goodWhenUp
                  tone="balance"
                  show={period !== "all"}
                />
              </View>

              {data.pieChartData.length > 0 ? (
                <>
                  <SpendingChart data={data.pieChartData} onSelect={setPick} />

                  {/* Every category, biggest first. Tap for its transactions */}
                  <Card>
                    <Text
                      style={{
                        color: look.title,
                        fontWeight: "700",
                        marginBottom: 14,
                      }}
                    >
                      Where it went
                    </Text>
                    <Text
                      style={{
                        color: look.muted,
                        fontSize: 12,
                        marginTop: -8,
                        marginBottom: 14,
                      }}
                    >
                      Tap a row to see its transactions
                    </Text>
                    <View style={{ gap: 16 }}>
                      {data.pieChartData.map((d, i) => {
                        const pct = total ? (d.value / total) * 100 : 0;
                        const col = PIE_COLORS[i % PIE_COLORS.length];
                        return (
                          <Pressable
                            key={d.name}
                            onPress={() => setPick(d.name)}
                            style={{
                              backgroundColor: "rgba(255,255,255,0.06)",
                              borderRadius: 16,
                              padding: 12,
                            }}
                          >
                            <View
                              style={{
                                flexDirection: "row",
                                justifyContent: "space-between",
                                marginBottom: 7,
                              }}
                            >
                              <Text
                                style={{ color: "#fff", fontWeight: "700" }}
                              >
                                {d.name}
                              </Text>
                              <Text
                                style={{ color: "#fff", fontWeight: "800" }}
                              >
                                {rupees(d.value, 0)}
                                <Text
                                  style={{
                                    color: look.muted,
                                    fontWeight: "600",
                                  }}
                                >
                                  {"  "}
                                  {pct.toFixed(0)}%
                                </Text>
                                <Text> </Text>
                                <ChevronRight size={14} color={look.muted} />
                              </Text>
                            </View>
                            <View
                              style={{
                                height: 8,
                                borderRadius: 4,
                                backgroundColor: look.track,
                              }}
                            >
                              <View
                                style={{
                                  height: 8,
                                  borderRadius: 4,
                                  width: `${Math.max(pct, 2)}%`,
                                  backgroundColor: col,
                                }}
                              />
                            </View>
                          </Pressable>
                        );
                      })}
                    </View>
                  </Card>
                </>
              ) : (
                <Card>
                  <Text style={{ color: look.muted, textAlign: "center" }}>
                    No expenses in {data.currentMonthLabel || "this period"}
                  </Text>
                </Card>
              )}

              {period === "monthly" && activeMonth && (
                <DailyChart
                  daily={daily}
                  label={activeMonth}
                  days={new Date(
                    Number(activeMonth.slice(0, 4)),
                    Number(activeMonth.slice(5, 7)),
                    0,
                  ).getDate()}
                />
              )}

              <FlowChart data={data.trendData} />
            </>
          )}
        </Stagger>
      </ScrollView>

      {pick && (
        <CategorySheet
          name={pick}
          query={query}
          onClose={() => setPick(null)}
        />
      )}
    </LinearGradient>
  );
}

function Stat({
  label,
  value,
  change,
  goodWhenUp,
  tone,
  show,
}: {
  label: string;
  value: number;
  change: number;
  goodWhenUp: boolean;
  tone: "income" | "expense" | "balance";
  show: boolean;
}) {
  const up = change >= 0;
  const good = up === goodWhenUp;
  const col = good ? "#34d399" : "#fb7185";
  const Arrow = up ? TrendingUp : TrendingDown;
  const t = {
    income: { glow: "#10b981", shade: "#173050", text: "#34d399" },
    expense: { glow: "#f43f5e", shade: "#2e234c", text: "#fb7185" },
    balance: { glow: "#6366f1", shade: "#1f2459", text: "#a5b4fc" },
  }[tone];
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        padding: 18,
        borderRadius: 24,
        backgroundColor: t.shade,
        borderWidth: 1,
        borderColor: look.cardBorder,
        shadowColor: t.glow,
        shadowOpacity: 0.3,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 3 },
        elevation: 8,
      }}
    >
      <View>
        <Text style={{ color: look.muted, fontSize: 12, fontWeight: "700" }}>
          {label}
        </Text>
        <Text
          style={{
            color: t.text,
            fontSize: 22,
            fontWeight: "800",
            marginTop: 3,
          }}
        >
          {rupees(value, 0)}
        </Text>
      </View>
      {show && (
        <View style={{ alignItems: "flex-end" }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
            <Arrow size={16} color={col} />
            <Text style={{ color: col, fontWeight: "800" }}>
              {Math.abs(change).toFixed(0)}%
            </Text>
          </View>
          <Text style={{ color: look.muted, fontSize: 11, marginTop: 2 }}>
            vs last period
          </Text>
        </View>
      )}
    </View>
  );
}

/** Bottom sheet: the transactions behind one category. */
function CategorySheet({
  name,
  query,
  onClose,
}: {
  name: string;
  query: string;
  onClose: () => void;
}) {
  const [items, setItems] = useState<Txn[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const sep = query ? "&" : "?";
    api
      .get<Txn[]>(
        `/api/analytics/category-transactions${query}${sep}category=${encodeURIComponent(name)}`,
      )
      .then((r) => setItems(r.data))
      .catch((e: unknown) => setError(getErrorMessage(e, "Could not load")));
  }, [name, query]);

  const sum = items?.reduce((s, t) => s + t.amount, 0) ?? 0;

  return (
    <Modal transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: "flex-end" }}>
        <Pressable
          onPress={onClose}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.55)",
          }}
        />
        <View
          style={{
            maxHeight: "75%",
            backgroundColor: "#18204a",
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
            borderWidth: 1,
            borderColor: look.cardBorder,
            padding: 20,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 14,
            }}
          >
            <View>
              <Text style={{ color: "#fff", fontSize: 20, fontWeight: "800" }}>
                {name}
              </Text>
              {items && (
                <Text style={{ color: look.muted, marginTop: 2 }}>
                  {items.length} transactions · {rupees(sum, 0)}
                </Text>
              )}
            </View>
            <Pressable onPress={onClose} hitSlop={10}>
              <X color={look.muted} size={22} />
            </Pressable>
          </View>
          {!items ? (
            error ? (
              <Text style={{ color: "#fb7185" }}>{error}</Text>
            ) : (
              <RowsSkeleton count={4} />
            )
          ) : (
            <ScrollView showsVerticalScrollIndicator={false}>
              {items.map((t) => (
                <View
                  key={t._id}
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    paddingVertical: 12,
                    borderBottomWidth: 1,
                    borderBottomColor: "rgba(255,255,255,0.1)",
                  }}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: "#fff", fontWeight: "700" }}>
                      {t.notes || t.type}
                    </Text>
                    <Text
                      style={{ color: look.muted, fontSize: 12, marginTop: 2 }}
                    >
                      {new Date(t.date).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </Text>
                  </View>
                  <Text style={{ color: "#fb7185", fontWeight: "800" }}>
                    {rupees(t.amount, 0)}
                  </Text>
                </View>
              ))}
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}
