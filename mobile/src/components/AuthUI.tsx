import { Eye, EyeOff } from "lucide-react-native";
import { useState, type ComponentType } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

// Shared look for the Login and Register screens.
export const AUTH_BG = ["#3b3b72", "#38437a", "#2c4373", "#1f3560"] as const;
export const AUTH_BRAND = ["#a24cf7", "#1ea5e8"] as const;

export type IconType = ComponentType<{ size?: number; color?: string }>;

export function Field({
  label,
  icon: Icon,
  value,
  onChangeText,
  placeholder,
  secure,
  onSubmitEditing,
  inputRef,
  keyboardType,
  autoCapitalize = "none",
  autoComplete,
  returnKeyType,
}: {
  label: string;
  icon: IconType;
  value: string;
  onChangeText: (t: string) => void;
  placeholder: string;
  secure?: boolean;
  onSubmitEditing?: () => void;
  inputRef?: React.Ref<React.ComponentRef<typeof TextInput>>;
  keyboardType?: "email-address" | "default";
  autoCapitalize?: "none" | "words";
  autoComplete?: "email" | "current-password" | "new-password" | "name";
  returnKeyType?: "next" | "go";
}) {
  const [focused, setFocused] = useState(false);
  const [shown, setShown] = useState(false);
  const focus = useSharedValue(0);
  const ring = useAnimatedStyle(() => ({
    opacity: focus.value,
    transform: [{ scale: 0.98 + focus.value * 0.02 }],
  }));
  return (
    <View className="mb-4">
      <Text className="mb-2 text-xs font-bold uppercase tracking-widest text-white/60">
        {label}
      </Text>
      <View>
        {/* glow that fades in around the focused field */}
        <Animated.View
          pointerEvents="none"
          style={[
            {
              position: "absolute",
              top: -3,
              left: -3,
              right: -3,
              bottom: -3,
              borderRadius: 21,
              borderWidth: 2,
              borderColor: "#7c8cff",
            },
            ring,
          ]}
        />
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            height: 56,
            borderRadius: 18,
            paddingHorizontal: 16,
            backgroundColor: focused
              ? "rgba(255,255,255,0.16)"
              : "rgba(255,255,255,0.09)",
            borderWidth: 1,
            borderColor: focused
              ? "rgba(255,255,255,0.4)"
              : "rgba(255,255,255,0.14)",
          }}
        >
          <Icon
            size={20}
            color={focused ? "#ffffff" : "rgba(255,255,255,0.55)"}
          />
          <TextInput
            ref={inputRef}
            value={value}
            onChangeText={onChangeText}
            placeholder={placeholder}
            placeholderTextColor="rgba(255,255,255,0.35)"
            secureTextEntry={secure && !shown}
            autoCapitalize={autoCapitalize}
            autoCorrect={false}
            keyboardType={keyboardType}
            autoComplete={autoComplete}
            returnKeyType={returnKeyType}
            onSubmitEditing={onSubmitEditing}
            onFocus={() => {
              setFocused(true);
              focus.set(withTiming(1, { duration: 180 }));
            }}
            onBlur={() => {
              setFocused(false);
              focus.set(withTiming(0, { duration: 180 }));
            }}
            style={{
              flex: 1,
              marginLeft: 12,
              fontSize: 16,
              fontWeight: "500",
              color: "#ffffff",
            }}
          />
          {secure && (
            <Pressable hitSlop={12} onPress={() => setShown((s) => !s)}>
              {shown ? (
                <EyeOff size={20} color="rgba(255,255,255,0.6)" />
              ) : (
                <Eye size={20} color="rgba(255,255,255,0.6)" />
              )}
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}
