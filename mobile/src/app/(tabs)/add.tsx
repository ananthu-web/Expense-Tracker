import { DateField } from "@/components/DateField";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useRouter } from "expo-router";
import { ArrowRight, TrendingDown, TrendingUp } from "lucide-react-native";
import { useCallback, useRef, useState, type ComponentRef } from "react";
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight, useHeaderScroll } from "@/components/AppHeader";
import { Stagger } from "@/components/Reveal";
import { HOME_BG, look } from "@/components/dashboard/look";
import { isAxiosError } from "axios";
import { api, getErrorMessage } from "@/lib/api";
import { useCategoryStore } from "@/store/categories";
import { useDataStore } from "@/store/data";
import { useOfflineStore } from "@/store/offline";

const HINTS: Record<string, string> = {
  Entertainment: "e.g., Movie, Concert, Gaming...",
  Creditors: "Who do you owe? (e.g., John, Bank)",
  Debtors: "Who owes you? (e.g., Alice, Client)",
  Bills: "What kind of bill? (Electricity, Water)",
  Food: "e.g., Groceries, Restaurant, Snacks",
  Shopping: "e.g., Clothes, Electronics...",
  "Personal Care": "e.g., Salon, Skincare, Cosmetics...",
  "Health & Fitness": "e.g., Gym, Yoga, Supplement...",
};

