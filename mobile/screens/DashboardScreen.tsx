import { Ionicons } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AddFoodSheet from "../components/AddFoodSheet";
import Card from "../components/Card";
import MacroBar from "../components/MacroBar";
import ProgressRing from "../components/ProgressRing";
import WeightChart from "../components/WeightChart";
import { formatDateLong, num, todayStr } from "../lib/date";
import { effectiveCalories, macroTargets, MEALS } from "../lib/nutrition";
import { useStore } from "../lib/store";
import { colors, radius, spacing } from "../lib/theme";

export default function DashboardScreen() {
  const { profile, diary, weight, water, addWater } = useStore();
  const [sheet, setSheet] = useState(false);
  const today = todayStr();

  const target = effectiveCalories(profile);
  const mt = macroTargets(target, profile.proteinPct, profile.carbPct, profile.fatPct);

  const todayEntries = useMemo(() => diary.filter((e) => e.date === today), [diary, today]);
  const consumed = useMemo(
    () =>
      todayEntries.reduce(
        (a, e) => ({
          kcal: a.kcal + e.kcal,
          protein: a.protein + e.protein,
          carb: a.carb + e.carb,
          fat: a.fat + e.fat,
        }),
        { kcal: 0, protein: 0, carb: 0, fat: 0 }
      ),
    [todayEntries]
  );

  const waterMl = useMemo(
    () => water.filter((w) => w.date === today).reduce((s, w) => s + w.amountMl, 0),
    [water, today]
  );

  const weightSeries = weight.map((w) => ({ date: w.date, weight: w.weight }));
  const startWeight = weightSeries[0]?.weight ?? profile.currentWeight ?? null;
  const lost =
    startWeight != null && profile.currentWeight != null
      ? Math.round((startWeight - profile.currentWeight) * 10) / 10
      : null;

  const streak = useMemo(() => {
    const days = new Set(diary.map((e) => e.date));
    let s = 0;
    const cur = new Date(today + "T00:00:00");
    while (days.has(todayStr(cur))) {
      s++;
      cur.setDate(cur.getDate() - 1);
    }
    return s;
  }, [diary, today]);

  const kcalLeft = Math.max(target - consumed.kcal, 0);
  const kcalOver = consumed.kcal > target;
  const waterPct = profile.waterGoalMl > 0 ? Math.min(waterMl / profile.waterGoalMl, 1) : 0;

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.hello}>Olá! 👋</Text>
            <Text style={styles.date}>{formatDateLong(today)}</Text>
          </View>
          <TouchableOpacity style={styles.addBtn} onPress={() => setSheet(true)}>
            <Ionicons name="add" size={20} color={colors.white} />
            <Text style={styles.addBtnText}>Refeição</Text>
          </TouchableOpacity>
        </View>

        {/* Calorias */}
        <Card style={{ alignItems: "center" }}>
          <ProgressRing value={consumed.kcal} max={target} color={kcalOver ? colors.danger : colors.brand}>
            <Ionicons name="flame" size={20} color={kcalOver ? colors.danger : colors.brand} />
            <Text style={styles.ringValue}>{num(kcalLeft)}</Text>
            <Text style={styles.ringLabel}>{kcalOver ? "acima da meta" : "kcal restantes"}</Text>
          </ProgressRing>
          <View style={styles.ringFooter}>
            <View style={{ alignItems: "center" }}>
              <Text style={styles.ringFooterValue}>{num(consumed.kcal)}</Text>
              <Text style={styles.ringFooterLabel}>consumido</Text>
            </View>
            <View style={{ alignItems: "center" }}>
              <Text style={styles.ringFooterValue}>{num(target)}</Text>
              <Text style={styles.ringFooterLabel}>meta</Text>
            </View>
          </View>
        </Card>

        {/* Macros */}
        <Card>
          <Text style={styles.cardTitle}>Macronutrientes de hoje</Text>
          <View style={{ gap: 12, marginTop: 4 }}>
            <MacroBar label="Proteínas" value={consumed.protein} max={mt.protein} color={colors.protein} />
            <MacroBar label="Carboidratos" value={consumed.carb} max={mt.carb} color={colors.carb} />
            <MacroBar label="Gorduras" value={consumed.fat} max={mt.fat} color={colors.fat} />
          </View>
        </Card>

        {/* Água */}
        <Card>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardTitle}>Hidratação</Text>
            <Ionicons name="water" size={18} color={colors.water} />
          </View>
          <Text style={styles.waterValue}>
            {(waterMl / 1000).toFixed(1)}
            <Text style={styles.waterGoal}> / {(profile.waterGoalMl / 1000).toFixed(1)} L</Text>
          </Text>
          <View style={styles.waterTrack}>
            <View style={[styles.waterFill, { width: `${waterPct * 100}%` }]} />
          </View>
          <View style={styles.waterBtns}>
            <TouchableOpacity style={styles.waterBtn} onPress={() => addWater(250, today)}>
              <Text style={styles.waterBtnText}>+250ml</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.waterBtn} onPress={() => addWater(500, today)}>
              <Text style={styles.waterBtnText}>+500ml</Text>
            </TouchableOpacity>
          </View>
        </Card>

        {/* Estatísticas */}
        <View style={styles.statsRow}>
          <StatCard icon="trophy" color={colors.amber} label="Sequência" value={`${streak} ${streak === 1 ? "dia" : "dias"}`} />
          <StatCard
            icon="trending-down"
            color={colors.brand}
            label="Perda total"
            value={lost != null ? `${lost >= 0 ? "" : "+"}${num(Math.abs(lost))} kg` : "—"}
          />
        </View>
        <View style={styles.statsRow}>
          <StatCard icon="barbell" color={colors.brandDark} label="Peso atual" value={profile.currentWeight != null ? `${num(profile.currentWeight)} kg` : "—"} />
          <StatCard icon="water" color={colors.water} label="Água hoje" value={`${Math.round(waterPct * 100)}%`} />
        </View>

        {/* Refeições de hoje */}
        <Card>
          <Text style={styles.cardTitle}>Refeições de hoje</Text>
          <View style={{ gap: 10, marginTop: 10 }}>
            {MEALS.map((m) => {
              const items = todayEntries.filter((e) => e.meal === m.value);
              const total = items.reduce((s, e) => s + e.kcal, 0);
              return (
                <View key={m.value} style={styles.mealBox}>
                  <View style={styles.mealHeader}>
                    <Text style={styles.mealName}>
                      {m.icon} {m.label}
                    </Text>
                    <Text style={styles.mealKcal}>{num(total)} kcal</Text>
                  </View>
                  {items.length > 0 ? (
                    items.map((e) => (
                      <View key={e.id} style={styles.mealItem}>
                        <Text style={styles.mealItemName}>
                          {e.foodName} <Text style={styles.mealItemGrams}>· {num(e.grams)} g</Text>
                        </Text>
                        <Text style={styles.mealItemKcal}>{num(e.kcal)} kcal</Text>
                      </View>
                    ))
                  ) : (
                    <Text style={styles.mealEmpty}>Nada registrado ainda.</Text>
                  )}
                </View>
              );
            })}
          </View>
        </Card>

        {/* Evolução do peso */}
        <Card>
          <Text style={styles.cardTitle}>Evolução do peso</Text>
          <WeightChart data={weightSeries} goal={profile.goalWeight} height={200} />
        </Card>

        <View style={{ height: 20 }} />
      </ScrollView>

      <AddFoodSheet visible={sheet} onClose={() => setSheet(false)} date={today} />
    </SafeAreaView>
  );
}

