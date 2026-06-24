import { Ionicons } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { MEALS } from "../lib/nutrition";
import { useStore } from "../lib/store";
import { colors, radius, spacing } from "../lib/theme";
import type { Food } from "../lib/types";

export default function AddFoodSheet({
  visible,
  onClose,
  date,
  defaultMeal = "breakfast",
}: {
  visible: boolean;
  onClose: () => void;
  date: string;
  defaultMeal?: string;
}) {
  const { foods, addDiary } = useStore();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Food | null>(null);
  const [meal, setMeal] = useState(defaultMeal);
  const [grams, setGrams] = useState("100");

  React.useEffect(() => {
    if (visible) {
      setQuery("");
      setSelected(null);
      setMeal(defaultMeal);
      setGrams("100");
    }
  }, [visible, defaultMeal]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q ? foods.filter((f) => f.name.toLowerCase().includes(q)) : foods;
    return list.slice(0, 80);
  }, [query, foods]);

  const preview = useMemo(() => {
    if (!selected) return null;
    const f = (Number(grams) || 0) / 100;
    return {
      kcal: Math.round(selected.kcal * f),
      protein: Math.round(selected.protein * f * 10) / 10,
      carb: Math.round(selected.carb * f * 10) / 10,
      fat: Math.round(selected.fat * f * 10) / 10,
    };
  }, [selected, grams]);

  function pick(f: Food) {
    setSelected(f);
    setGrams(String(f.servingGrams || 100));
  }

  async function save() {
    const g = Number(grams);
    if (!selected || !g || g <= 0) return;
    await addDiary(selected, g, meal, date);
    onClose();
  }

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.sheetWrap}
        pointerEvents="box-none"
      >
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <Text style={styles.title}>{selected ? selected.name : "Adicionar alimento"}</Text>
            <TouchableOpacity onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={22} color={colors.textMuted} />
            </TouchableOpacity>
          </View>

          {!selected ? (
            <>
              <View style={styles.searchBox}>
                <Ionicons name="search" size={18} color={colors.textFaint} />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Buscar alimento..."
                  placeholderTextColor={colors.textFaint}
                  value={query}
                  onChangeText={setQuery}
                  autoFocus
                />
              </View>
              <FlatList
                data={filtered}
                keyExtractor={(f) => f.id}
                keyboardShouldPersistTaps="handled"
                style={{ marginTop: spacing.sm }}
                ListEmptyComponent={<Text style={styles.empty}>Nenhum alimento encontrado.</Text>}
                renderItem={({ item }) => (
                  <TouchableOpacity style={styles.foodRow} onPress={() => pick(item)}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.foodName}>
                        {item.name}
                        {item.custom ? <Text style={styles.tag}>  meu</Text> : null}
                      </Text>
                      <Text style={styles.foodSub}>
                        {item.category} · {Math.round(item.kcal)} kcal/100g
                      </Text>
                    </View>
                    <Ionicons name="add-circle" size={24} color={colors.brand} />
                  </TouchableOpacity>
                )}
              />
            </>
          ) : (
            <View>
              <TouchableOpacity onPress={() => setSelected(null)} style={{ marginBottom: spacing.sm }}>
                <Text style={styles.back}>← voltar à busca</Text>
              </TouchableOpacity>

              <Text style={styles.fieldLabel}>Refeição</Text>
              <View style={styles.mealRow}>
                {MEALS.map((m) => (
                  <TouchableOpacity
                    key={m.value}
                    onPress={() => setMeal(m.value)}
                    style={[styles.mealChip, meal === m.value && styles.mealChipActive]}
                  >
                    <Text style={[styles.mealChipText, meal === m.value && styles.mealChipTextActive]}>
                      {m.icon} {m.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={[styles.fieldLabel, { marginTop: spacing.md }]}>Quantidade (g)</Text>
              <TextInput
                style={styles.gramsInput}
                keyboardType="numeric"
                value={grams}
                onChangeText={setGrams}
              />
              {selected.servingLabel && selected.servingGrams ? (
                <TouchableOpacity onPress={() => setGrams(String(selected.servingGrams))}>
                  <Text style={styles.serving}>
                    porção: {selected.servingLabel} ({selected.servingGrams} g)
                  </Text>
                </TouchableOpacity>
              ) : null}

              {preview && (
                <View style={styles.previewRow}>
                  {[
                    { label: "kcal", value: `${preview.kcal}`, color: colors.brand },
                    { label: "Prot", value: `${preview.protein}g`, color: colors.protein },
                    { label: "Carb", value: `${preview.carb}g`, color: colors.carb },
                    { label: "Gord", value: `${preview.fat}g`, color: colors.fat },
                  ].map((m) => (
                    <View key={m.label} style={styles.previewCell}>
                      <Text style={[styles.previewValue, { color: m.color }]}>{m.value}</Text>
                      <Text style={styles.previewLabel}>{m.label}</Text>
                    </View>
                  ))}
                </View>
              )}

              <TouchableOpacity style={styles.saveBtn} onPress={save}>
                <Ionicons name="checkmark" size={18} color={colors.white} />
                <Text style={styles.saveBtnText}>Adicionar ao diário</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(15,23,42,0.4)" },
  sheetWrap: { flex: 1, justifyContent: "flex-end" },
  sheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    paddingTop: spacing.sm,
    maxHeight: "85%",
  },
  handle: { alignSelf: "center", width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border, marginBottom: spacing.sm },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: spacing.md },
  title: { fontSize: 17, fontWeight: "700", color: colors.text, flex: 1, marginRight: 10 },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.bg,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    height: 46,
  },
  searchInput: { flex: 1, fontSize: 15, color: colors.text },
  empty: { textAlign: "center", color: colors.textFaint, paddingVertical: 30, fontSize: 14 },
  foodRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  foodName: { fontSize: 14, fontWeight: "600", color: colors.text },
  tag: { fontSize: 11, color: colors.brandDark, fontWeight: "700" },
  foodSub: { fontSize: 12, color: colors.textFaint, marginTop: 2 },
  back: { color: colors.textMuted, fontSize: 14 },
  fieldLabel: { fontSize: 13, fontWeight: "600", color: colors.text, marginBottom: 8 },
  mealRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  mealChip: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.full, paddingHorizontal: 12, paddingVertical: 8 },
  mealChipActive: { backgroundColor: colors.brandLight, borderColor: colors.brand },
  mealChipText: { fontSize: 13, color: colors.textMuted },
  mealChipTextActive: { color: colors.brandDarker, fontWeight: "600" },
  gramsInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    height: 48,
    fontSize: 16,
    color: colors.text,
  },
  serving: { color: colors.brandDark, fontSize: 13, marginTop: 8 },
  previewRow: { flexDirection: "row", gap: 8, marginTop: spacing.md },
  previewCell: { flex: 1, backgroundColor: colors.bg, borderRadius: radius.md, paddingVertical: 12, alignItems: "center" },
  previewValue: { fontSize: 17, fontWeight: "700" },
  previewLabel: { fontSize: 11, color: colors.textFaint, marginTop: 2 },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.brand,
    borderRadius: radius.md,
    height: 52,
    marginTop: spacing.lg,
  },
  saveBtnText: { color: colors.white, fontSize: 15, fontWeight: "700" },
});