/** Local date as YYYY-MM-DD (no timezone shift). */
function ymd(d: Date) {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export default function Add() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const headerScroll = useHeaderScroll("add");
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const sectionBottom = useRef(0); // bottom of the category + note section
  const viewHeight = useRef(0); // visible height of the scroll area
  const router = useRouter();
  const [type, setType] = useState<"Expense" | "Income">("Expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [notes, setNotes] = useState("");
  const [date, setDate] = useState(new Date());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const items = useCategoryStore((s) => s.items);

  // Re-read the list whenever this tab is opened (it may have changed in Account)
  useFocusEffect(
    useCallback(() => {
      void useCategoryStore
        .getState()
        .load()
        .catch(() => {});
    }, []),
  );

  const isExpense = type === "Expense";
  const accent = isExpense ? "#f43f5e" : "#10b981";
  const categories = items.filter((c) => c.type === type).map((c) => c.name);
  const finalCategory = category;

  const pickType = (t: "Expense" | "Income") => {
    setType(t);
    setCategory("");
  };

  const save = async () => {
    const value = parseFloat(amount);
    if (!value || value <= 0) return setError("Enter a valid amount");
    if (!category) return setError("Please select a category");
    Keyboard.dismiss();
    setError("");
    setLoading(true);
    const body = {
      type,
      amount: value,
      category: finalCategory,
      date: ymd(date),
      notes: notes.trim(),
    };
    try {
      try {
        await api.post("/api/transactions", body);
        useDataStore.getState().bump();
      } catch (e) {
        // No response from the server = offline: keep it on the phone
        if (isAxiosError(e) && !e.response) {
          await useOfflineStore.getState().enqueue(body);
          Alert.alert(
            "Saved offline",
            "No internet. It will sync when you're back online.",
          );
        } else throw e;
      }
      setAmount("");
      setCategory("");
      setNotes("");
      setDate(new Date());
      router.navigate("/home");
    } catch (e) {
      setError(getErrorMessage(e, "Failed to save transaction"));
    } finally {
      setLoading(false);
    }
  };

  const box = {
    backgroundColor: "rgba(255,255,255,0.08)",
    borderColor: "rgba(255,255,255,0.14)",
    borderWidth: 1,
    borderRadius: 18,
  } as const;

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
        <ScrollView
          ref={scrollRef}
          onLayout={(e) => {
            viewHeight.current = e.nativeEvent.layout.height;
          }}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
          {...headerScroll}
          contentContainerStyle={{
            paddingTop: headerHeight + 12,
            paddingBottom: insets.bottom + 120,
            paddingHorizontal: 20,
            gap: 18,
          }}
        >
          <Stagger>
            <Text
              style={{ color: look.title, fontSize: 22, fontWeight: "800" }}
            >
              Add Transaction
            </Text>

            {/* Type toggle */}
            <View
              style={{
                flexDirection: "row",
                padding: 4,
                borderRadius: 18,
                backgroundColor: "rgba(0,0,0,0.25)",
              }}
            >
              {(["Expense", "Income"] as const).map((t) => {
                const on = type === t;
                const Icon = t === "Expense" ? TrendingDown : TrendingUp;
                return (
                  <Pressable
                    key={t}
                    onPress={() => pickType(t)}
                    style={{
                      flex: 1,
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 8,
                      paddingVertical: 11,
                      borderRadius: 14,
                      backgroundColor: on
                        ? t === "Expense"
                          ? "#f43f5e"
                          : "#10b981"
                        : "transparent",
                    }}
                  >
                    <Icon size={16} color={on ? "#fff" : look.muted} />
                    <Text
                      style={{
                        fontWeight: "700",
                        color: on ? "#fff" : look.muted,
                      }}
                    >
                      {t}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Amount */}
            <View
              style={[
                box,
                {
                  flexDirection: "row",
                  alignItems: "center",
                  paddingHorizontal: 16,
                  borderColor: amount ? accent : "rgba(255,255,255,0.14)",
                },
              ]}
            >
              <Text
                style={{ color: look.muted, fontSize: 26, fontWeight: "600" }}
              >
                ₹
              </Text>
              <TextInput
                value={amount}
                onChangeText={(t) => {
                  setAmount(t.replace(/[^0-9.]/g, ""));
                  setError("");
                }}
                placeholder="0.00"
                placeholderTextColor="rgba(255,255,255,0.3)"
                keyboardType="decimal-pad"
                style={{
                  flex: 1,
                  color: "#fff",
                  fontSize: 32,
                  fontWeight: "800",
                  paddingVertical: 14,
                  paddingLeft: 8,
                }}
              />
            </View>

            {/* Date */}
            <View style={{ gap: 8 }}>
              <Label text="DATE" />
              <View
                style={[
                  box,
                  {
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingHorizontal: 16,
                    paddingVertical: 8,
                  },
                ]}
              >
                <DateField
                  value={date}
                  onChange={setDate}
                  maximumDate={new Date()}
                >
                  <Text style={{ color: "#fff", fontWeight: "700" }}>
                    {ymd(date)}
                  </Text>
                </DateField>
              </View>
            </View>

            {/* Category */}
            <View
              style={{ gap: 8 }}
              onLayout={(e) => {
                const { y, height } = e.nativeEvent.layout;
                sectionBottom.current = y + height;
              }}
            >
              <Label text="CATEGORY" />
              {categories.length === 0 && (
                <Text style={{ color: look.muted, fontSize: 13 }}>
                  No categories yet. Add some in Account → Categories.
                </Text>
              )}
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                {categories.map((c) => {
                  const on = category === c;
                  return (
                    <Pressable
                      key={c}
                      onPress={() => {
                        setCategory(c);
                        setError("");
                        Keyboard.dismiss();
                      }}
                      style={{
                        width: "31.5%",
                        alignItems: "center",
                        paddingVertical: 10,
                        paddingHorizontal: 4,
                        borderRadius: 14,
                        backgroundColor: on ? accent : "rgba(255,255,255,0.08)",
                      }}
                    >
                      <Text
                        numberOfLines={1}
                        style={{
                          fontSize: 12,
                          fontWeight: "700",
                          color: on ? "#fff" : "rgba(255,255,255,0.8)",
                        }}
                      >
                        {c}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              <TextInput
                value={notes}
                onChangeText={setNotes}
                // Scroll just enough to leave a small gap above the keyboard.
                onFocus={() =>
                  setTimeout(() => {
                    const y = sectionBottom.current - viewHeight.current + 16;
                    if (y > 0)
                      scrollRef.current?.scrollTo({ y, animated: true });
                  }, 250)
                }
                placeholder={HINTS[category] ?? "Add a note... (optional)"}
                placeholderTextColor="rgba(255,255,255,0.35)"
                style={[box, input]}
              />
            </View>

            {error !== "" && (
              <Text style={{ color: "#fb7185", fontWeight: "600" }}>
                {error}
              </Text>
            )}

            {/* Save */}
            <Pressable
              onPress={save}
              disabled={loading || !amount || !category}
              style={{
                opacity: loading || !amount || !category ? 0.45 : 1,
                borderRadius: 20,
                backgroundColor: accent,
                paddingVertical: 16,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                shadowColor: accent,
                shadowOpacity: 0.5,
                shadowRadius: 14,
                shadowOffset: { width: 0, height: 6 },
              }}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Text
                    style={{ color: "#fff", fontWeight: "800", fontSize: 16 }}
                  >
                    Save {type}
                  </Text>
                  <ArrowRight size={18} color="#fff" />
                </>
              )}
            </Pressable>
          </Stagger>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const input = {
  color: "#fff",
  fontWeight: "600",
  fontSize: 15,
  paddingHorizontal: 16,
  paddingVertical: 13,
} as const;

function Label({ text }: { text: string }) {
  return (
    <Text
      style={{
        color: look.muted,
        fontSize: 11,
        fontWeight: "800",
        letterSpacing: 1.2,
      }}
    >
      {text}
    </Text>
  );
}
