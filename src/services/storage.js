const TASKS_KEY = "campusflow.tasks.v1";
const PREFERENCES_KEY = "campusflow.preferences.v1";

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function loadTasks() {
  const value = readJSON(TASKS_KEY, null);
  if (!Array.isArray(value)) return null;
  const valid = value.every(
    (task) =>
      task &&
      typeof task.id === "string" &&
      typeof task.title === "string" &&
      ["todo", "doing", "done"].includes(task.status),
  );
  return valid ? value : null;
}

export function saveTasks(tasks) {
  return writeJSON(TASKS_KEY, tasks);
}

export function clearStoredTasks() {
  try {
    localStorage.removeItem(TASKS_KEY);
  } catch {
    // Storage can be disabled by browser privacy settings.
  }
}

export function loadPreferences() {
  const fallback = { view: "all", showCompleted: true };
  const value = readJSON(PREFERENCES_KEY, fallback);
  return value && typeof value === "object" ? { ...fallback, ...value } : fallback;
}

export function savePreferences(preferences) {
  return writeJSON(PREFERENCES_KEY, preferences);
}
