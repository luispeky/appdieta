import { Ionicons } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Card from "../components/Card";
import WeightChart from "../components/WeightChart";
import { formatDateLong, num, todayStr } from "../lib/date";
import { bmi } from "../lib/nutrition";
import { useStore } from "../lib/store";
import { colors, radius, spacing } from "../lib/theme";

export default function WeightScreen() {
  const { weight, profile, addWeight, removeWeight } = useStore();
  const [modal, setModal] = useState(false);
  const [value, setValue] = useState("");
  const [note, setNote] = useState("");

  const series = weight.map((w) => ({ date: w.date, weight: w.weight }));
  const current = weight.length ? weight[weight.length - 1].weight : profile.currentWeight ?? null;
  const start = weight.length ? weight[0].weight : null;
  const diff = current != null && start != null ? Math.round((current - start) * 10) / 10 : null;
  const toGoal =
    current != null && profile.goalWeight != null ? Math.round((current - profile.goalWeight) * 10) / 10 : null;
  const imc = bmi(current, profile.heightCm);

  const reversed = useMemo(() => [...weight].reverse(), [weight]);

  async function save() {
    const v = Number(value);
    if (!v || v <= 0) {
      Alert.alert("Atenção", "Informe um peso válido.");
      return;
    }
    await addWeight(v, todayStr(), note.trim() || undefined);
    setValue("");
    setNote("");
    setModal(false);
  }

  function confirmDelete(id: string) {
    Alert.alert("Excluir", "Excluir este registro de peso?", [
      { text: "Cancelar", style: "cancel" },
      { text: "Excluir", style: "destructive", onPress: () => removeWeight(id) },
    ]);
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.h1}>Peso & progresso</Text>
            <Text style={styles.sub}>Acompanhe sua evolução.</Text>
          </View>
          <TouchableOpacity style={styles.newBtn} onPress={() => setModal(true)}>
            <Ionicons name="add" size={20} color={colors.white} />
            <Text style={styles.newBtnText}>Registrar</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.statsRow}>
          <Stat icon="barbell" color={colors.brand} label="Peso atual" value={current != null ? `${num(current)} kg` : "—"} />
          <Stat
            icon="trending-down"
            color={colors.brandDark}
            label="Variação"
            value={diff != null ? `${diff > 0 ? "+" : ""}${num(diff)} kg` : "—"}
          />
        </View>
        <View style={styles.statsRow}>
          <Stat icon="flag" color={colors.carb} label="Falta p/ meta" value={toGoal != null ? `${num(Math.abs(toGoal))} kg` : "—"} />
          <Stat icon="body" color={imc?.color || colors.water} label="IMC" value={imc ? `${imc.value}` : "—"} hint={imc?.label} hintColor={imc?.color} />
        </View>

        <Card>
          <Text style={styles.cardTitle}>Curva de peso</Text>
          <WeightChart data={series} goal={profile.goalWeight} height={240} />
        </Card>

        <Card style={{ padding: 0, overflow: "hidden" }}>
          <Text style={[styles.cardTitle, { padding: spacing.md }]}>Histórico</Text>
          {reversed.length === 0 ? (
            <Text style={styles.empty}>Nenhum peso registrado ainda.</Text>
          ) : (
            reversed.map((l, i) => {
              const prev = reversed[i + 1];
              const delta = prev ? Math.round((l.weight - prev.weight) * 10) / 10 : null;
              return (
                <TouchableOpacity key={l.id} style={styles.histRow} onLongPress={() => confirmDelete(l.id)}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.histDate}>{formatDateLong(l.date)}</Text>
                    {l.note ? <Text style={styles.histNote}>{l.note}</Text> : null}
                  </View>
                  {delta != null && (
                    <Text style={[styles.histDelta, { color: delta < 0 ? colors.brand : delta > 0 ? colors.danger : colors.textFaint }]}>
                      {delta > 0 ? "+" : ""}
                      {num(delta)}
                    </Text>
                  )}
                  <Text style={styles.histWeight}>{num(l.weight)} kg</Text>
                  <TouchableOpacity onPress={() => confirmDelete(l.id)} hitSlop={8} style={{ marginLeft: 10 }}>
                    <Ionicons name="trash-outline" size={16} color={colors.textFaint} />
                  </TouchableOpacity>
                </TouchableOpacity>
              );
            })
          )}
        </Card>

        <View style={{ height: 20 }} />
      </ScrollView>

      <Modal visible={modal} animationType="slide" transparent onRequestClose={() => setModal(false)}>
        <Pressable style={styles.backdrop} onPress={() => setModal(false)} />
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.sheetWrap}>
          <View style={styles.sheet}>
            <View style={styles.handle} />
            <Text style={styles.modalTitle}>Registrar peso de hoje</Text>
            <Text style={styles.fieldLabel}>Peso (kg)</Text>
            <TextInput style={styles.input} keyboardType="numeric" value={value} onChangeText={setValue} placeholder="82.5" placeholderTextColor={colors.textFaint} autoFocus />
            <Text style={[styles.fieldLabel, { marginTop: spacing.md }]}>Observação (opcional)</Text>
            <TextInput style={styles.input} value={note} onChangeText={setNote} placeholder="Ex.: em jejum" placeholderTextColor={colors.textFaint} />
            <TouchableOpacity style={styles.saveBtn} onPress={save}>
              <Text style={styles.saveBtnText}>Salvar registro</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

