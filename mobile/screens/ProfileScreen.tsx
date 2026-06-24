import { Ionicons } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import { Alert, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Card from "../components/Card";
import { ACTIVITY_OPTIONS, bmr, GOAL_OPTIONS, macroTargets, recommendedCalories, tdee } from "../lib/nutrition";
import { useStore } from "../lib/store";
import { colors, radius, spacing } from "../lib/theme";
import type { Profile, Sex } from "../lib/types";

export default function ProfileScreen() {
  const { profile, saveProfile, resetAll } = useStore();

  const [name, setName] = useState(profile.name);
  const [sex, setSex] = useState<Sex>(profile.sex);
  const [age, setAge] = useState(profile.age != null ? String(profile.age) : "");
  const [height, setHeight] = useState(profile.heightCm != null ? String(profile.heightCm) : "");
  const [curWeight, setCurWeight] = useState(profile.currentWeight != null ? String(profile.currentWeight) : "");
  const [goalWeight, setGoalWeight] = useState(profile.goalWeight != null ? String(profile.goalWeight) : "");
  const [activity, setActivity] = useState(profile.activityLevel);
  const [goal, setGoal] = useState(profile.goal);
  const [proteinPct, setProteinPct] = useState(String(profile.proteinPct));
  const [carbPct, setCarbPct] = useState(String(profile.carbPct));
  const [fatPct, setFatPct] = useState(String(profile.fatPct));
  const [water, setWater] = useState(String(profile.waterGoalMl));
  const [autoCalc, setAutoCalc] = useState(profile.manualCalories == null);
  const [manual, setManual] = useState(profile.manualCalories != null ? String(profile.manualCalories) : "");
  const [saved, setSaved] = useState(false);

  const calcInput = {
    sex,
    weightKg: curWeight ? Number(curWeight) : null,
    heightCm: height ? Number(height) : null,
    age: age ? Number(age) : null,
    activityLevel: activity,
    goal,
  };

  const calc = useMemo(
    () => ({ bmr: bmr(calcInput), tdee: tdee(calcInput), rec: recommendedCalories(calcInput) }),
    [sex, curWeight, height, age, activity, goal]
  );

  const effectiveCals = autoCalc ? calc.rec : manual ? Number(manual) : calc.rec;
  const macros = effectiveCals
    ? macroTargets(effectiveCals, Number(proteinPct) || 0, Number(carbPct) || 0, Number(fatPct) || 0)
    : null;
  const macroSum = (Number(proteinPct) || 0) + (Number(carbPct) || 0) + (Number(fatPct) || 0);

  async function onSave() {
    const next: Profile = {
      name: name.trim() || "Você",
      sex,
      age: age ? Number(age) : null,
      heightCm: height ? Number(height) : null,
      currentWeight: curWeight ? Number(curWeight) : null,
      goalWeight: goalWeight ? Number(goalWeight) : null,
      activityLevel: activity,
      goal,
      manualCalories: autoCalc ? null : manual ? Number(manual) : null,
      proteinPct: Number(proteinPct) || 0,
      carbPct: Number(carbPct) || 0,
      fatPct: Number(fatPct) || 0,
      waterGoalMl: Number(water) || 2500,
    };
    await saveProfile(next);
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  }

  function confirmReset() {
    Alert.alert("Apagar tudo", "Isso apaga perfil, diário, alimentos, pesos e água deste aparelho. Continuar?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Apagar tudo",
        style: "destructive",
        onPress: async () => {
          await resetAll();
          setName("Você");
          setSex(null);
          setAge("");
          setHeight("");
          setCurWeight("");
          setGoalWeight("");
          setActivity("moderate");
          setGoal("maintain");
          setProteinPct("30");
          setCarbPct("40");
          setFatPct("30");
          setWater("2500");
          setAutoCalc(true);
          setManual("");
        },
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.h1}>Perfil & metas</Text>
        <Text style={styles.sub}>Seus dados definem suas metas de calorias e macros.</Text>

        {/* Metas calculadas */}
        <Card style={{ backgroundColor: colors.brandDark, borderColor: colors.brandDark }}>
          <Text style={styles.heroLabel}>Meta calórica diária</Text>
          <Text style={styles.heroValue}>{effectiveCals ?? "—"}</Text>
          <Text style={styles.heroUnit}>kcal por dia</Text>
          {calc.bmr != null ? (
            <View style={styles.heroRow}>
              <View style={styles.heroCell}>
                <Text style={styles.heroCellValue}>{calc.bmr}</Text>
                <Text style={styles.heroCellLabel}>TMB</Text>
              </View>
              <View style={styles.heroCell}>
                <Text style={styles.heroCellValue}>{calc.tdee}</Text>
                <Text style={styles.heroCellLabel}>Gasto total</Text>
              </View>
              {macros && (
                <>
                  <View style={styles.heroCell}>
                    <Text style={styles.heroCellValue}>{macros.protein}g</Text>
                    <Text style={styles.heroCellLabel}>Prot</Text>
                  </View>
                  <View style={styles.heroCell}>
                    <Text style={styles.heroCellValue}>{macros.carb}g</Text>
                    <Text style={styles.heroCellLabel}>Carb</Text>
                  </View>
                  <View style={styles.heroCell}>
                    <Text style={styles.heroCellValue}>{macros.fat}g</Text>
                    <Text style={styles.heroCellLabel}>Gord</Text>
                  </View>
                </>
              )}
            </View>
          ) : (
            <Text style={styles.heroHint}>Preencha sexo, idade, altura e peso para calcular.</Text>
          )}
        </Card>

        {/* Dados pessoais */}
        <Card>
          <Text style={styles.cardTitle}>Dados pessoais</Text>
          <Field label="Nome" value={name} onChange={setName} />
          <Text style={styles.label}>Sexo</Text>
          <View style={styles.segment}>
            {[
              { v: "M" as Sex, l: "Masculino" },
              { v: "F" as Sex, l: "Feminino" },
            ].map((o) => (
              <TouchableOpacity key={o.l} style={[styles.segItem, sex === o.v && styles.segItemActive]} onPress={() => setSex(o.v)}>
                <Text style={[styles.segText, sex === o.v && styles.segTextActive]}>{o.l}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.grid}>
            <Field label="Idade" value={age} onChange={setAge} numeric flex />
            <Field label="Altura (cm)" value={height} onChange={setHeight} numeric flex />
          </View>
          <View style={styles.grid}>
            <Field label="Peso atual (kg)" value={curWeight} onChange={setCurWeight} numeric flex />
            <Field label="Peso meta (kg)" value={goalWeight} onChange={setGoalWeight} numeric flex />
          </View>
        </Card>

        {/* Atividade */}
        <Card>
          <Text style={styles.cardTitle}>Nível de atividade</Text>
          <View style={{ gap: 8, marginTop: 10 }}>
            {ACTIVITY_OPTIONS.map((a) => (
              <TouchableOpacity key={a.value} style={[styles.option, activity === a.value && styles.optionActive]} onPress={() => setActivity(a.value)}>
                <Text style={styles.optionTitle}>{a.label}</Text>
                <Text style={styles.optionDesc}>{a.description}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        {/* Objetivo */}
        <Card>
          <Text style={styles.cardTitle}>Objetivo</Text>
          <View style={{ gap: 8, marginTop: 10 }}>
            {GOAL_OPTIONS.map((g) => (
              <TouchableOpacity key={g.value} style={[styles.option, goal === g.value && styles.optionActive]} onPress={() => setGoal(g.value)}>
                <Text style={styles.optionTitle}>{g.label}</Text>
                <Text style={styles.optionDesc}>{g.description}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        {/* Macros e água */}
        <Card>
          <Text style={styles.cardTitle}>Distribuição de macros</Text>
          <Text style={[styles.macroSum, macroSum !== 100 && { color: colors.danger }]}>
            Soma: {macroSum}% {macroSum !== 100 ? "(ideal somar 100%)" : ""}
          </Text>
          <View style={styles.grid}>
            <Field label="Proteínas %" value={proteinPct} onChange={setProteinPct} numeric flex />
            <Field label="Carbo. %" value={carbPct} onChange={setCarbPct} numeric flex />
            <Field label="Gordura %" value={fatPct} onChange={setFatPct} numeric flex />
          </View>
          <Field label="Meta de água diária (ml)" value={water} onChange={setWater} numeric />

          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Calcular meta calórica automaticamente</Text>
            <Switch value={autoCalc} onValueChange={setAutoCalc} trackColor={{ true: colors.brand }} thumbColor={colors.white} />
          </View>
          {!autoCalc && <Field label="Meta calórica manual (kcal)" value={manual} onChange={setManual} numeric />}
        </Card>

        <TouchableOpacity style={styles.saveBtn} onPress={onSave}>
          <Ionicons name={saved ? "checkmark" : "save-outline"} size={18} color={colors.white} />
          <Text style={styles.saveBtnText}>{saved ? "Salvo!" : "Salvar perfil"}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.resetBtn} onPress={confirmReset}>
          <Ionicons name="trash-outline" size={16} color={colors.danger} />
          <Text style={styles.resetText}>Apagar todos os dados</Text>
        </TouchableOpacity>

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function Field({
  label,
  value,
  onChange,
  numeric,
  flex,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  numeric?: boolean;
  flex?: boolean;
}) {
  return (
    <View style={[{ marginTop: 12 }, flex && { flex: 1 }]}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChange}
        keyboardType={numeric ? "numeric" : "default"}
        placeholderTextColor={colors.textFaint}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.md, gap: spacing.md },
  h1: { fontSize: 22, fontWeight: "800", color: colors.text, marginTop: 4 },
  sub: { fontSize: 13, color: colors.textMuted, marginTop: -8 },
  heroLabel: { color: colors.brand100, fontSize: 12, textTransform: "uppercase", letterSpacing: 0.5, textAlign: "center" },
  heroValue: { color: colors.white, fontSize: 44, fontWeight: "800", textAlign: "center", marginVertical: 2 },
  heroUnit: { color: colors.brand100, fontSize: 12, textAlign: "center" },
  heroHint: { color: colors.brand100, fontSize: 13, textAlign: "center", marginTop: 12 },
  heroRow: { flexDirection: "row", marginTop: spacing.md, gap: 6 },
  heroCell: { flex: 1, backgroundColor: "rgba(255,255,255,0.12)", borderRadius: radius.sm, paddingVertical: 8, alignItems: "center" },
  heroCellValue: { color: colors.white, fontSize: 14, fontWeight: "700" },
  heroCellLabel: { color: colors.brand100, fontSize: 10, marginTop: 1 },
  cardTitle: { fontSize: 14, fontWeight: "700", color: colors.text },
  label: { fontSize: 13, fontWeight: "600", color: colors.text, marginTop: 14, marginBottom: 8 },
  fieldLabel: { fontSize: 12, color: colors.textMuted, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: spacing.md, height: 46, fontSize: 15, color: colors.text },
  grid: { flexDirection: "row", gap: 10 },
  segment: { flexDirection: "row", gap: 8 },
  segItem: { flex: 1, height: 44, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, alignItems: "center", justifyContent: "center" },
  segItemActive: { backgroundColor: colors.brandLight, borderColor: colors.brand },
  segText: { color: colors.textMuted, fontWeight: "600" },
  segTextActive: { color: colors.brandDarker },
  option: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 12 },
  optionActive: { backgroundColor: colors.brandLight, borderColor: colors.brand },
  optionTitle: { fontSize: 14, fontWeight: "600", color: colors.text },
  optionDesc: { fontSize: 12, color: colors.textFaint, marginTop: 2 },
  macroSum: { fontSize: 12, color: colors.textFaint, marginTop: 4, marginBottom: 4 },
  switchRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: spacing.md, backgroundColor: colors.bg, borderRadius: radius.md, padding: 12 },
  switchLabel: { flex: 1, fontSize: 13, color: colors.textMuted, marginRight: 10 },
  saveBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: colors.brand, borderRadius: radius.md, height: 54 },
  saveBtnText: { color: colors.white, fontWeight: "700", fontSize: 16 },
  resetBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 10 },
  resetText: { color: colors.danger, fontSize: 14, fontWeight: "600" },
});
