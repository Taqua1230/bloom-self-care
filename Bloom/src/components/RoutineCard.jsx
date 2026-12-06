// Reusable card for one routine step from SQLite.
// - Tab 1 passes "done" and "onToggle": tapping the card ticks / unticks it for today.
// - Tab 2 passes Edit / Delete buttons as "children" and no onToggle.

import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, CATEGORY_ICONS } from "../constants/theme";
import { describeStep } from "../domain/routine";

export default function RoutineCard({ step, done = false, onToggle, selected, children }) {
  const content = (
    <View style={styles.row}>
      <View style={[styles.iconBox, done && { backgroundColor: COLORS.sage }]}>
        <Ionicons
          name={CATEGORY_ICONS[step.category] || "sparkles-outline"}
          size={22}
          color={done ? COLORS.white : COLORS.rose}
        />
      </View>

      <View style={styles.info}>
        <Text style={[styles.name, done && styles.doneName]}>{step.name}</Text>
        <Text style={styles.details}>{describeStep(step)}</Text>
      </View>

      {onToggle && (
        <Ionicons
          name={done ? "checkmark-circle" : "ellipse-outline"}
          size={30}
          color={done ? COLORS.sage : COLORS.border}
        />
      )}
    </View>
  );

  return (
    <View style={[styles.card, selected && styles.selectedCard, done && styles.doneCard]}>
      {onToggle ? <Pressable onPress={onToggle}>{content}</Pressable> : content}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    elevation: 2,
  },
  doneCard: {
    backgroundColor: "#F6F8F4",
  },
  selectedCard: {
    borderWidth: 2,
    borderColor: COLORS.rose,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.blush,
    justifyContent: "center",
    alignItems: "center",
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 17,
    fontWeight: "bold",
    color: COLORS.text,
  },
  doneName: {
    color: COLORS.muted,
    textDecorationLine: "line-through",
  },
  details: {
    marginTop: 3,
    color: COLORS.muted,
  },
});
