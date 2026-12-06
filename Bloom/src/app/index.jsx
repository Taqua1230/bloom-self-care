// TAB 1 - Today
// READ: shows the routine steps from SQLite that are due today, grouped into
// Morning, Evening and Today's weekly care. Tap a step to tick it for today.
// Ticks are saved in the "completions" table, so tomorrow starts fresh automatically.

import { useState, useCallback } from "react";
import { View, Text, ScrollView, Alert, StyleSheet } from "react-native";
import { useFocusEffect, router } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { Ionicons } from "@expo/vector-icons";

import { routineRepository } from "../data/routineRepository";
import { groupStepsForToday, calculatePercent } from "../domain/routine";
import { todayString, WEEKDAYS } from "../domain/dates";
import RoutineCard from "../components/RoutineCard";
import EmptyState from "../components/EmptyState";
import BloomButton from "../components/BloomButton";
import { COLORS, TIME_ICONS } from "../constants/theme";

const SECTIONS = [
  { key: "Morning", title: "Morning" },
  { key: "Evening", title: "Evening" },
  { key: "Weekly", title: "Today's weekly care" },
];

// Greeting that changes with the time of day
function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default function Today() {
  const db = useSQLiteContext();
  const [steps, setSteps] = useState([]);
  const [doneIds, setDoneIds] = useState([]);

  const today = todayString();
  const weekday = new Date().getDay(); // 0 = Sunday ... 6 = Saturday

  // READ: all steps + the ones already ticked today
  const loadToday = useCallback(async () => {
    try {
      setSteps(await routineRepository.getAll(db));
      setDoneIds(await routineRepository.getDoneStepIds(db, todayString()));
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Could not load your routine.");
    }
  }, [db]);

  // Reload every time the tab opens (changes from Tab 2 appear here)
  useFocusEffect(
    useCallback(() => {
      loadToday();
    }, [loadToday])
  );

  // Tap a step: tick it, or untick it if it was already done today
  async function toggleStep(step) {
    try {
      if (doneIds.includes(step.id)) {
        await routineRepository.unmarkDone(db, step.id, today);
        setDoneIds(doneIds.filter((id) => id !== step.id));
      } else {
        await routineRepository.markDone(db, step.id, today);
        setDoneIds([...doneIds, step.id]);
      }
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Could not update this step.");
    }
  }

  // Calculated values (not stored in state, Lesson 14)
  const groups = groupStepsForToday(steps, weekday);
  const doneToday = groups.due.filter((step) => doneIds.includes(step.id)).length;
  const percent = calculatePercent(doneToday, groups.due.length);
  const allDone = groups.due.length > 0 && doneToday === groups.due.length;

  const dateText = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 30 }}>
      {/* ---------- Header ---------- */}
      <View style={styles.hero}>
        <View style={styles.heroTop}>
          <View style={{ flex: 1 }}>
            <Text style={styles.greeting}>{getGreeting()}</Text>
            <Text style={styles.date}>{dateText}</Text>
          </View>
          <Ionicons name="flower" size={36} color={COLORS.rose} />
        </View>

        <Text style={styles.progressText}>
          {doneToday} of {groups.due.length} steps done today
        </Text>
        <View style={styles.barBackground}>
          <View style={[styles.barFill, { width: `${percent}%` }]} />
        </View>

        <Text style={styles.quote}>
          {allDone
            ? "All done for today. You took good care of yourself."
            : "Small daily rituals, big gentle changes."}
        </Text>
      </View>

      {/* ---------- Empty states ---------- */}
      {steps.length === 0 && (
        <View style={{ marginTop: 16 }}>
          <EmptyState
            title="Your routine is empty"
            message="Add your skincare, haircare and wellness steps once. Bloom shows you what to do every day."
          />
          <BloomButton title="Create my routine" icon="add" onPress={() => router.push("/manage")} />
        </View>
      )}

      {steps.length > 0 && groups.due.length === 0 && (
        <View style={{ marginTop: 16 }}>
          <EmptyState
            icon="cafe-outline"
            title="Nothing due today"
            message={`You have no steps for ${WEEKDAYS[weekday]}. Enjoy a calm day.`}
          />
        </View>
      )}

      {/* ---------- Today's steps by section ---------- */}
      {SECTIONS.map((section) =>
        groups[section.key].length > 0 ? (
          <View key={section.key}>
            <View style={styles.sectionHeader}>
              <Ionicons name={TIME_ICONS[section.key]} size={20} color={COLORS.rose} />
              <Text style={styles.sectionTitle}>{section.title}</Text>
            </View>

            {groups[section.key].map((step) => (
              <RoutineCard
                key={step.id}
                step={step}
                done={doneIds.includes(step.id)}
                onToggle={() => toggleStep(step)}
              />
            ))}
          </View>
        ) : null
      )}

      {groups.due.length > 0 && (
        <Text style={styles.hint}>Tap a step to tick it. Ticks reset every new day.</Text>
      )}

      {/* ---------- Steps not due today (weekly steps for other days) ---------- */}
      {groups.notToday.length > 0 && (
        <View>
          <View style={styles.sectionHeader}>
            <Ionicons name="time-outline" size={20} color={COLORS.muted} />
            <Text style={styles.sectionTitle}>Rest of my routine</Text>
          </View>
          <Text style={styles.sectionNote}>Not due today, so they cannot be ticked yet.</Text>

          {/* No onToggle: these cards are shown, but not tappable */}
          {groups.notToday.map((step) => (
            <RoutineCard key={step.id} step={step} />
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.cream,
    paddingHorizontal: 16,
  },
  hero: {
    backgroundColor: COLORS.blush,
    borderRadius: 24,
    padding: 20,
    marginTop: 8,
  },
  heroTop: {
    flexDirection: "row",
    alignItems: "center",
  },
  greeting: {
    fontSize: 26,
    fontWeight: "bold",
    color: COLORS.text,
  },
  date: {
    marginTop: 4,
    color: COLORS.muted,
  },
  progressText: {
    marginTop: 18,
    marginBottom: 8,
    fontWeight: "600",
    color: COLORS.text,
  },
  barBackground: {
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.white,
    overflow: "hidden",
  },
  barFill: {
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.rose,
  },
  quote: {
    marginTop: 14,
    fontStyle: "italic",
    color: COLORS.muted,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 20,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: COLORS.text,
  },
  sectionNote: {
    marginTop: -4,
    marginBottom: 10,
    color: COLORS.muted,
    fontSize: 13,
  },
  hint: {
    marginTop: 8,
    textAlign: "center",
    color: COLORS.muted,
    fontSize: 13,
  },
});
