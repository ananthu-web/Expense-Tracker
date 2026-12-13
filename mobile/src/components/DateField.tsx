import DateTimePicker from "@react-native-community/datetimepicker";
import { useState } from "react";
import { Platform, Pressable } from "react-native";

type Props = {
  value: Date;
  onChange: (d: Date) => void;
  maximumDate?: Date;
  /** Shown on Android as the tap target that opens the calendar dialog. */
  children: React.ReactNode;
};

/**
 * iOS: inline compact picker.
 * Android: the picker is an imperative dialog that opens the moment it is
 * mounted, so it must only be rendered after the user taps the field.
 */
export function DateField({ value, onChange, maximumDate, children }: Props) {
  const [open, setOpen] = useState(false);

  if (Platform.OS === "ios") {
    return (
      <>
        {children}
        <DateTimePicker
          value={value}
          mode="date"
          display="compact"
          themeVariant="dark"
          maximumDate={maximumDate}
          onValueChange={(_, d) => onChange(d)}
        />
      </>
    );
  }

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        style={{ flex: 1, paddingVertical: 8 }}
      >
        {children}
      </Pressable>
      {open && (
        <DateTimePicker
          value={value}
          mode="date"
          display="default"
          maximumDate={maximumDate}
          onValueChange={(_, d) => {
            setOpen(false);
            onChange(d);
          }}
          onDismiss={() => setOpen(false)}
        />
      )}
    </>
  );
}
