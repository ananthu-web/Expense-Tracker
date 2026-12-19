import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useRouter } from "expo-router";
import { LogOut, Plus, X } from "lucide-react-native";
import {
  type ComponentRef,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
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
import { NameCard, PasswordCard } from "@/components/AccountForms";
import { HOME_BG, look } from "@/components/dashboard/look";
import { getErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/store/auth";
import { useCategoryStore } from "@/store/categories";

export default function Account() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const headerScroll = useHeaderScroll("account");
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const items = useCategoryStore((s) => s.items);
  const loaded = useCategoryStore((s) => s.loaded);
  const [type, setType] = useState<"Expense" | "Income">("Expense");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [kbOpen, setKbOpen] = useState(false);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    const show = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      () => setKbOpen(true),
    );
    const hide = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide",
      () => setKbOpen(false),
    );
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  // Keep the input pinned just above the keyboard as it opens.
  useEffect(() => {
    if (kbOpen) scrollRef.current?.scrollToEnd({ animated: true });
  }, [kbOpen]);

  useFocusEffect(
    useCallback(() => {
      useCategoryStore
        .getState()
        .load()
        .catch((e) => setError(getErrorMessage(e, "Couldn’t load categories")));
    }, []),
  );

  const list = items.filter((c) => c.type === type);
  const accent = type === "Expense" ? "#f43f5e" : "#10b981";

  const add = async () => {
    const value = name.trim();
    if (!value) return;
    Keyboard.dismiss();
    setBusy(true);
    setError("");
    try {
      await useCategoryStore.getState().add(value, type);
      setName("");
    } catch (e) {
      setError(getErrorMessage(e, "Couldn’t add category"));
    } finally {
      setBusy(false);
    }
  };

  const remove = (id: string, label: string) =>
    Alert.alert(
      `Delete "${label}"?`,
      "It will be removed from the category list. Transactions you already saved keep this category.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () =>
            useCategoryStore
              .getState()
              .remove(id)
              .catch((e) =>
                setError(getErrorMessage(e, "Couldn’t delete category")),
              ),
        },
      ],
    );

  const logout = () => {
    useAuthStore.getState().logout();
    router.replace("/login");
  };

  const card = {
    backgroundColor: look.solid,
    borderColor: look.cardBorder,
    borderWidth: 1,
    borderRadius: 28,
    padding: 20,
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
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          onScrollBeginDrag={Keyboard.dismiss}
          alwaysBounceVertical
          showsVerticalScrollIndicator={false}
          {...headerScroll}
          contentContainerStyle={{
            paddingTop: headerHeight + 12,
            paddingBottom: kbOpen ? 16 : insets.bottom + 120,
            paddingHorizontal: 20,
            gap: 18,
          }}
        >
          <Stagger>
            <Text
              style={{ color: look.title, fontSize: 22, fontWeight: "800" }}
            >
              Account
            </Text>

            {/* Profile */}
            <View
              style={[
                card,
                { flexDirection: "row", alignItems: "center", gap: 14 },
              ]}
            >
              <LinearGradient
                colors={["#a24cf7", "#1ea5e8"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 26,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text
                  style={{ color: "#fff", fontSize: 20, fontWeight: "800" }}
                >
                  {user?.name?.[0]?.toUpperCase() ?? "?"}
                </Text>
              </LinearGradient>
              <View style={{ flex: 1 }}>
                <Text
                  style={{ color: look.title, fontSize: 17, fontWeight: "800" }}
                >
                  {user?.name}
                </Text>
                <Text style={{ color: look.muted, marginTop: 2 }}>
                  {user?.email}
                </Text>
              </View>
            </View>

            <NameCard />
            <PasswordCard />

            {/* Categories */}
            <View style={[card, { gap: 14 }]}>
              <Text
                style={{ color: look.title, fontWeight: "800", fontSize: 16 }}
              >
                Categories
              </Text>

              <View
                style={{
                  flexDirection: "row",
                  padding: 4,
                  borderRadius: 16,
                  backgroundColor: "rgba(0,0,0,0.25)",
                }}
              >
                {(["Expense", "Income"] as const).map((t) => {
                  const on = type === t;
                  return (
                    <Pressable
                      key={t}
                      onPress={() => setType(t)}
                      style={{
                        flex: 1,
                        alignItems: "center",
                        paddingVertical: 9,
                        borderRadius: 12,
                        backgroundColor: on
                          ? t === "Expense"
                            ? "#f43f5e"
                            : "#10b981"
                          : "transparent",
                      }}
                    >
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

              {!loaded ? (
                <ActivityIndicator color={look.accent} />
              ) : list.length === 0 ? (
                <Text style={{ color: look.muted }}>No categories yet.</Text>
              ) : (
                <View
                  style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}
                >
                  {list.map((c) => (
                    <View
                      key={c._id}
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 6,
                        paddingLeft: 12,
                        paddingRight: 8,
                        paddingVertical: 7,
                        borderRadius: 999,
                        backgroundColor: "rgba(255,255,255,0.1)",
                      }}
                    >
                      <Text
                        style={{
                          color: "#fff",
                          fontWeight: "600",
                          fontSize: 13,
                        }}
                      >
                        {c.name}
                      </Text>
                      <Pressable
                        onPress={() => remove(c._id, c.name)}
                        hitSlop={8}
                        accessibilityLabel={`Delete ${c.name}`}
                      >
                        <X size={14} color={look.muted} />
                      </Pressable>
                    </View>
                  ))}
                </View>
              )}

              <View style={{ flexDirection: "row", gap: 10 }}>
                <TextInput
                  value={name}
                  onChangeText={(t) => {
                    setName(t);
                    setError("");
                  }}
                  onSubmitEditing={add}
                  placeholder={`New ${type.toLowerCase()} category`}
                  placeholderTextColor="rgba(255,255,255,0.35)"
                  maxLength={30}
                  returnKeyType="done"
                  style={{
                    flex: 1,
                    color: "#fff",
                    fontWeight: "600",
                    paddingHorizontal: 14,
                    paddingVertical: 12,
                    borderRadius: 16,
                    backgroundColor: "rgba(255,255,255,0.08)",
                    borderWidth: 1,
                    borderColor: "rgba(255,255,255,0.14)",
                  }}
                />
                <Pressable
                  onPress={add}
                  disabled={busy || !name.trim()}
                  style={{
                    width: 48,
                    borderRadius: 16,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: accent,
                    opacity: busy || !name.trim() ? 0.45 : 1,
                  }}
                >
                  {busy ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Plus size={22} color="#fff" />
                  )}
                </Pressable>
              </View>

              {error !== "" && (
                <Text style={{ color: "#fb7185", fontWeight: "600" }}>
                  {error}
                </Text>
              )}
            </View>

            {/* Log out */}
            <Pressable
              onPress={logout}
              style={[
                card,
                {
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 10,
                  paddingVertical: 16,
                },
              ]}
            >
              <LogOut size={18} color="#fb7185" />
              <Text style={{ color: "#fb7185", fontWeight: "800" }}>
                Log out
              </Text>
            </Pressable>
          </Stagger>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}
