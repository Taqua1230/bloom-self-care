// Reusable message shown when a list has no records yet.

import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../constants/theme";

export default function EmptyState({ icon = "flower-outline", title, message }) {
  return (
    <View style={styles.box}>
      <Ionicons name={icon} size={46} color={COLORS.rose} />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: "center",
    padding: 30,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderStyle: "dashed",
  },
  title: {
    marginTop: 10,
    fontSize: 18,
    fontWeight: "bold",
    color: COLORS.text,
  },
  message: {
    marginTop: 6,
    textAlign: "center",
    color: COLORS.muted,
    lineHeight: 21,
  },
});
