import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect } from "expo-router";
import { Search } from "lucide-react-native";
import { useCallback, useMemo, useState } from "react";
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  SectionList,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight, useHeaderScroll } from "@/components/AppHeader";
import { RowsSkeleton } from "@/components/Skeleton";
import { Reveal } from "@/components/Reveal";
import { HOME_BG, look } from "@/components/dashboard/look";
import EditTransaction, { type Txn } from "@/components/EditTransaction";
import TransactionRow from "@/components/TransactionRow";
import { api, getErrorMessage } from "@/lib/api";
import { monthLabel, rupees } from "@/lib/dashboard";
import { useCategoryStore } from "@/store/categories";
import { useDataStore } from "@/store/data";

const FILTERS = ["All", "Expense", "Income"] as const;

function dayKey(iso: string) {
  const d = new Date(iso);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

/** "Today", "Yesterday" or "Mon, 3 Dec". */
function dayTitle(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const y = new Date();
  y.setDate(now.getDate() - 1);
  if (dayKey(iso) === dayKey(now.toISOString())) return "Today";
  if (dayKey(iso) === dayKey(y.toISOString())) return "Yesterday";
  return d.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: d.getFullYear() === now.getFullYear() ? undefined : "numeric",
  });
}

export default function Transactions() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const headerScroll = useHeaderScroll("transactions");
  const [items, setItems] = useState<Txn[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [editing, setEditing] = useState<Txn | null>(null);
  const [month, setMonth] = useState(""); // "" = latest month, "ALL" = everything

  const load = useCallback(async () => {
    try {
      const { data } = await api.get<Txn[]>("/api/transactions");
      setItems(data);
      setError("");
    } catch (e) {
      setError(getErrorMessage(e, "Could not load transactions"));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Reload whenever this tab opens (new items may have been added)
  useFocusEffect(
    useCallback(() => {
      void load();
      void useCategoryStore
        .getState()
        .load()
        .catch(() => {});
    }, [load]),
  );

  const months = useMemo(
    () => [...new Set(items.map((t) => t.date.slice(0, 7)))].sort().reverse(),
    [items],
  );
  const activeMonth = month || months[0] || "ALL";

  const { sections, income, expense, count, revealOrder } = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = items.filter(
      (t) =>
        (activeMonth === "ALL" || t.date.startsWith(activeMonth)) &&
        (filter === "All" || t.type === filter) &&
        (!q ||
          t.category.toLowerCase().includes(q) ||
          (t.notes ?? "").toLowerCase().includes(q) ||
          String(t.amount).includes(q)),
    );
    const groups: { key: string; title: string; data: Txn[] }[] = [];
    let inc = 0;
    let exp = 0;
    for (const t of list) {
      if (t.type === "Income") inc += t.amount;
      else exp += t.amount;
      const last = groups[groups.length - 1];
      if (last && last.key === dayKey(t.date)) last.data.push(t);
      else
        groups.push({
          key: dayKey(t.date),
          title: dayTitle(t.date),
          data: [t],
        });
    }
    // First rows (across sections) get a staggered fade-in.
    const order = new Map<string, number>();
    groups
      .flatMap((g) => g.data)
      .slice(0, 12)
      .forEach((t, i) => order.set(t._id, i));
    return {
      sections: groups,
      income: inc,
      expense: exp,
      count: list.length,
      revealOrder: order,
    };
  }, [items, query, filter, activeMonth]);

  const remove = (t: Txn) =>
    Alert.alert("Delete transaction?", `${t.category} · ₹${t.amount}`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await api.delete(`/api/transactions/${t._id}`);
            setItems((l) => l.filter((x) => x._id !== t._id));
            useDataStore.getState().bump();
          } catch (e) {
            Alert.alert("Error", getErrorMessage(e, "Could not delete"));
          }
        },
      },
    ]);

  return (
    <LinearGradient
      colors={HOME_BG}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ flex: 1 }}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <SectionList
          sections={sections}
          keyExtractor={(t) => t._id}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          onScrollBeginDrag={Keyboard.dismiss}
          showsVerticalScrollIndicator={false}
          stickySectionHeadersEnabled={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              tintColor="#fff"
              onRefresh={() => {
                setRefreshing(true);
                void load();
              }}
            />
          }
          {...headerScroll}
          contentContainerStyle={{
            paddingTop: headerHeight + 12,
            paddingBottom: insets.bottom + 120,
            paddingHorizontal: 20,
          }}
          ListHeaderComponent={
            <Reveal index={0} style={{ gap: 14, marginBottom: 8 }}>
              <Text
                style={{ color: look.title, fontSize: 22, fontWeight: "800" }}
              >
                Transactions
              </Text>

              {/* Month chips */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 8 }}
              >
                {["ALL", ...months].map((m) => {
                  const on = m === activeMonth;
                  return (
                    <Pressable
                      key={m}
                      onPress={() => setMonth(m)}
                      style={{
                        paddingHorizontal: 16,
                        paddingVertical: 8,
                        borderRadius: 999,
                        backgroundColor: on ? "#000" : "rgba(255,255,255,0.08)",
                      }}
                    >
                      <Text
                        style={{
                          color: on ? "#fff" : look.muted,
                          fontWeight: "700",
                          fontSize: 13,
                        }}
                      >
                        {m === "ALL" ? "All time" : monthLabel(m)}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              {/* Totals for what is shown */}
              <View style={{ flexDirection: "row", gap: 10 }}>
                <Total label="Income" value={income} income />
                <Total label="Expenses" value={expense} income={false} />
              </View>

              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                  paddingHorizontal: 14,
                  borderRadius: 18,
                  backgroundColor: "rgba(255,255,255,0.08)",
                  borderWidth: 1,
                  borderColor: look.cardBorder,
                }}
              >
                <Search size={18} color={look.muted} />
                <TextInput
                  value={query}
                  onChangeText={setQuery}
                  placeholder="Search category, note or amount"
                  placeholderTextColor="rgba(255,255,255,0.35)"
                  style={{ flex: 1, color: "#fff", paddingVertical: 13 }}
                />
              </View>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                {FILTERS.map((f) => (
                  <Pressable
                    key={f}
                    onPress={() => setFilter(f)}
                    style={{
                      paddingHorizontal: 16,
                      paddingVertical: 8,
                      borderRadius: 999,
                      backgroundColor:
                        filter === f ? "#000" : "rgba(255,255,255,0.08)",
                    }}
                  >
                    <Text
                      style={{
                        color: filter === f ? "#fff" : look.muted,
                        fontWeight: "700",
                        fontSize: 13,
                      }}
                    >
                      {f}
                    </Text>
                  </Pressable>
                ))}
                <Text
                  style={{
                    color: look.muted,
                    fontSize: 12,
                    marginLeft: "auto",
                  }}
                >
                  {count} total
                </Text>
              </View>
            </Reveal>
          }
          ListEmptyComponent={
            loading ? (
              <RowsSkeleton count={7} />
            ) : (
              <Text
                style={{
                  color: error ? "#fb7185" : look.muted,
                  textAlign: "center",
                  marginTop: 40,
                }}
              >
                {error || "No transactions found"}
              </Text>
            )
          }
          renderSectionHeader={({ section }) => (
            <Text
              style={{
                color: look.muted,
                fontSize: 12,
                fontWeight: "800",
                letterSpacing: 1,
                textTransform: "uppercase",
                marginTop: 16,
                marginBottom: 8,
                marginLeft: 4,
              }}
            >
              {section.title}
            </Text>
          )}
          renderItem={({ item: t }) => {
            const row = (
              <TransactionRow
                t={t}
                onPress={() => setEditing(t)}
                onLongPress={() => remove(t)}
              />
            );
            // Only the first rows fade in one by one; the rest just appear.
            const i = revealOrder.get(t._id);
            return i === undefined ? row : <Reveal index={i + 1}>{row}</Reveal>;
          }}
        />
      </KeyboardAvoidingView>
      {editing && (
        <EditTransaction
          txn={editing}
          onClose={() => setEditing(null)}
          onDelete={() => {
            const t = editing;
            setEditing(null);
            setTimeout(() => remove(t), 300);
          }}
          onSaved={() => {
            setEditing(null);
            useDataStore.getState().bump();
            void load();
          }}
        />
      )}
    </LinearGradient>
  );
}

function Total({
  label,
  value,
  income,
}: {
  label: string;
  value: number;
  income: boolean;
}) {
  const glow = income ? "#10b981" : "#f43f5e";
  const shade = income ? "#173050" : "#2e234c";
  return (
    <View
      style={{
        flex: 1,
        padding: 16,
        borderRadius: 24,
        backgroundColor: shade,
        borderWidth: 1,
        borderColor: look.cardBorder,
        shadowColor: glow,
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
