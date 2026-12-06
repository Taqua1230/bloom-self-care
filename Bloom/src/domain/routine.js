// DOMAIN LAYER – business rules for routine steps (Lesson 14).
// No React Native, SQLite or Firebase here, so the rules are easy to test.
// Steps read from SQLite use the column names: time_of_day, weekday.

import { WEEKDAYS, addDays } from "./dates";

export const CATEGORIES = ["Skincare", "Haircare", "Wellness"];
export const TIMES = ["Morning", "Evening", "Weekly"];

// Returns an error message, or null when the form is valid
export function validateStep(input) {
  const name = input.name.trim();

  if (name.length < 2 || name.length > 40) {
    return "Step name must be between 2 and 40 characters.";
  }
  if (input.timeOfDay === "Weekly" && (input.weekday === null || input.weekday < 0 || input.weekday > 6)) {
    return "Choose the day of the week for this weekly step.";
  }
  return null;
}

// Clean the form before saving. Only weekly steps keep a weekday.
export function createStep(input) {
  return {
    name: input.name.trim(),
    category: input.category,
    timeOfDay: input.timeOfDay,
    weekday: input.timeOfDay === "Weekly" ? input.weekday : null,
  };
}

// Morning and evening steps are due every day; weekly steps only on their day
export function isDueOn(step, weekday) {
  return step.time_of_day !== "Weekly" || step.weekday === weekday;
}

// Group today's steps for the "Today" screen
export function groupStepsForToday(steps, weekday) {
  const due = steps.filter((step) => isDueOn(step, weekday));

  return {
    due: due,
    // Weekly steps for other days: shown in Tab 1 as "Rest of my routine"
    notToday: steps.filter((step) => !isDueOn(step, weekday)),
    Morning: due.filter((step) => step.time_of_day === "Morning"),
    Evening: due.filter((step) => step.time_of_day === "Evening"),
    Weekly: due.filter((step) => step.time_of_day === "Weekly"),
  };
}

// "Skincare · Weekly · Friday"
export function describeStep(step) {
  const parts = [step.category, step.time_of_day];
  if (step.time_of_day === "Weekly" && step.weekday !== null) {
    parts.push(WEEKDAYS[step.weekday]);
  }
  return parts.join(" · ");
}

// Percentage from 0 to 100 (0 when total is 0, to avoid dividing by zero)
export function calculatePercent(part, total) {
  return total > 0 ? Math.round((part / total) * 100) : 0;
}

// Day streak: how many days in a row (until today) the user completed at least one step.
// If nothing is done yet today, the streak still counts from yesterday,
// so it does not "break" in the morning before the user starts.
export function calculateStreak(completionDates, today) {
  const days = new Set(completionDates);
  let day = days.has(today) ? today : addDays(today, -1);
  let streak = 0;

  while (days.has(day)) {
    streak++;
    day = addDays(day, -1);
  }
  return streak;
}