function Stat({ icon, color, label, value, hint, hintColor }: { icon: any; color: string; label: string; value: string; hint?: string; hintColor?: string }) {
  return (
    <Card style={{ flex: 1, padding: spacing.md }}>
      <View style={styles.statHead}>
        <View style={styles.statIcon}>
          <Ionicons name={icon} size={16} color={color} />
        </View>
        <Text style={styles.statLabel}>{label}</Text>
      </View>
      <Text style={styles.statValue}>{value}</Text>
      {hint ? <Text style={[styles.statHint, { color: hintColor || colors.textFaint }]}>{hint}</Text> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.md, gap: spacing.md },
  headerRow: { flexDirection: "row", alignItems: "center", marginTop: 4 },
  h1: { fontSize: 22, fontWeight: "800", color: colors.text },
  sub: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  newBtn: { flexDirection: "row", alignItems: "center", gap: 3, backgroundColor: colors.brand, paddingHorizontal: 14, paddingVertical: 10, borderRadius: radius.md },
  newBtnText: { color: colors.white, fontWeight: "700", fontSize: 14 },
  statsRow: { flexDirection: "row", gap: spacing.md },
  statHead: { flexDirection: "row", alignItems: "center", gap: 8 },
  statIcon: { width: 30, height: 30, borderRadius: 8, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg },
  statLabel: { fontSize: 12, color: colors.textMuted, fontWeight: "500" },
  statValue: { fontSize: 19, fontWeight: "800", color: colors.text, marginTop: 8 },
  statHint: { fontSize: 11, fontWeight: "600", marginTop: 1 },
  cardTitle: { fontSize: 14, fontWeight: "700", color: colors.text },
  empty: { textAlign: "center", color: colors.textFaint, paddingVertical: 30, fontSize: 14 },
  histRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: spacing.md, paddingVertical: 12, borderTopWidth: 1, borderTopColor: "#f8fafc" },
  histDate: { fontSize: 14, fontWeight: "600", color: colors.text, textTransform: "capitalize" },
  histNote: { fontSize: 12, color: colors.textFaint, marginTop: 2 },
  histDelta: { fontSize: 13, fontWeight: "600", marginRight: 12 },
  histWeight: { fontSize: 15, fontWeight: "800", color: colors.text },
  backdrop: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(15,23,42,0.4)" },
  sheetWrap: { flex: 1, justifyContent: "flex-end" },
  sheet: { backgroundColor: colors.card, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: spacing.lg, paddingTop: spacing.sm },
  handle: { alignSelf: "center", width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border, marginBottom: spacing.sm },
  modalTitle: { fontSize: 17, fontWeight: "700", color: colors.text, marginBottom: spacing.md },
  fieldLabel: { fontSize: 13, fontWeight: "600", color: colors.text, marginBottom: 8 },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: spacing.md, height: 48, fontSize: 16, color: colors.text },
  saveBtn: { backgroundColor: colors.brand, borderRadius: radius.md, height: 52, alignItems: "center", justifyContent: "center", marginTop: spacing.lg },
  saveBtnText: { color: colors.white, fontWeight: "700", fontSize: 15 },
});
