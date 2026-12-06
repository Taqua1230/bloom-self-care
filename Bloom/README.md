# Bloom – Your Self-Care Companion

**Student name:** Taqua Mohsen
**Student ID:** 22411235
**Course:** Mobile Computing – Lab 9 Final Project

Bloom helps young women keep a daily self-care routine. You create your routine once (morning, evening and weekly steps). Every day, Bloom shows only the steps due **today**, and you tick them with one tap. Ticks reset automatically each new day, and Bloom keeps the history to show your progress, your **streak** and your week. Bloom also keeps a cloud shelf of your beauty products and warns you when an opened product should be used up.

**Permission-based feature, Mirror Check:** on the Dashboard, the user can open the camera and use it as a mirror to check her skin or hair. The camera permission is requested only when she taps the button. If she denies it, the app explains why, keeps working, and shows an **Open Settings** button when the permission was blocked. The photo is shown on screen only and is never saved to SQLite or Firestore.

---

## How to run

1. `npm install`
2. Paste **your own** Firebase web config into `src/firebaseConfig.js`.
3. In the Firebase console:
   - **Authentication > Sign-in method:** enable **Anonymous**.
   - **Firestore Database:** create the database.
4. `npx expo start`, then open the app in Expo Go.

---

## The 4 tabs (Lab 9)

| Tab | Lab 9 requirement | What it does |
|---|---|---|
| 1. Today | Read SQLite records | Today's steps grouped into Morning / Evening / Today's weekly care (tap to tick), plus "Rest of my routine" with the steps not due today, so every record is always shown |
| 2. Manage | Insert / update / delete SQLite records | Create, edit and delete routine steps. Weekly steps get a day of the week |
| 3. Shelf | Insert / update / delete Firestore documents | Beauty products with price, opened date and "use within" months → expiry warning |
| 4. Dashboard | Statistics + permission tool | Today %, day streak, steps this week, and Mirror Check (camera) |

---

## Project structure: Clean Architecture (Lesson 14)

```
src/
  app/                       PRESENTATION – screens
    _layout.jsx                SQLiteProvider + 4 bottom tabs
    index.jsx                  Tab 1 – Today
    manage.jsx                 Tab 2 – Manage
    shelf.jsx                  Tab 3 – Shelf
    dashboard.jsx              Tab 4 – Dashboard
  components/                Reusable UI: BloomButton, OptionPicker, RoutineCard, EmptyState
  domain/                    DOMAIN – business rules (no React / SQLite / Firebase imports)
    dates.js                   todayString, parseDate, addDays, addMonths, daysBetween
    routine.js                 validateStep, createStep, groupStepsForToday, calculateStreak
    product.js                 validateProduct, createProduct, getExpiryInfo
  data/                      DATA – repositories (the only files that talk to the databases)
    routineRepository.js       SQLite: steps + completions
    productRepository.js       Firestore: products
  services/authService.js    Anonymous sign-in to Firebase
  database/database.js       Creates the SQLite tables
  constants/theme.js         Colors and icons
  firebaseConfig.js          Firebase connection
```

**Which file changes when requirements change?**

| New requirement | File to modify |
|---|---|
| Steps can be done twice a week | `domain/routine.js` (`isDueOn`) |
| Warn 60 days before expiry instead of 30 | `domain/product.js` (`SOON_DAYS`) |
| Streak should need *all* steps done | `domain/routine.js` (`calculateStreak`) |
| Replace SQLite with another storage | `data/routineRepository.js` |
| Change the button design | `components/BloomButton.jsx` |

---

## Database structure

**SQLite table `routine_steps`** (what my routine is)

| Column | Type | Meaning |
|---|---|---|
| id | INTEGER PRIMARY KEY AUTOINCREMENT | unique number |
| name | TEXT | e.g. "Vitamin C serum" |
| category | TEXT | Skincare / Haircare / Wellness |
| time_of_day | TEXT | Morning / Evening / Weekly |
| weekday | INTEGER | 0 = Sunday … 6 = Saturday (only for Weekly steps, otherwise NULL) |

**SQLite table `completions`** (history: what I did and when)

| Column | Type | Meaning |
|---|---|---|
| id | INTEGER PRIMARY KEY AUTOINCREMENT | unique number |
| step_id | INTEGER | which step was done |
| date | TEXT | the day, as YYYY-MM-DD |

`UNIQUE(step_id, date)` makes sure a step can be ticked only **once per day**.

**Why two tables?** In the first version, "completed" was a switch that stayed on forever. Now a tick is a row for *one specific day*. A new day has no rows yet, so the routine **resets automatically**, and the old rows are the history used for the statistics.

**Firestore collection `products`** (cloud, a different entity)

