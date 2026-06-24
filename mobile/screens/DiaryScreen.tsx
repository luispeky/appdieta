import { Ionicons } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AddFoodSheet from "../components/AddFoodSheet";
import Card from "../components/Card";
import { addDays, formatDateLong, isToday, num, todayStr } from "../lib/date";
import { effectiveCalories, MEALS } from "../lib/nutrition";
import { useStore } from "../lib/store";
import { colors, radius, spacing } from "../lib/theme";

export default function DiaryScreen() {
  const { diary, profile, removeDiary } = useStore();
  const [date, setDate] = useState(todayStr());
  const [sheetMeal, setSheetMeal] = useState<string | null>(null);

  const entries = useMemo(() => diary.filter((e) => e.date === date), [diary, date]);
  const totals = entries.reduce(
    (a, e) => ({ kcal: a.kcal + e.kcal, protein: a.protein + e.protein, carb: a.carb + e.carb, fat: a.fat + e.fat }),
    { kcal: 0, protein: 0, carb: 0, fat: 0 }
  );
  const target = effectiveCalories(profile);

  function confirmRemove(id: string, name: string) {
    Alert.alert("Remover", `Remover "${name}" do diário?`, [
      { text: "Cancelar", style: "cancel" },
      { text: "Remover", style: "destructive", onPress: () => removeDiary(id) },
    ]);
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.h1}>Diário alimentar</Text>
        <Text style={styles.sub}>Registre tudo o que você comeu no dia.</Text>

        {/* Navegação de data */}
        <Card style={styles.dateNav}>
          <TouchableOpacity style={styles.navBtn} onPress={() => setDate(addDays(date, -1))}>
            <Ionicons name="chevron-back" size={20} color={colors.textMuted} />
          </TouchableOpacity>
          <View style={{ alignItems: "center" }}>
            <Text style={styles.dateText}>{formatDateLong(date)}</Text>
            {!isToday(date) && (
              <TouchableOpacity onPress={() => setDate(todayStr())}>
                <Text style={styles.todayLink}>voltar para hoje</Text>
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity
            style={[styles.navBtn, isToday(date) && { opacity: 0.3 }]}
            disabled={isToday(date)}
            onPress={() => setDate(addDays(date, 1))}
          >
            <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
          </TouchableOpacity>
        </Card>

        {/* Resumo */}
        <Card style={styles.summary}>
          <Summary label="Calorias" value={`${num(totals.kcal)}`} sub={`/ ${num(target)}`} color={colors.brand} />
          <Summary label="Prot" value={`${num(totals.protein)}g`} color={colors.protein} />
          <Summary label="Carb" value={`${num(totals.carb)}g`} color={colors.carb} />
          <Summary label="Gord" value={`${num(totals.fat)}g`} color={colors.fat} />
        </Card>

        {/* Refeições */}
        {MEALS.map((m) => {
          const items = entries.filter((e) => e.meal === m.value);
          const mealKcal = items.reduce((s, e) => s + e.kcal, 0);
          return (
            <Card key={m.value} style={{ padding: 0, overflow: "hidden" }}>
              <View style={styles.mealHeader}>
                <View>
                  <Text style={styles.mealTitle}>
                    {m.icon} {m.label}
                  </Text>
                  <Text style={styles.mealKcal}>{num(mealKcal)} kcal</Text>
                </View>
                <TouchableOpacity style={styles.mealAdd} onPress={() => setSheetMeal(m.value)}>
                  <Ionicons name="add" size={16} color={colors.brandDark} />
                  <Text style={styles.mealAddText}>Adicionar</Text>
                </TouchableOpacity>
              </View>
              {items.length > 0 ? (
                items.map((e) => (
                  <TouchableOpacity
                    key={e.id}
                    style={styles.entry}
                    onLongPress={() => confirmRemove(e.id, e.foodName)}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={styles.entryName}>{e.foodName}</Text>
                      <Text style={styles.entrySub}>
                        {num(e.grams)} g · P {num(e.protein)} · C {num(e.carb)} · G {num(e.fat)}
                      </Text>
                    </View>
                    <Text style={styles.entryKcal}>{num(e.kcal)} kcal</Text>
                    <TouchableOpacity onPress={() => confirmRemove(e.id, e.foodName)} hitSlop={8} style={{ marginLeft: 10 }}>
                      <Ionicons name="trash-outline" size={17} color={colors.textFaint} />
                    </TouchableOpacity>
                  </TouchableOpacity>
                ))
              ) : (
                <Text style={styles.empty}>Nenhum alimento nesta refeição.</Text>
              )}
            </Card>
          );
        })}

        <View style={{ height: 20 }} />
      </ScrollView>

      <AddFoodSheet
        visible={sheetMeal !== null}
        onClose={() => setSheetMeal(null)}
        date={date}
        defaultMeal={sheetMeal || "breakfast"}
      />
    </SafeAreaView>
  );
}

function Summary({ label, value, sub, color }: { label: string; value: string; sub?: string; color: string }) {
  return (
    <View style={{ alignItems: "center", flex: 1 }}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={[styles.summaryValue, { color }]}>{value}</Text>
      {sub && <Text style={styles.summarySub}>{sub}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.md, gap: spacing.md },
  h1: { fontSize: 22, fontWeight: "800", color: colors.text, marginTop: 4 },
  sub: { fontSize: 13, color: colors.textMuted, marginTop: -8 },
  dateNav: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: spacing.sm },
  navBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  dateText: { fontSize: 15, fontWeight: "700", color: colors.text, textTransform: "capitalize" },
  todayLink: { fontSize: 12, color: colors.brandDark, marginTop: 2 },
  summary: { flexDirection: "row" },
  summaryLabel: { fontSize: 12, color: colors.textFaint },
  summaryValue: { fontSize: 18, fontWeight: "800", marginTop: 3 },
  summarySub: { fontSize: 11, color: colors.textFaint },
  mealHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  mealTitle: { fontSize: 15, fontWeight: "700", color: colors.text },
  mealKcal: { fontSize: 12, color: colors.textFaint, marginTop: 2 },
  mealAdd: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  mealAddText: { color: colors.brandDark, fontWeight: "600", fontSize: 13 },
  entry: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: "#f8fafc",
  },
  entryName: { fontSize: 14, fontWeight: "600", color: colors.text },
  entrySub: { fontSize: 12, color: colors.textFaint, marginTop: 2 },
  entryKcal: { fontSize: 13, fontWeight: "700", color: colors.textMuted },
  empty: { fontSize: 13, color: colors.textFaint, textAlign: "center", paddingVertical: 18 },
});
