import { Check } from "lucide-react-native";
import { useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { look } from "@/components/dashboard/look";
import { getErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/store/auth";

const card = {
  backgroundColor: look.solid,
  borderColor: look.cardBorder,
  borderWidth: 1,
  borderRadius: 28,
  padding: 20,
  gap: 12,
} as const;

const box = {
  backgroundColor: "rgba(255,255,255,0.08)",
  borderColor: "rgba(255,255,255,0.14)",
  borderWidth: 1,
  borderRadius: 16,
  paddingHorizontal: 16,
  paddingVertical: 13,
  color: "#fff",
  fontWeight: "600",
} as const;

function Message({ error, ok }: { error: string; ok: string }) {
  if (!error && !ok) return null;
  return (
    <Text
      style={{
        color: error ? "#fb7185" : "#34d399",
        fontWeight: "600",
        fontSize: 13,
      }}
    >
      {error || ok}
    </Text>
  );
}

function SaveButton({
  label,
  busy,
  disabled,
  onPress,
}: {
  label: string;
  busy: boolean;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={busy || disabled}
      style={{
        opacity: busy || disabled ? 0.45 : 1,
        borderRadius: 16,
        backgroundColor: "#6366f1",
        paddingVertical: 14,
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        gap: 8,
      }}
    >
      {busy ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <>
          <Check size={17} color="#fff" />
          <Text style={{ color: "#fff", fontWeight: "800" }}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

/** Change the display name. */
export function NameCard() {
  const user = useAuthStore((s) => s.user);
  const [name, setName] = useState(user?.name ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  const save = async () => {
    Keyboard.dismiss();
    setBusy(true);
    setError("");
    setOk("");
    try {
      await useAuthStore.getState().updateName(name);
      setOk("Name updated");
    } catch (e) {
      setError(getErrorMessage(e, "Couldn’t update name"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={card}>
      <Text style={{ color: look.title, fontWeight: "800", fontSize: 16 }}>
        Edit name
      </Text>
      <TextInput
        value={name}
        onChangeText={(t) => {
          setName(t);
          setOk("");
        }}
        placeholder="Your name"
        placeholderTextColor="rgba(255,255,255,0.35)"
        style={box}
      />
      <Message error={error} ok={ok} />
      <SaveButton
        label="Save name"
        busy={busy}
        disabled={!name.trim() || name.trim() === user?.name}
        onPress={save}
      />
    </View>
  );
}

/** Set a new password. */
export function PasswordCard() {
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  const save = async () => {
    if (next.length < 6) return setError("New password needs 6+ characters");
    if (next !== again) return setError("New passwords don’t match");
    Keyboard.dismiss();
    setBusy(true);
    setError("");
    setOk("");
    try {
      await useAuthStore.getState().changePassword(next);
      setOk("Password changed");
      setNext("");
      setAgain("");
    } catch (e) {
      setError(getErrorMessage(e, "Couldn’t change password"));
    } finally {
      setBusy(false);
    }
  };

  const field = (
    value: string,
    set: (t: string) => void,
    placeholder: string,
  ) => (
    <TextInput
      value={value}
      onChangeText={(t) => {
        set(t);
        setError("");
        setOk("");
      }}
      placeholder={placeholder}
      placeholderTextColor="rgba(255,255,255,0.35)"
      secureTextEntry
      autoCapitalize="none"
      style={box}
    />
  );

  return (
    <View style={card}>
      <Text style={{ color: look.title, fontWeight: "800", fontSize: 16 }}>
        Reset password
      </Text>
      {field(next, setNext, "New password")}
      {field(again, setAgain, "Confirm new password")}
      <Message error={error} ok={ok} />
      <SaveButton
        label="Update password"
        busy={busy}
        disabled={!next || !again}
        onPress={save}
      />
    </View>
  );
}
