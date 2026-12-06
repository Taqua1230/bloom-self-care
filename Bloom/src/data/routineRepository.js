// DATA LAYER – repository for routine steps and their completions in SQLite
// (Lessons 12 and 14). Screens call these operations and never write SQL themselves.
// The database object "db" is passed in as a parameter (dependency injection).

export const routineRepository = {
  // ---------- routine_steps ----------

  // READ: all steps, newest first
  async getAll(db) {
    return await db.getAllAsync("SELECT * FROM routine_steps ORDER BY id DESC");
  },

  // CREATE: insert one step. The "?" placeholders keep the values safe.
  async add(db, step) {
    await db.runAsync(
      "INSERT INTO routine_steps (name, category, time_of_day, weekday) VALUES (?, ?, ?, ?)",
      step.name,
      step.category,
      step.timeOfDay,
      step.weekday
    );
  },

  // UPDATE: change one step using its id
  async update(db, id, step) {
    await db.runAsync(
      `UPDATE routine_steps
       SET name = ?, category = ?, time_of_day = ?, weekday = ?
       WHERE id = ?`,
      step.name,
      step.category,
      step.timeOfDay,
      step.weekday,
      id
    );
  },

  // DELETE: remove the step and its history, so no "orphan" completions stay behind
  async remove(db, id) {
    await db.runAsync("DELETE FROM completions WHERE step_id = ?", id);
    await db.runAsync("DELETE FROM routine_steps WHERE id = ?", id);
  },

  // ---------- completions ----------

  // READ: ids of the steps completed on a date
  async getDoneStepIds(db, date) {
    const rows = await db.getAllAsync("SELECT step_id FROM completions WHERE date = ?", date);
    return rows.map((row) => row.step_id);
  },

  // CREATE: tick a step for a date ("OR IGNORE" = do nothing if it is already ticked)
  async markDone(db, stepId, date) {
    await db.runAsync(
      "INSERT OR IGNORE INTO completions (step_id, date) VALUES (?, ?)",
      stepId,
      date
    );
  },

  // DELETE: untick a step for a date
  async unmarkDone(db, stepId, date) {
    await db.runAsync("DELETE FROM completions WHERE step_id = ? AND date = ?", stepId, date);
  },

  // STATISTICS: every day that has at least one completion (for the streak)
  async getCompletionDates(db) {
    const rows = await db.getAllAsync("SELECT DISTINCT date FROM completions ORDER BY date DESC");
    return rows.map((row) => row.date);
  },

  // STATISTICS: number of completions from a date until today
  async countCompletionsSince(db, fromDate) {
    const rows = await db.getAllAsync(
      "SELECT COUNT(*) AS total FROM completions WHERE date >= ?",
      fromDate
    );
    return rows[0].total;
  },
};
