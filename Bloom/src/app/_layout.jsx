// Root layout: opens the SQLite database (Lesson 12) and creates the
// four bottom tabs with Expo Router (Lessons 6 and 12).

import { Tabs } from "expo-router";
import { SQLiteProvider } from "expo-sqlite";
import { Ionicons } from "@expo/vector-icons";

import { createDatabase } from "../database/database";
import { COLORS } from "../constants/theme";

export default function RootLayout() {
  return (
    <SQLiteProvider databaseName="bloom_v2.db" onInit={createDatabase}>
      <Tabs
        screenOptions={{
          headerStyle: { backgroundColor: COLORS.cream },
          headerTintColor: COLORS.text,
          headerTitleStyle: { fontWeight: "bold" },
          headerShadowVisible: false,

          tabBarActiveTintColor: COLORS.rose,
          tabBarInactiveTintColor: COLORS.muted,
          tabBarStyle: {
            backgroundColor: COLORS.white,
            height: 70,
            paddingTop: 6,
            paddingBottom: 10,
            borderTopColor: COLORS.border,
          },
          tabBarLabelStyle: { fontSize: 12, fontWeight: "600" },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Today",
            headerTitle: "Bloom",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="flower-outline" size={size} color={color} />
            ),
          }}
        />

        <Tabs.Screen
          name="manage"
          options={{
            title: "Manage",
            headerTitle: "Manage Routine",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="create-outline" size={size} color={color} />
            ),
          }}
        />

        <Tabs.Screen
          name="shelf"
          options={{
            title: "Shelf",
            headerTitle: "My Product Shelf",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="cloud-outline" size={size} color={color} />
            ),
          }}
        />

        <Tabs.Screen
          name="dashboard"
          options={{
            title: "Dashboard",
            headerTitle: "Dashboard",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="stats-chart-outline" size={size} color={color} />
            ),
          }}
        />
      </Tabs>
    </SQLiteProvider>
  );
}
