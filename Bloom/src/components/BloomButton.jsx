// Reusable button so every button in Bloom has the same rounded style.
// variant: "primary" (rose), "light" (outline) or "danger" (red)

import { Pressable, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../constants/theme";

export default function BloomButton({ title, onPress, icon, variant = "primary", disabled = false, small = false }) {
  const textColor = variant === "light" ? COLORS.rose : COLORS.white;

  return (
    <Pressable
      style={[
        styles.button,
        styles[variant],
        small && styles.small,
        disabled && { opacity: 0.5 },
      ]}
      onPress={onPress}
      disabled={disabled}
    >
      {icon && <Ionicons name={icon} size={small ? 16 : 20} color={textColor} />}
      <Text style={[styles.text, { color: textColor }, small && styles.smallText]}>
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    paddingVertical: 15,
    paddingHorizontal: 18,
    borderRadius: 25,
    marginTop: 12,
  },
  primary: {
    backgroundColor: COLORS.rose,
  },
  light: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.rose,
  },
  danger: {
    backgroundColor: COLORS.danger,
  },
  small: {
    flex: 1,
    paddingVertical: 10,
    marginTop: 12,
  },
  text: {
    fontSize: 16,
    fontWeight: "bold",
  },
  smallText: {
    fontSize: 14,
  },
});
