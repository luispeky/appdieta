import { Ionicons } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import {
  Alert,
  FlatList,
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
import { FOOD_CATEGORIES } from "../lib/foods";
import { useStore } from "../lib/store";
import { colors, radius, spacing } from "../lib/theme";
import type { Food } from "../lib/types";

type FormState = {
  name: string;
  category: string;
  kcal: string;
  protein: string;
  carb: string;
  fat: string;
  fiber: string;
  servingLabel: string;
  servingGrams: string;
};

const EMPTY: FormState = {
  name: "",
  category: "Outros",
  kcal: "",
  protein: "",
  carb: "",
  fat: "",
  fiber: "",
  servingLabel: "",
  servingGrams: "",
};

export default function FoodsScreen() {
  const { foods, addFood, updateFood, removeFood } = useStore();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [modal, setModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return foods.filter(
      (f) => (!q || f.name.toLowerCase().includes(q)) && (!category || f.category === category)
    );
  }, [foods, query, category]);

  function openNew() {
    setForm(EMPTY);
    setEditingId(null);
    setModal(true);
  }

  function openEdit(f: Food) {
    setForm({
      name: f.name,
      category: f.category,
      kcal: String(f.kcal),
      protein: String(f.protein),
      carb: String(f.carb),
      fat: String(f.fat),
      fiber: String(f.fiber),
      servingLabel: f.servingLabel || "",
      servingGrams: f.servingGrams != null ? String(f.servingGrams) : "",
    });
    setEditingId(f.id);
    setModal(true);
  }

  async function save() {
    if (!form.name.trim()) {
      Alert.alert("Atenção", "Informe o nome do alimento.");
      return;
    }
    const payload = {
      name: form.name.trim(),
      category: form.category,
      kcal: Number(form.kcal) || 0,
      protein: Number(form.protein) || 0,
      carb: Number(form.carb) || 0,
      fat: Number(form.fat) || 0,
      fiber: Number(form.fiber) || 0,
      servingLabel: form.servingLabel.trim() || null,
      servingGrams: form.servingGrams ? Number(form.servingGrams) : null,
    };
    if (editingId) await updateFood(editingId, payload);
    else await addFood(payload);
    setModal(false);
  }

  function confirmDelete(f: Food) {
    Alert.alert("Excluir", `Excluir "${f.name}"?`, [
      { text: "Cancelar", style: "cancel" },
      { text: "Excluir", style: "destructive", onPress: () => removeFood(f.id) },
    ]);
  }

  const set = (k: keyof FormState, v: string) => setForm((s) => ({ ...s, [k]: v }));

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.content}>
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.h1}>Alimentos</Text>
            <Text style={styles.sub}>Valores por 100 g · crie os seus.</Text>
          </View>
          <TouchableOpacity style={styles.newBtn} onPress={openNew}>
            <Ionicons name="add" size={20} color={colors.white} />
            <Text style={styles.newBtnText}>Novo</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.searchBox}>
          <Ionicons name="search" size={18} color={colors.textFaint} />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar alimento..."
            placeholderTextColor={colors.textFaint}
            value={query}
            onChangeText={setQuery}
          />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips} contentContainerStyle={{ gap: 8, paddingVertical: 2 }}>
          <Chip label="Todas" active={category === ""} onPress={() => setCategory("")} />
          {FOOD_CATEGORIES.map((c) => (
            <Chip key={c} label={c} active={category === c} onPress={() => setCategory(c)} />
          ))}
        </ScrollView>

        <FlatList
          data={filtered}
          keyExtractor={(f) => f.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
          ListEmptyComponent={<Text style={styles.empty}>Nenhum alimento encontrado.</Text>}
          renderItem={({ item }) => (
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.foodName}>
                  {item.name}
                  {item.custom ? <Text style={styles.tag}>  meu</Text> : null}
                </Text>
                <Text style={styles.foodSub}>
                  {item.category} · P {item.protein} · C {item.carb} · G {item.fat}
                </Text>
              </View>
              <Text style={styles.kcal}>{Math.round(item.kcal)}</Text>
              {item.custom ? (
                <View style={{ flexDirection: "row", marginLeft: 8 }}>
                  <TouchableOpacity onPress={() => openEdit(item)} hitSlop={8} style={{ padding: 4 }}>
                    <Ionicons name="pencil" size={16} color={colors.textMuted} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => confirmDelete(item)} hitSlop={8} style={{ padding: 4 }}>
                    <Ionicons name="trash-outline" size={16} color={colors.textFaint} />
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={{ width: 8 }} />
              )}
            </View>
          )}
        />
      </View>

      {/* Modal criar/editar */}
      <Modal visible={modal} animationType="slide" transparent onRequestClose={() => setModal(false)}>
        <Pressable style={styles.backdrop} onPress={() => setModal(false)} />
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.sheetWrap}>
          <View style={styles.sheet}>
            <View style={styles.handle} />
            <Text style={styles.modalTitle}>{editingId ? "Editar alimento" : "Novo alimento"}</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Label text="Nome" />
              <TextInput style={styles.input} value={form.name} onChangeText={(v) => set("name", v)} placeholder="Ex.: Pão caseiro" placeholderTextColor={colors.textFaint} />

              <Label text="Categoria" />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                {FOOD_CATEGORIES.map((c) => (
                  <Chip key={c} label={c} active={form.category === c} onPress={() => set("category", c)} />
                ))}
              </ScrollView>

              <Label text="Valores por 100 g" />
              <View style={styles.grid}>
                <Field label="Calorias" value={form.kcal} onChange={(v) => set("kcal", v)} />
                <Field label="Proteína" value={form.protein} onChange={(v) => set("protein", v)} />
                <Field label="Carbo." value={form.carb} onChange={(v) => set("carb", v)} />
                <Field label="Gordura" value={form.fat} onChange={(v) => set("fat", v)} />
              </View>
              <View style={styles.grid}>
                <Field label="Fibras" value={form.fiber} onChange={(v) => set("fiber", v)} />
                <Field label="Porção (g)" value={form.servingGrams} onChange={(v) => set("servingGrams", v)} />
              </View>
              <Label text="Porção (rótulo)" />
              <TextInput style={styles.input} value={form.servingLabel} onChangeText={(v) => set("servingLabel", v)} placeholder="1 fatia" placeholderTextColor={colors.textFaint} />

              <View style={{ flexDirection: "row", gap: 10, marginTop: spacing.lg, marginBottom: spacing.md }}>
                <TouchableOpacity style={[styles.btn, styles.btnGhost]} onPress={() => setModal(false)}>
                  <Text style={styles.btnGhostText}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.btn, styles.btnPrimary]} onPress={save}>
                  <Text style={styles.btnPrimaryText}>Salvar</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

