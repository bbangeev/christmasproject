import type { ReactNode } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle } from "react-native";

export const colors = {
  red: "#B3202A",
  redDark: "#8A1820",
  green: "#1F6B45",
  gold: "#D4A017",
  snow: "#FFFDF8",
  card: "#FFFFFF",
  text: "#2B1B17",
  muted: "#7A6A64",
  border: "#EADFD8",
  warning: "#C2410C",
};

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Button({
  title,
  onPress,
  variant = "primary",
  loading,
  disabled,
}: {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "danger";
  loading?: boolean;
  disabled?: boolean;
}) {
  const bg = variant === "primary" ? colors.red : variant === "danger" ? "#fff" : "#fff";
  const fg = variant === "primary" ? "#fff" : variant === "danger" ? colors.warning : colors.red;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, borderColor: variant === "primary" ? bg : fg, opacity: disabled ? 0.5 : pressed ? 0.8 : 1 },
      ]}
    >
      {loading ? <ActivityIndicator color={fg} /> : <Text style={[styles.buttonText, { color: fg }]}>{title}</Text>}
    </Pressable>
  );
}

export function Chip({ label, onPress, active }: { label: string; onPress?: () => void; active?: boolean }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && { backgroundColor: colors.green, borderColor: colors.green }]}>
      <Text style={[styles.chipText, active && { color: "#fff" }]}>{label}</Text>
    </Pressable>
  );
}

export function Field({ label, ...props }: { label: string } & TextInputProps) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput placeholderTextColor={colors.muted} style={[styles.input, props.multiline && { minHeight: 90, textAlignVertical: "top" }]} {...props} />
    </View>
  );
}

/** A 1–5 scale picker between two opposite words. */
export function Scale({ left, right, value, onChange }: { left: string; right: string; value?: number; onChange: (v: number) => void }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <View style={styles.scaleLabels}>
        <Text style={styles.small}>{left}</Text>
        <Text style={styles.small}>{right}</Text>
      </View>
      <View style={styles.scaleRow}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Pressable key={n} onPress={() => onChange(n)} style={[styles.scaleDot, value === n && { backgroundColor: colors.red, borderColor: colors.red }]}>
            <Text style={{ color: value === n ? "#fff" : colors.text }}>{n}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.snow },
  content: { padding: 16, paddingBottom: 48 },
  card: { backgroundColor: colors.card, borderRadius: 14, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: colors.border },
  button: { borderRadius: 12, paddingVertical: 12, paddingHorizontal: 16, alignItems: "center", borderWidth: 1.5, marginVertical: 4 },
  buttonText: { fontSize: 16, fontWeight: "600" },
  chip: { borderRadius: 999, borderWidth: 1, borderColor: colors.border, paddingVertical: 6, paddingHorizontal: 12, marginRight: 8, marginBottom: 8, backgroundColor: "#fff" },
  chipText: { color: colors.text, fontSize: 14 },
  label: { fontSize: 14, fontWeight: "600", color: colors.text, marginBottom: 4 },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 10, fontSize: 16, backgroundColor: "#fff", color: colors.text },
  scaleLabels: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  scaleRow: { flexDirection: "row", justifyContent: "space-between" },
  scaleDot: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: colors.border, alignItems: "center", justifyContent: "center", backgroundColor: "#fff" },
  sectionTitle: { fontSize: 18, fontWeight: "700", color: colors.text, marginTop: 8, marginBottom: 8 },
  title: { fontSize: 17, fontWeight: "700", color: colors.text },
  body: { fontSize: 15, color: colors.text, lineHeight: 21 },
  small: { fontSize: 13, color: colors.muted },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  wrap: { flexDirection: "row", flexWrap: "wrap" },
});
