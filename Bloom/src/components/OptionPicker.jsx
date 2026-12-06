// Reusable group of choice buttons (same idea as the Hot / Cold buttons in Lesson 12).
// The buttons share the row equally and wrap onto a new line when there are many
// (3 categories fit in one row; 7 week days use two rows).
// "labels" can show short text (e.g. "Fri") while the value stays a number (5).

import { View, Text, Pressable, StyleSheet } from "react-native";
import { COLORS } from "../constants/theme";

export default function OptionPicker({ options, value, onChange, labels }) {
  return (
    <View style={styles.row}>
      {options.map((option, index) => (
        <Pressable
          key={String(option)}
          style={[styles.option, value === option && styles.selected]}
          onPress={() => onChange(option)}
        >
          <Text style={[styles.text, value === option && styles.selectedText]}>
            {labels ? labels[index] : option}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  option: {
    flexGrow: 1,
    flexBasis: "22%",
    paddingVertical: 11,
    borderRadius: 20,
    alignItems: "center",
    backgroundColor: COLORS.cream,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  selected: {
    backgroundColor: COLORS.blush,
    borderColor: COLORS.rose,
  },
  text: {
    color: COLORS.muted,
    fontWeight: "600",
  },
  selectedText: {
    color: COLORS.text,
  },
});