function Label({ text }: { text: string }) {
  return <Text style={styles.label}>{text}</Text>;
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput style={styles.input} value={value} onChangeText={onChange} keyboardType="numeric" placeholder="0" placeholderTextColor={colors.textFaint} />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { flex: 1, padding: spacing.md, gap: spacing.sm },
  headerRow: { flexDirection: "row", alignItems: "center", marginTop: 4 },
  h1: { fontSize: 22, fontWeight: "800", color: colors.text },
  sub: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  newBtn: { flexDirection: "row", alignItems: "center", gap: 3, backgroundColor: colors.brand, paddingHorizontal: 14, paddingVertical: 10, borderRadius: radius.md },
  newBtnText: { color: colors.white, fontWeight: "700", fontSize: 14 },
  searchBox: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, paddingHorizontal: spacing.md, height: 46 },
  searchInput: { flex: 1, fontSize: 15, color: colors.text },
  chips: { flexGrow: 0, marginVertical: 2 },
  chip: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.full, paddingHorizontal: 14, paddingVertical: 7, backgroundColor: colors.card },
  chipActive: { backgroundColor: colors.brandLight, borderColor: colors.brand },
  chipText: { fontSize: 13, color: colors.textMuted },
  chipTextActive: { color: colors.brandDarker, fontWeight: "600" },
  row: { flexDirection: "row", alignItems: "center", backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: 12, marginBottom: 8 },
  foodName: { fontSize: 14, fontWeight: "600", color: colors.text },
  tag: { fontSize: 11, color: colors.brandDark, fontWeight: "700" },
  foodSub: { fontSize: 12, color: colors.textFaint, marginTop: 2 },
  kcal: { fontSize: 15, fontWeight: "700", color: colors.textMuted },
  empty: { textAlign: "center", color: colors.textFaint, paddingVertical: 40, fontSize: 14 },
  backdrop: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(15,23,42,0.4)" },
  sheetWrap: { flex: 1, justifyContent: "flex-end" },
  sheet: { backgroundColor: colors.card, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: spacing.lg, paddingTop: spacing.sm, maxHeight: "88%" },
  handle: { alignSelf: "center", width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border, marginBottom: spacing.sm },
  modalTitle: { fontSize: 17, fontWeight: "700", color: colors.text, marginBottom: spacing.sm },
  label: { fontSize: 13, fontWeight: "600", color: colors.text, marginTop: spacing.md, marginBottom: 8 },
  fieldLabel: { fontSize: 12, color: colors.textMuted, marginBottom: 5 },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: spacing.md, height: 46, fontSize: 15, color: colors.text, backgroundColor: colors.card },
  grid: { flexDirection: "row", gap: 10, marginTop: 4 },
  btn: { flex: 1, height: 50, borderRadius: radius.md, alignItems: "center", justifyContent: "center" },
  btnGhost: { borderWidth: 1, borderColor: colors.border },
  btnGhostText: { color: colors.textMuted, fontWeight: "700", fontSize: 15 },
  btnPrimary: { backgroundColor: colors.brand },
  btnPrimaryText: { color: colors.white, fontWeight: "700", fontSize: 15 },
});
