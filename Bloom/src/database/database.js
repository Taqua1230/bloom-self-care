// SQLite setup (same method as Lesson 12).
// SQLiteProvider runs this once when the app opens.
// "CREATE TABLE IF NOT EXISTS" creates each table only the first time,
// so saved data stays on the phone after the app restarts.
//
// routine_steps: the user's routine (what to do).
// completions:   which step was done on which day (the history).
//                UNIQUE(step_id, date) means a step can be ticked only once per day.

export async function createDatabase(db) {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS routine_steps (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      time_of_day TEXT NOT NULL,
      weekday INTEGER
    );

    CREATE TABLE IF NOT EXISTS completions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      step_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      UNIQUE(step_id, date)
    );
  `);
}
