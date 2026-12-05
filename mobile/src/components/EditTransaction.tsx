import DateTimePicker from "@react-native-community/datetimepicker";
import { X } from "lucide-react-native";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { look } from "@/components/dashboard/look";
import { api, getErrorMessage } from "@/lib/api";
import { useCategoryStore } from "@/store/categories";

export type Txn = {
  _id: string;
  type: "Expense" | "Income";
  amount: number;
  category: string;
  date: string;
  notes?: string;
};

function ymd(d: Date) {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

/** Bottom sheet to change a saved transaction. */
export default function EditTransaction({
  txn,
  onClose,
  onSaved,
  onDelete,
}: {
  txn: Txn;
  onClose: () => void;
  onSaved: () => void;
  onDelete: () => void;
}) {
  const items = useCategoryStore((s) => s.items);
  const [type, setType] = useState(txn.type);
  const [amount, setAmount] = useState(String(txn.amount));
  const [category, setCategory] = useState(txn.category);
  const [notes, setNotes] = useState(txn.notes ?? "");
  const [date, setDate] = useState(new Date(txn.date));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const accent = type === "Expense" ? "#f43f5e" : "#10b981";
  const names = items.filter((c) => c.type === type).map((c) => c.name);
  // Keep the current category visible even if it was deleted from the list
  const cats = names.includes(category) ? names : [category, ...names];

  const save = async () => {
    const value = parseFloat(amount);
    if (!value || value <= 0) return setError("Enter a valid amount");
    setLoading(true);
    try {
      await api.put(`/api/transactions/${txn._id}`, {
        type,
        amount: value,
        category,
        date: ymd(date),
        notes: notes.trim(),
      });
      onSaved();
    } catch (e) {
      setError(getErrorMessage(e, "Failed to update"));
      setLoading(false);
    }
  };

  return (
    <Modal transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={{ flex: 1, justifyContent: "flex-end" }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <Pressable
          onPress={onClose}
          style={{
            ...StyleAbs,
            backgroundColor: "rgba(0,0,0,0.55)",
          }}
        />
        <View
          style={{
            maxHeight: "88%",
            backgroundColor: "#18204a",
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
            borderWidth: 1,
            borderColor: look.cardBorder,
          }}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: 40 }}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Text style={{ color: "#fff", fontSize: 20, fontWeight: "800" }}>
                Edit Transaction
              </Text>
              <Pressable onPress={onClose} hitSlop={10}>
                <X color={look.muted} size={22} />
              </Pressable>
            </View>

            <View
              style={{
                flexDirection: "row",
                padding: 4,
                borderRadius: 16,
                backgroundColor: "rgba(0,0,0,0.25)",
              }}
            >
              {(["Expense", "Income"] as const).map((t) => (
                <Pressable
                  key={t}
                  onPress={() => {
                    setType(t);
                    setCategory("");
                  }}
                  style={{
                    flex: 1,
                    alignItems: "center",
                    paddingVertical: 10,
                    borderRadius: 12,
                    backgroundColor:
                      type === t
                        ? t === "Expense"
                          ? "#f43f5e"
                          : "#10b981"
                        : "transparent",
                  }}
                >
                  <Text
                    style={{
                      fontWeight: "700",
                      color: type === t ? "#fff" : look.muted,
                    }}
                  >
                    {t}
                  </Text>
                </Pressable>
              ))}
            </View>

            <TextInput
              value={amount}
              onChangeText={(t) => {
                setAmount(t.replace(/[^0-9.]/g, ""));
                setError("");
              }}
              keyboardType="decimal-pad"
              placeholder="Amount"
              placeholderTextColor="rgba(255,255,255,0.3)"
              style={[box, { fontSize: 26, fontWeight: "800", color: "#fff" }]}
            />

            <View
              style={[
                box,
                {
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingVertical: 8,
                },
              ]}
            >
              <Text style={{ color: "#fff", fontWeight: "700" }}>
                {ymd(date)}
              </Text>
              <DateTimePicker
                value={date}
                mode="date"
                display="compact"
                themeVariant="dark"
                maximumDate={new Date()}
                onValueChange={(_, d) => setDate(d)}
              />
            </View>

            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              {cats.map((c) => (
                <Pressable
                  key={c}
                  onPress={() => setCategory(c)}
                  style={{
                    width: "31.5%",
                    alignItems: "center",
                    paddingVertical: 10,
                    paddingHorizontal: 4,
                    borderRadius: 14,
                    backgroundColor:
                      category === c ? accent : "rgba(255,255,255,0.08)",
                  }}
                >
                  <Text
                    numberOfLines={1}
                    style={{
                      fontSize: 12,
                      fontWeight: "700",
                      color: category === c ? "#fff" : "rgba(255,255,255,0.8)",
                    }}
                  >
                    {c}
                  </Text>
                </Pressable>
              ))}
            </View>

            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="Note (optional)"
              placeholderTextColor="rgba(255,255,255,0.35)"
              style={[box, { color: "#fff", fontWeight: "600" }]}
            />

            {error !== "" && (
              <Text style={{ color: "#fb7185", fontWeight: "600" }}>
                {error}
              </Text>
            )}

            <Pressable
              onPress={save}
              disabled={loading || !category}
              style={{
                opacity: loading || !category ? 0.45 : 1,
                borderRadius: 20,
                backgroundColor: accent,
                paddingVertical: 16,
                alignItems: "center",
              }}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text
                  style={{ color: "#fff", fontWeight: "800", fontSize: 16 }}
                >
                  Save changes
                </Text>
              )}
            </Pressable>
            <Pressable
              onPress={onDelete}
              style={{ alignItems: "center", paddingVertical: 8 }}
            >
              <Text style={{ color: "#fb7185", fontWeight: "700" }}>
                Delete transaction
              </Text>
            </Pressable>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const StyleAbs = {
  position: "absolute",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
} as const;

const box = {
  backgroundColor: "rgba(255,255,255,0.08)",
  borderColor: "rgba(255,255,255,0.14)",
  borderWidth: 1,
  borderRadius: 18,
  paddingHorizontal: 16,
  paddingVertical: 13,
} as const;
