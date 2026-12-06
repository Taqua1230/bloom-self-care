// TAB 2 - Manage Routine
// CREATE, UPDATE and DELETE the routine steps shown in Tab 1 (SQLite).
// Weekly steps get a day of the week, so they appear in Tab 1 only on that day.

import { useState, useCallback } from "react";
import { View, Text, TextInput, FlatList, Alert, StyleSheet } from "react-native";
import { useFocusEffect } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";

import { routineRepository } from "../data/routineRepository";
import { validateStep, createStep, CATEGORIES, TIMES } from "../domain/routine";
import { WEEKDAYS_SHORT } from "../domain/dates";
import OptionPicker from "../components/OptionPicker";
import RoutineCard from "../components/RoutineCard";
import BloomButton from "../components/BloomButton";
import EmptyState from "../components/EmptyState";
import { COLORS } from "../constants/theme";

const DAY_NUMBERS = [0, 1, 2, 3, 4, 5, 6];

const EMPTY_FORM = {
  name: "",
  category: "Skincare",
  timeOfDay: "Morning",
  weekday: null,
};

export default function ManageRoutine() {
  const db = useSQLiteContext();

  const [steps, setSteps] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [selectedId, setSelectedId] = useState(null); // null = adding, number = editing

  // Change one field of the form object
  function updateField(field, value) {
    setForm((previous) => ({ ...previous, [field]: value }));
  }

  // READ: load the steps for the list under the form
  const loadSteps = useCallback(async () => {
    try {
      setSteps(await routineRepository.getAll(db));
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Could not load your routine.");
    }
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      loadSteps();
    }, [loadSteps])
  );

  function clearForm() {
    setForm(EMPTY_FORM);
    setSelectedId(null);
  }

  // CREATE or UPDATE depending on selectedId
  async function saveStep() {
    // The rules live in the domain layer
    const errorMessage = validateStep(form);
    if (errorMessage) {
      Alert.alert("Invalid input", errorMessage);
      return;
    }

    try {
      const step = createStep(form);

      if (selectedId === null) {
        await routineRepository.add(db, step);
        Alert.alert("Added", `"${step.name}" was added to your routine.`);
      } else {
        await routineRepository.update(db, selectedId, step);
        Alert.alert("Updated", `"${step.name}" was updated.`);
      }

      clearForm();
      await loadSteps();
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Could not save the step.");
    }
  }

  // Fill the form with the step the user wants to edit
  function editStep(step) {
    setSelectedId(step.id);
    setForm({
      name: step.name,
      category: step.category,
      timeOfDay: step.time_of_day,
      weekday: step.weekday,
    });
  }

  // DELETE (also removes the step's history)
  async function deleteStep(id) {
    try {
      await routineRepository.remove(db, id);
      if (selectedId === id) clearForm();
      await loadSteps();
      Alert.alert("Deleted", "The step was removed.");
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Could not delete the step.");
    }
  }

  function confirmDelete(step) {
    Alert.alert("Delete step", `Delete "${step.name}" and its history?`, [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => deleteStep(step.id) },
    ]);
  }

  return (
    <FlatList
      style={styles.container}
      keyboardShouldPersistTaps="handled"
      data={steps}
      keyExtractor={(item) => item.id.toString()}
      contentContainerStyle={{ paddingBottom: 30 }}

      ListHeaderComponent={
        <View>
          <View style={styles.form}>
            <Text style={styles.formTitle}>
              {selectedId === null ? "Add a routine step" : "Edit this step"}
            </Text>

            <Text style={styles.label}>Step name</Text>
            <TextInput
              style={styles.input}
              placeholder="Example: Vitamin C serum"
              placeholderTextColor={COLORS.muted}
              value={form.name}
              onChangeText={(value) => updateField("name", value)}
              maxLength={40}
            />

            <Text style={styles.label}>Category</Text>
            <OptionPicker
              options={CATEGORIES}
              value={form.category}
              onChange={(value) => updateField("category", value)}
            />

            <Text style={styles.label}>When</Text>
            <OptionPicker
              options={TIMES}
              value={form.timeOfDay}
              onChange={(value) => updateField("timeOfDay", value)}
            />

            {/* The day picker appears only for weekly steps */}
            {form.timeOfDay === "Weekly" && (
              <>
                <Text style={styles.label}>Which day?</Text>
                <OptionPicker
                  options={DAY_NUMBERS}
                  labels={WEEKDAYS_SHORT}
                  value={form.weekday}
                  onChange={(value) => updateField("weekday", value)}
                />
              </>
            )}

            <BloomButton
              title={selectedId === null ? "Add Step" : "Save Changes"}
              icon={selectedId === null ? "add" : "checkmark"}
              onPress={saveStep}
            />

            {selectedId !== null && (
              <BloomButton title="Cancel" variant="light" onPress={clearForm} />
            )}
          </View>

          <Text style={styles.title}>My routine ({steps.length} steps)</Text>
        </View>
      }

      renderItem={({ item }) => (
        <RoutineCard step={item} selected={selectedId === item.id}>
          <View style={styles.buttons}>
            <BloomButton small title="Edit" icon="create-outline" variant="light" onPress={() => editStep(item)} />
            <BloomButton small title="Delete" icon="trash-outline" variant="danger" onPress={() => confirmDelete(item)} />
          </View>
        </RoutineCard>
      )}

      ListEmptyComponent={
        <EmptyState
          icon="create-outline"
          title="Nothing to manage yet"
          message="Use the form above to add your first step."
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.cream,
    paddingHorizontal: 16,
  },
  form: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 18,
    marginTop: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: COLORS.text,
  },
  label: {
    marginTop: 14,
    marginBottom: 6,
    fontWeight: "600",
    color: COLORS.text,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    padding: 13,
    backgroundColor: COLORS.cream,
    color: COLORS.text,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: COLORS.text,
    marginVertical: 14,
  },
  buttons: {
    flexDirection: "row",
    gap: 10,
  },
});