function StatCard({ icon, color, label, value }: { icon: any; color: string; label: string; value: string }) {
  return (
    <Card style={{ flex: 1, padding: spacing.md }}>
      <View style={styles.statHead}>
        <View style={[styles.statIcon, { backgroundColor: colors.bg }]}>
          <Ionicons name={icon} size={16} color={color} />
        </View>
        <Text style={styles.statLabel}>{label}</Text>
      </View>
      <Text style={styles.statValue}>{value}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.md, gap: spacing.md },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 4 },
  hello: { fontSize: 22, fontWeight: "800", color: colors.text },
  date: { fontSize: 13, color: colors.textMuted, textTransform: "capitalize", marginTop: 2 },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.brand,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radius.md,
  },
  addBtnText: { color: colors.white, fontWeight: "700", fontSize: 14 },
  ringValue: { fontSize: 30, fontWeight: "800", color: colors.text, marginTop: 2 },
  ringLabel: { fontSize: 12, color: colors.textFaint },
  ringFooter: { flexDirection: "row", justifyContent: "space-around", width: "100%", marginTop: spacing.md },
  ringFooterValue: { fontSize: 15, fontWeight: "700", color: colors.text },
  ringFooterLabel: { fontSize: 12, color: colors.textFaint },
  cardTitle: { fontSize: 14, fontWeight: "700", color: colors.text },
  cardHeaderRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  waterValue: { fontSize: 28, fontWeight: "800", color: colors.water, textAlign: "center", marginVertical: 10 },
  waterGoal: { fontSize: 16, fontWeight: "500", color: colors.textFaint },
  waterTrack: { height: 12, borderRadius: radius.full, backgroundColor: colors.waterLight, overflow: "hidden" },
  waterFill: { height: "100%", borderRadius: radius.full, backgroundColor: colors.water },
  waterBtns: { flexDirection: "row", gap: 10, marginTop: spacing.md },
  waterBtn: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 11,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  waterBtnText: { color: colors.water, fontWeight: "700", fontSize: 14 },
  statsRow: { flexDirection: "row", gap: spacing.md },
  statHead: { flexDirection: "row", alignItems: "center", gap: 8 },
  statIcon: { width: 30, height: 30, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  statLabel: { fontSize: 12, color: colors.textMuted, fontWeight: "500" },
  statValue: { fontSize: 19, fontWeight: "800", color: colors.text, marginTop: 8 },
  mealBox: { borderWidth: 1, borderColor: "#f1f5f9", borderRadius: radius.md, padding: 12 },
  mealHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  mealName: { fontSize: 14, fontWeight: "600", color: colors.text },
  mealKcal: { fontSize: 13, fontWeight: "700", color: colors.textMuted },
  mealItem: { flexDirection: "row", justifyContent: "space-between", marginTop: 6 },
  mealItemName: { fontSize: 13, color: colors.textMuted, flex: 1 },
  mealItemGrams: { color: colors.textFaint },
  mealItemKcal: { fontSize: 13, color: colors.textMuted },
  mealEmpty: { fontSize: 12, color: colors.textFaint, marginTop: 5 },
});
