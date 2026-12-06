// TAB 4 - Dashboard
// 1) Three statistics calculated from the SQLite routine and its history:
//    today's progress, the day streak, and the steps completed this week.
// 2) "Mirror Check": a standalone camera tool (Lesson 15) to check your skin or hair.
//    It does NOT read or change any database record. The photo stays only on screen.

import { useState, useRef, useCallback } from "react";
import { View, Text, ScrollView, Image, Linking, Alert, StyleSheet } from "react-native";
import { useFocusEffect } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { CameraView, useCameraPermissions } from "expo-camera";
import { Ionicons } from "@expo/vector-icons";

import { routineRepository } from "../data/routineRepository";
import { groupStepsForToday, calculatePercent, calculateStreak } from "../domain/routine";
import { todayString, addDays } from "../domain/dates";
import BloomButton from "../components/BloomButton";
import { COLORS } from "../constants/theme";

export default function Dashboard() {
  const db = useSQLiteContext();

  // ---------- Statistics ----------
  const [dueToday, setDueToday] = useState(0);
  const [doneToday, setDoneToday] = useState(0);
  const [streak, setStreak] = useState(0);
  const [thisWeek, setThisWeek] = useState(0);

  const loadStatistics = useCallback(async () => {
    try {
      const today = todayString();

      // 1. Today: how many of today's due steps are ticked
      const steps = await routineRepository.getAll(db);
      const doneIds = await routineRepository.getDoneStepIds(db, today);
      const due = groupStepsForToday(steps, new Date().getDay()).due;
      setDueToday(due.length);
      setDoneToday(due.filter((step) => doneIds.includes(step.id)).length);

      // 2. Streak: days in a row with at least one completed step
      const dates = await routineRepository.getCompletionDates(db);
      setStreak(calculateStreak(dates, today));

      // 3. This week: completions in the last 7 days (today + 6 days before)
      setThisWeek(await routineRepository.countCompletionsSince(db, addDays(today, -6)));
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Could not calculate statistics.");
    }
  }, [db]);

  const todayPercent = calculatePercent(doneToday, dueToday);

  // ---------- Mirror Check (camera permission) ----------
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef(null);

  const [mirrorOpen, setMirrorOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [facing, setFacing] = useState("front");

  // When the tab is opened: refresh statistics and allow the camera.
  // When the tab is left: turn the camera off (saves battery, frees the camera).
  useFocusEffect(
    useCallback(() => {
      loadStatistics();
      setFocused(true);

      return () => {
        setFocused(false);
        setCameraReady(false);
      };
    }, [loadStatistics])
  );

  // Ask for permission, then open the camera. Denial is handled without crashing.
  async function openMirror() {
    try {
      let result = permission;

      if (!result || !result.granted) {
        if (result && !result.canAskAgain) {
          Alert.alert(
            "Camera blocked",
            "Camera access is turned off. Open Settings to allow it."
          );
          return;
        }
        result = await requestPermission();
      }

      if (!result.granted) {
        Alert.alert(
          "Permission denied",
          "Mirror Check needs the camera. The rest of Bloom still works normally."
        );
        return;
      }

      setPhoto(null);
      setMirrorOpen(true);
    } catch (error) {
      Alert.alert("Camera error", "Could not open the camera.");
    }
  }

  async function takePhoto() {
    if (!cameraRef.current || !cameraReady) return;

    try {
      const picture = await cameraRef.current.takePictureAsync();
      if (picture?.uri) {
        setPhoto(picture.uri);
        setCameraReady(false);
      }
    } catch (error) {
      Alert.alert("Camera error", "Unable to take the photo.");
    }
  }

  function closeMirror() {
    setMirrorOpen(false);
    setPhoto(null);
    setCameraReady(false);
  }

  const blocked = permission && !permission.granted && !permission.canAskAgain;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 30 }}>
      <Text style={styles.title}>Your self-care in numbers</Text>

      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: COLORS.blush }]}>
          <Ionicons name="today-outline" size={24} color={COLORS.text} />
          <Text style={styles.statNumber}>{todayPercent}%</Text>
          <Text style={styles.statLabel}>Today: {doneToday} of {dueToday} done</Text>
        </View>

        <View style={[styles.statCard, { backgroundColor: COLORS.sage }]}>
          <Ionicons name="flame-outline" size={24} color={COLORS.text} />
          <Text style={styles.statNumber}>{streak}</Text>
          <Text style={styles.statLabel}>{streak === 1 ? "Day" : "Days"} in a row</Text>
        </View>
      </View>

      <View style={styles.weekCard}>
        <Ionicons name="calendar-outline" size={26} color={COLORS.rose} />
        <View style={{ flex: 1 }}>
          <Text style={styles.weekLabel}>This week (last 7 days)</Text>
          <Text style={styles.weekValue}>
            {thisWeek} {thisWeek === 1 ? "step" : "steps"} completed
          </Text>
        </View>
      </View>

      {/* ---------- Mirror Check tool ---------- */}
      <View style={styles.toolCard}>
        <View style={styles.toolHeader}>
          <Ionicons name="camera-outline" size={26} color={COLORS.rose} />
          <View style={{ flex: 1 }}>
            <Text style={styles.toolTitle}>Mirror Check</Text>
            <Text style={styles.muted}>
              Use the camera as a mirror to check your skin or hair. Photos are not saved.
            </Text>
          </View>
        </View>

        <Text style={styles.status}>
          Permission: {permission ? permission.status : "checking..."}
        </Text>

        {!mirrorOpen && (
          <>
            <BloomButton title="Open Mirror Check" icon="camera" onPress={openMirror} />

            {blocked && (
              <BloomButton
                title="Open Settings"
                icon="settings-outline"
                variant="light"
                onPress={() => Linking.openSettings()}
              />
            )}
          </>
        )}

        {mirrorOpen && (
          <>
            <View style={styles.cameraBox}>
              {photo ? (
                <Image source={{ uri: photo }} style={styles.camera} />
              ) : (
                focused && (
                  <CameraView
                    ref={cameraRef}
                    style={styles.camera}
                    facing={facing}
                    onCameraReady={() => setCameraReady(true)}
                  />
                )
              )}
            </View>

            {photo ? (
              <BloomButton title="Take Another" icon="refresh" onPress={() => setPhoto(null)} />
            ) : (
              <View style={styles.buttons}>
                <BloomButton
                  small
                  title="Flip"
                  icon="camera-reverse-outline"
                  variant="light"
                  onPress={() => setFacing(facing === "front" ? "back" : "front")}
                />
                <BloomButton
                  small
                  title="Capture"
                  icon="aperture-outline"
                  onPress={takePhoto}
                  disabled={!cameraReady}
                />
              </View>
            )}

            <BloomButton title="Close" variant="light" onPress={closeMirror} />
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.cream,
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: COLORS.text,
    marginVertical: 14,
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,
  },
  weekCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginTop: 12,
    padding: 18,
    borderRadius: 22,
    backgroundColor: COLORS.lavender,
  },
  weekLabel: {
    color: COLORS.muted,
    fontWeight: "600",
  },
  weekValue: {
    marginTop: 2,
    fontSize: 19,
    fontWeight: "bold",
    color: COLORS.text,
  },
  statCard: {
    flex: 1,
    borderRadius: 22,
    padding: 18,
  },
  statNumber: {
    fontSize: 34,
    fontWeight: "bold",
    color: COLORS.text,
    marginTop: 8,
  },
  statLabel: {
    color: COLORS.text,
    marginTop: 2,
  },
  toolCard: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 18,
    marginTop: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  toolHeader: {
    flexDirection: "row",
    gap: 12,
  },
  toolTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: COLORS.text,
  },
  muted: {
    marginTop: 4,
    color: COLORS.muted,
    lineHeight: 20,
  },
  status: {
    marginTop: 14,
    color: COLORS.text,
    fontWeight: "600",
  },
  cameraBox: {
    height: 380,
    marginTop: 14,
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: COLORS.lavender,
  },
  camera: {
    flex: 1,
    width: "100%",
  },
  buttons: {
    flexDirection: "row",
    gap: 10,
  },
});
