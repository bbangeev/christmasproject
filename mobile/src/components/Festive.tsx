import { memo } from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";
import { colors } from "./ui";

/**
 * Bulgarian embroidery (шевица): a row of cross-stitch motifs, drawn with tiny
 * squares. It is the app's one decorative element: on the header edge and
 * around the countdown.
 */

// One motif on a 7×7 grid: a diamond with a cross inside ("X" = stitch).
const MOTIF = [
  "...X...",
  "..X.X..",
  ".X.X.X.",
  "X.XXX.X",
  ".X.X.X.",
  "..X.X..",
  "...X...",
];
// A small four-stitch flower between the diamonds.
const SPACER = ["...", ".X.", "X.X", ".X.", "..."];

function Stitches({ rows, size, color, accent }: { rows: string[]; size: number; color: string; accent?: string }) {
  const mid = Math.floor(rows.length / 2);
  return (
    <View>
      {rows.map((row, y) => (
        <View key={y} style={{ flexDirection: "row" }}>
          {[...row].map((c, x) => (
            <View
              key={x}
              style={{
                width: size,
                height: size,
                backgroundColor: c === "X" ? (accent && y === mid && x === mid ? accent : color) : "transparent",
              }}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

export const Embroidery = memo(function Embroidery({
  count = 9,
  size = 3,
  color = colors.red,
  accent,
  style,
}: {
  count?: number;
  size?: number;
  color?: string;
  accent?: string;
  style?: ViewStyle;
}) {
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", overflow: "hidden" }, style]}
    >
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={{ flexDirection: "row", alignItems: "center" }}>
          <Stitches rows={MOTIF} size={size} color={color} accent={accent} />
          {i < count - 1 && <View style={{ marginLeft: size * 2 }}><Stitches rows={SPACER} size={size} color={color} /></View>}
        </View>
      ))}
    </View>
  );
});

/** Background of every screen header: red, with a white stitched band along the bottom. */
export function HeaderBackground() {
  return (
    <View style={styles.header}>
      <Embroidery count={10} size={2} color="rgba(255,255,255,0.85)" style={styles.headerBand} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flex: 1, backgroundColor: colors.red, overflow: "hidden" },
  headerBand: { position: "absolute", left: 10, right: 10, bottom: 4 },
});
