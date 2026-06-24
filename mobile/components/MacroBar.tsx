import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors, radius } from "../lib/theme";

export default function MacroBar({
  label,
  value,
  max,
  color,
  unit = "g",
}: {
  label: string;
  value: number;
  max: number;
  color: string;
  unit?: string;
}) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  return (
    <View style={{ marginBottom: 4 }}>
      <View style={styles.row}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>
          {Math.round(value)}
          <Text style={styles.max}>
            {" "}
            / {Math.round(max)} {unit}
          </Text>
        </Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${pct}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", justifyContent: "space-between", marginBottom: 5 },
  label: { fontSize: 13, fontWeight: "600", color: colors.text },
  value: { fontSize: 13, color: colors.textMuted },
  max: { color: colors.textFaint },
  track: { height: 9, borderRadius: radius.full, backgroundColor: "#f1f5f9", overflow: "hidden" },
  fill: { height: "100%", borderRadius: radius.full },
});
