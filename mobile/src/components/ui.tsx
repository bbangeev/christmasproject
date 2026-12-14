import { useEffect, useState, type ReactNode } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";

export const colors = {
  red: "#B3202A",
  redDark: "#8A1820",
  green: "#1F6B45",
  gold: "#D4A017",
  snow: "#FBF5EC",
  pine: "#0F4D2E",
  holly: "#E9F3EC",
  card: "#FFFFFF",
  text: "#2B1B17",
  muted: "#7A6A64",
  border: "#EBDCCB",
  warning: "#C2410C",
  warningBg: "#FFF4EC",
  goldBg: "#FFF8E1",
};

export type IconName = keyof typeof Ionicons.glyphMap;

/** A simple line icon (Ionicons), used instead of emoji. */
export function Icon({ name, size = 18, color = colors.text, style }: { name: IconName; size?: number; color?: string; style?: object }) {
  return <Ionicons name={name} size={size} color={color} style={style} accessibilityElementsHidden importantForAccessibility="no" />;
}

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Button({
  title,
  onPress,
  variant = "primary",
  loading,
  disabled,
  icon,
}: {
  title: string;
  onPress: () => void;
  icon?: IconName;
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
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, borderColor: variant === "primary" ? bg : fg, opacity: disabled ? 0.5 : pressed ? 0.8 : 1 },
        variant === "primary" && { borderBottomColor: colors.gold, borderBottomWidth: 3 },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center" }}>
          {icon && <Icon name={icon} color={fg} style={{ marginRight: 8 }} />}
          <Text style={[styles.buttonText, { color: fg }]}>{title}</Text>
        </View>
      )}
    </Pressable>
  );
}

export function Chip({ label, onPress, active, disabled }: { label: string; onPress?: () => void; active?: boolean; disabled?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityState={{ selected: active, disabled }}
      style={({ pressed }) => [
        styles.chip,
        active && { backgroundColor: colors.green, borderColor: colors.green },
        { opacity: disabled ? 0.5 : pressed ? 0.7 : 1 },
      ]}
    >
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
  return (
    <Text style={styles.sectionTitle}>
      <Text style={{ color: colors.gold }}>✦ </Text>
      {children}
    </Text>
  );
}

/** Big spinner with a message, for the first load of a screen. */
export function Loading({ message = "Зареждане…" }: { message?: string }) {
  return (
    <View style={styles.centerBox}>
      <ActivityIndicator size="large" color={colors.red} />
      <Text style={[styles.small, { marginTop: 10, textAlign: "center" }]}>{message}</Text>
    </View>
  );
}

const THINKING_TIPS = [
  "Разглеждаме интересите…",
  "Търсим идеи, които ще зарадват…",
  "Проверяваме дали са в бюджета…",
  "Още малко, подреждаме идеите…",
];

/** Shown while the AI works. It can take 10–30 seconds, so the text changes to show that something happens. */
export function Thinking() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setStep((s) => Math.min(s + 1, THINKING_TIPS.length - 1)), 5000);
    return () => clearInterval(timer);
  }, []);
  return (
    <Card style={{ alignItems: "center", backgroundColor: colors.goldBg, borderColor: colors.gold }}>
      <ActivityIndicator size="large" color={colors.red} />
      <Text style={[styles.title, { marginTop: 10, textAlign: "center" }]}>{THINKING_TIPS[step]}</Text>
      <Text style={[styles.small, { marginTop: 4, textAlign: "center" }]}>Обикновено отнема 10–30 секунди.</Text>
    </Card>
  );
}

/** A friendly message for a list that has nothing in it yet. */
export function EmptyState({ icon, title, text, children }: { icon: IconName; title: string; text?: string; children?: ReactNode }) {
  return (
    <Card style={{ alignItems: "center", paddingVertical: 20 }}>
      <Icon name={icon} size={36} color={colors.green} />
      <Text style={[styles.title, { marginTop: 6, textAlign: "center" }]}>{title}</Text>
      {text && <Text style={[styles.small, { marginTop: 4, textAlign: "center" }]}>{text}</Text>}
      {children && <View style={{ alignSelf: "stretch", marginTop: 10 }}>{children}</View>}
    </Card>
  );
}

/** An error in a box, with an optional "try again" button. */
export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <View style={styles.errorBox} accessibilityRole="alert">
      <View style={{ flexDirection: "row", alignItems: "flex-start" }}>
        <Icon name="alert-circle-outline" color={colors.warning} style={{ marginRight: 6, marginTop: 1 }} />
        <Text style={{ color: colors.warning, fontWeight: "600", flex: 1 }}>{message}</Text>
      </View>
      {onRetry && (
        <Text onPress={onRetry} style={{ color: colors.red, fontWeight: "700", marginTop: 6 }} accessibilityRole="button">
          Опитай пак
        </Text>
      )}
    </View>
  );
}

/** A small yellow note, e.g. "demo mode". */
export function Notice({ children }: { children: ReactNode }) {
  return (
    <View style={styles.notice}>
      <Text style={[styles.small, { color: colors.text }]}>{children}</Text>
    </View>
  );
}

export const DEMO_NOTICE = "Демо режим (без AI): идеите се избират от готов списък според думите в описанието. За истински AI предложения добавете API ключ в server/.env (виж README).";

export const styles = StyleSheet.create({
  centerBox: { alignItems: "center", justifyContent: "center", paddingVertical: 48 },
  errorBox: { backgroundColor: colors.warningBg, borderColor: colors.warning, borderWidth: 1, borderRadius: 12, padding: 12, marginBottom: 12 },
  notice: { backgroundColor: colors.goldBg, borderColor: colors.gold, borderWidth: 1, borderRadius: 12, padding: 10, marginBottom: 12 },
  screen: { flex: 1, backgroundColor: colors.snow },
  content: { padding: 16, paddingBottom: 48 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: "#5A2A1A",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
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
