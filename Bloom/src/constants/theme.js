// Bloom design system: colors and icons in one place, so every screen
// looks the same (DRY: Don't Repeat Yourself).
// The business lists (categories, times, product types) live in src/domain.

export const COLORS = {
  blush: "#F4DCE3",
  cream: "#FFF9F5",
  rose: "#C98FA3",
  sage: "#B9C8B1",
  lavender: "#E9E2F3",
  text: "#51443F",
  muted: "#8C7B75",
  white: "#FFFFFF",
  border: "#EADBD5",
  danger: "#B5545C",
  warning: "#F6E3C6",
};

// Icon for each category / product type (Ionicons names)
export const CATEGORY_ICONS = {
  Skincare: "flower-outline",
  Haircare: "cut-outline",
  Wellness: "leaf-outline",
  Body: "water-outline",
};

// Icon for each part of the day
export const TIME_ICONS = {
  Morning: "sunny-outline",
  Evening: "moon-outline",
  Weekly: "calendar-outline",
};