| Field | Type | Meaning |
|---|---|---|
| (document ID) | auto | created by Firestore |
| name, brand | string | e.g. "Hydrating cleanser", "CeraVe" |
| type | string | Skincare / Haircare / Body |
| price | number | price in NIS |
| opened | boolean | opened or sealed |
| openedDate | string | YYYY-MM-DD (empty when sealed) |
| monthsAfterOpening | number | the "12M" open-jar symbol on the package (0 when sealed) |

The expiry date is **calculated, not stored**: `openedDate + monthsAfterOpening`.

---

## Code explanation (what each method does and why I used it)

### Domain layer (business rules)
- **`groupStepsForToday(steps, weekday)`:** Morning and Evening steps are due every day. A Weekly step is due only when its `weekday` equals today's `new Date().getDay()`. The function returns the due steps, split into the three sections.
- **`validateStep`:** the name must be 2–40 characters, and a Weekly step needs a day.
- **`createStep`:** only Weekly steps keep a weekday. The others get `null`.
- **`calculateStreak(dates, today)`:** counts back day by day while the day has at least one completion. If nothing is ticked yet today, it starts from yesterday, so the streak doesn't "break" in the morning.
- **`validateProduct`:** name, brand, price 0–5000 and, for opened products:
  - The date must be a real `YYYY-MM-DD` date. `parseDate` rebuilds the date, so `2026-02-31` is rejected.
  - The date can't be in the future.
  - "Use within" must be 1–36 whole months.
- **`getExpiryInfo(product, today)`:** calculates the expiry with `addMonths` and the days left with `daysBetween` (using `Date.UTC`, so daylight-saving time can't break it). It returns a level that sets the badge color:
  - **Sealed** (lavender)
  - **Good until …** (green)
  - **Use soon: X days left** (yellow, 30 days or less)
  - **Expired X days ago** (red)
- These files import nothing from React Native, SQLite or Firebase, so they can be tested alone. For example, `addDays("2026-12-31", 1)` gives `"2027-01-01"`.

### Data layer (repositories)
- **`routineRepository`:**
  - Every SQLite call goes through here (`getAllAsync`, `runAsync` with `?` placeholders against SQL injection), and the `db` object is passed in as a parameter (**dependency injection**).
  - `markDone`: `INSERT OR IGNORE INTO completions ...` (ticking twice does nothing).
  - `unmarkDone`: `DELETE ... WHERE step_id = ? AND date = ?`.
  - `remove`: deletes the step's completions first, then the step, so no history is left without its step.
  - `getCompletionDates`: `SELECT DISTINCT date` (for the streak).
  - `countCompletionsSince`: `COUNT(*) ... WHERE date >= ?` (for "this week"). Text dates `YYYY-MM-DD` compare correctly.
- **`productRepository`:**
  - `onSnapshot` gives real-time reading and returns `unsubscribe`.
  - `addDoc` inserts with an automatic ID.
  - `updateDoc(doc(db, "products", id))` and `deleteDoc(...)` work **by ID**.

### Screens
- **Today:**
  - `useFocusEffect` reloads the data each time the tab opens.
  - `toggleStep()` calls `markDone` or `unmarkDone` for today's date.
  - The progress bar and the "All done for today" message are **calculated** from the data, not stored in state (Lesson 14).
- **Manage:**
  - One `form` state object, changed with `setForm(previous => ({ ...previous, [field]: value }))`.
  - The day picker appears only when "Weekly" is selected.
  - `OptionPicker` with `labels` shows "Fri" but saves the number 5.
- **Shelf:**
  - Turning on "Already opened" fills today's date automatically.
  - An alert box counts the products that are expired or expiring soon.
- **Dashboard:**
  - **Today %** = done today ÷ due today × 100 (0% if nothing is due, to avoid dividing by zero).
  - **Day streak** = `calculateStreak()`.
  - **This week** = completions since 6 days ago.
- **Mirror Check:**
  - `useCameraPermissions()` and `requestPermission()` handle the permission, with a `canAskAgain` check.
  - `Linking.openSettings()` opens Settings when the permission was blocked.
  - `CameraView` with `facing` shows the camera (front works as a mirror), and `takePictureAsync()` takes the photo.
  - The camera turns off when you leave the tab (Lesson 15).

---

## Demo checklist

- [ ] Manage: add morning and evening steps, plus a **Weekly** step on **today's** day and one on another day
- [ ] Today: today's steps appear in their sections; the other weekly step appears under "Rest of my routine"; tap to tick → progress bar moves
- [ ] Tick everything → "All done for today" message
- [ ] Manage: edit a step, delete a step (with confirmation); try a 1-letter name or Weekly without a day → validation
- [ ] Close the app fully and reopen → steps and today's ticks are still there
- [ ] Dashboard: Today %, streak and "this week" match what you ticked
- [ ] Shelf: add a sealed product, an opened product (12 months) and one opened over a year ago → green / red badges, and the attention box appears
- [ ] Shelf: try a future opening date or "2026-02-31" → validation; edit and delete a product; check the `products` collection in Firebase
- [ ] Mirror Check: allow → take a photo; deny → message, no crash
