import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { categoryLook } from "@/components/categoryIcon";
import { HOME_BG, look } from "@/components/dashboard/look";
import type { Txn } from "@/components/EditTransaction";
import { api, getErrorMessage } from "@/lib/api";
import { rupees } from "@/lib/dashboard";
import { useDataStore } from "@/store/data";

type Day = {
  income: number;
  expense: number;
  count: number;
  transactions: Txn[];
};

const WEEK = ["S", "M", "T", "W", "T", "F", "S"];

function iso(y: number, m: number, d: number) {
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export default function Calendar() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const version = useDataStore((s) => s.version);
  const now = new Date();
  const [cur, setCur] = useState(
    new Date(now.getFullYear(), now.getMonth(), 1),
  );
  const [map, setMap] = useState<Record<string, Day> | null>(null);
  const [error, setError] = useState("");
  const [sel, setSel] = useState<string | null>(null);

  const y = cur.getFullYear();
  const m = cur.getMonth();
  const days = new Date(y, m + 1, 0).getDate();
  const lead = new Date(y, m, 1).getDay();
  const key = `${y}-${String(m + 1).padStart(2, "0")}`;
  const today = iso(now.getFullYear(), now.getMonth(), now.getDate());

  useEffect(() => {
    let live = true;
    api
      .get<Record<string, Day>>(`/api/analytics/calendar?month=${key}`)
      .then((r) => {
        if (!live) return;
        setMap(r.data);
        setError("");
      })
      .catch((e: unknown) => {
        if (live) setError(getErrorMessage(e, "Couldn’t load calendar"));
      });
    return () => {
      live = false;
    };
  }, [key, version]);

  const go = (delta: number) => {
    setMap(null);
    setSel(null);
    setCur(new Date(y, m + delta, 1));
  };

  const all = Object.values(map ?? {});
  const income = all.reduce((s, d) => s + d.income, 0);
  const expense = all.reduce((s, d) => s + d.expense, 0);
  const day = sel && map ? map[sel] : null;

  const cells: (number | null)[] = [
    ...Array<null>(lead).fill(null),
    ...Array.from({ length: days }, (_, i) => i + 1),
  ];

  return (
    <LinearGradient
      colors={HOME_BG}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ flex: 1 }}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: insets.top + 12,
          paddingBottom: insets.bottom + 40,
          paddingHorizontal: 20,
          gap: 16,
        }}
      >
        {/* Header */}
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <Pressable
            onPress={() => router.back()}
            hitSlop={10}
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "rgba(255,255,255,0.1)",
            }}
          >
            <ChevronLeft size={22} color="#fff" />
          </Pressable>
          <Text style={{ color: look.title, fontSize: 22, fontWeight: "800" }}>
            Calendar
          </Text>
        </View>

        {/* Month card */}
        <View
          style={{
            backgroundColor: look.solid,
            borderColor: look.cardBorder,
            borderWidth: 1,
            borderRadius: 28,
            padding: 18,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 14,
            }}
          >
            <Pressable onPress={() => go(-1)} hitSlop={10}>
              <ChevronLeft size={24} color={look.muted} />
            </Pressable>
            <Text style={{ color: "#fff", fontSize: 18, fontWeight: "800" }}>
              {cur.toLocaleString("en-US", { month: "long", year: "numeric" })}
            </Text>
            <Pressable onPress={() => go(1)} hitSlop={10}>
              <ChevronRight size={24} color={look.muted} />
            </Pressable>
          </View>

          <View style={{ flexDirection: "row", marginBottom: 6 }}>
            {WEEK.map((w, i) => (
              <Text
                key={i}
                style={{
                  width: `${100 / 7}%`,
                  textAlign: "center",
                  color: look.muted,
                  fontSize: 12,
                  fontWeight: "700",
                }}
              >
                {w}
              </Text>
            ))}
          </View>

          <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
            {cells.map((d, i) => {
              if (d === null)
                return (
                  <View
                    key={`b${i}`}
                    style={{ width: `${100 / 7}%`, height: 52 }}
                  />
                );
              const k = iso(y, m, d);
              const info = map?.[k];
              const on = sel === k;
              const isToday = k === today;
              return (
                <Pressable
                  key={k}
                  onPress={() => setSel(on ? null : k)}
                  style={{
                    width: `${100 / 7}%`,
                    height: 52,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <View
                    style={{
                      width: 40,
                      height: 44,
                      borderRadius: 14,
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 3,
                      backgroundColor: on ? "#6366f1" : "transparent",
                      borderWidth: isToday && !on ? 1.5 : 0,
                      borderColor: "#a5b4fc",
                    }}
                  >
                    <Text
                      style={{
                        color: "#fff",
                        fontWeight: on || isToday ? "800" : "600",
                        fontSize: 15,
                      }}
                    >
                      {d}
                    </Text>
                    <View style={{ flexDirection: "row", gap: 3, height: 5 }}>
                      {!!info?.income && <View style={dot("#34d399")} />}
                      {!!info?.expense && <View style={dot("#fb7185")} />}
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Month totals */}
        {map && (
          <View style={{ flexDirection: "row", gap: 10 }}>
            <Total label="Income" value={income} income />
            <Total label="Expenses" value={expense} income={false} />
          </View>
        )}

        {!map && !error && <ActivityIndicator color="#fff" />}
        {!!error && (
          <Text style={{ color: "#fb7185", textAlign: "center" }}>{error}</Text>
        )}

        {/* Selected day */}
        {sel && map && (
          <View
            style={{
              backgroundColor: look.solid,
              borderColor: look.cardBorder,
              borderWidth: 1,
              borderRadius: 28,
              padding: 18,
              gap: 4,
            }}
          >
            <Text style={{ color: "#fff", fontSize: 16, fontWeight: "800" }}>
              {new Date(`${sel}T00:00:00`).toLocaleDateString("en-IN", {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}
            </Text>
            {!day ? (
              <Text style={{ color: look.muted, marginTop: 6 }}>
                No transactions on this day
              </Text>
            ) : (
              <>
                <Text style={{ color: look.muted, marginBottom: 6 }}>
                  {day.count} transaction{day.count > 1 ? "s" : ""}
                </Text>
                {day.transactions.map((t) => {
                  const inc = t.type === "Income";
                  const { Icon, color } = categoryLook(t.category);
                  return (
                    <View
                      key={t._id}
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 12,
                        paddingVertical: 10,
                        borderTopWidth: 1,
                        borderTopColor: "rgba(255,255,255,0.1)",
                      }}
                    >
                      <View
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 20,
                          alignItems: "center",
                          justifyContent: "center",
                          backgroundColor: color + "26",
                        }}
                      >
                        <Icon size={19} color={color} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text
                          numberOfLines={1}
                          style={{ color: "#fff", fontWeight: "700" }}
                        >
                          {t.category}
                        </Text>
                        <Text
                          numberOfLines={1}
                          style={{
                            color: look.muted,
                            fontSize: 12,
                            marginTop: 2,
                          }}
                        >
                          {t.notes || t.type}
                        </Text>
                      </View>
                      <Text
                        style={{
                          color: inc ? "#34d399" : "#fb7185",
                          fontWeight: "800",
                        }}
                      >
                        {inc ? "+" : "-"}
                        {rupees(t.amount, 0)}
                      </Text>
                    </View>
                  );
                })}
              </>
            )}
          </View>
        )}
      </ScrollView>
    </LinearGradient>
  );
}

const dot = (c: string) =>
  ({ width: 5, height: 5, borderRadius: 3, backgroundColor: c }) as const;

function Total({
  label,
  value,
  income,
}: {
  label: string;
  value: number;
  income: boolean;
}) {
  return (
    <View
      style={{
        flex: 1,
        padding: 16,
        borderRadius: 24,
        backgroundColor: income ? "#173050" : "#2e234c",
        borderWidth: 1,
        borderColor: look.cardBorder,
        shadowColor: income ? "#10b981" : "#f43f5e",
        shadowOpacity: 0.3,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 3 },
        elevation: 8,
      }}
    >
      <Text style={{ color: look.muted, fontSize: 12, fontWeight: "700" }}>
        {label}
      </Text>
      <Text
        style={{
          color: income ? "#34d399" : "#fb7185",
          fontSize: 20,
          fontWeight: "800",
          marginTop: 4,
        }}
      >
        {rupees(value, 0)}
      </Text>
    </View>
  );
}
