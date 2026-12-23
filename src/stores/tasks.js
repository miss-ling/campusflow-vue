import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { fetchSeedData } from "../api/tasks";
import {
  clearStoredTasks,
  loadTasks,
  saveTasks,
} from "../services/storage";
import { daysFromToday, toISODate } from "../utils/date";

const STATUS_ORDER = { todo: 0, doing: 1, done: 2 };
const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function normalizeTask(input, existing = {}) {
  const now = new Date().toISOString();
  return {
    id: input.id || existing.id || `t-${Date.now()}`,
    title: input.title.trim(),
    description: (input.description || "").trim(),
    projectId: input.projectId,
    status: input.status || "todo",
    priority: input.priority || "medium",
    dueDate: input.dueDate,
    estimate: Number(input.estimate || 1),
    tags: Array.isArray(input.tags)
      ? input.tags.map((tag) => tag.trim()).filter(Boolean).slice(0, 5)
      : [],
    subtasks: Array.isArray(input.subtasks) ? input.subtasks : existing.subtasks || [],
    createdAt: existing.createdAt || input.createdAt || now,
    updatedAt: now,
  };
}

export const useTaskStore = defineStore("tasks", () => {
  const tasks = ref([]);
  const projects = ref([]);
  const profile = ref({ name: "", role: "", className: "" });
  const meta = ref({});
  const ready = ref(false);
  const loading = ref(false);
  const error = ref("");
  const source = ref("idle");
  const filters = ref({
    keyword: "",
    status: "all",
    priority: "all",
    projectId: "all",
    sort: "dueAsc",
  });

  const projectMap = computed(() =>
    Object.fromEntries(projects.value.map((project) => [project.id, project])),
  );

  const filteredTasks = computed(() => {
    const query = filters.value.keyword.trim().toLowerCase();
    const list = tasks.value.filter((task) => {
      const project = projectMap.value[task.projectId];
      const text = [task.title, task.description, ...task.tags, project?.name || ""]
        .join(" ")
        .toLowerCase();
      return (
        (!query || text.includes(query)) &&
        (filters.value.status === "all" || task.status === filters.value.status) &&
        (filters.value.priority === "all" || task.priority === filters.value.priority) &&
        (filters.value.projectId === "all" || task.projectId === filters.value.projectId)
      );
    });

    return [...list].sort((a, b) => {
      if (filters.value.sort === "priority") {
        return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
      }
      if (filters.value.sort === "status") {
        return STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
      }
      if (filters.value.sort === "createdDesc") {
        return new Date(b.createdAt) - new Date(a.createdAt);
      }
      return a.dueDate.localeCompare(b.dueDate);
    });
  });

  const stats = computed(() => {
    const total = tasks.value.length;
    const done = tasks.value.filter((task) => task.status === "done").length;
    const doing = tasks.value.filter((task) => task.status === "doing").length;
    const todo = tasks.value.filter((task) => task.status === "todo").length;
    const overdue = tasks.value.filter(
      (task) => task.status !== "done" && daysFromToday(task.dueDate) < 0,
    ).length;
    const dueToday = tasks.value.filter(
      (task) => task.status !== "done" && daysFromToday(task.dueDate) === 0,
    ).length;
    return {
      total,
      done,
      doing,
      todo,
      overdue,
      dueToday,
      rate: total ? Math.round((done / total) * 100) : 0,
    };
  });

  const upcomingTasks = computed(() =>
    tasks.value
      .filter((task) => task.status !== "done")
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
      .slice(0, 4),
  );

  const projectSummaries = computed(() =>
    projects.value.map((project) => {
      const items = tasks.value.filter((task) => task.projectId === project.id);
      const done = items.filter((task) => task.status === "done").length;
      return {
        ...project,
        count: items.length,
        done,
        active: items.filter((task) => task.status === "doing").length,
        progress: items.length ? Math.round((done / items.length) * 100) : 0,
      };
    }),
  );

  function taskById(id) {
    return tasks.value.find((task) => task.id === id) || null;
  }

  function persist() {
    return saveTasks(tasks.value);
  }

  async function bootstrap() {
    if (ready.value || loading.value) return;
    loading.value = true;
    error.value = "";
    try {
      const stored = loadTasks();
      if (stored) {
        tasks.value = stored;
        source.value = "localStorage";
      } else {
        tasks.value = [];
      }

      const seed = await fetchSeedData();
      profile.value = seed.profile;
      projects.value = seed.projects;
      meta.value = seed.meta;
      if (!stored) {
        tasks.value = clone(seed.tasks);
        source.value = "seed.json";
        persist();
      }
      ready.value = true;
    } catch (requestError) {
      error.value = requestError.userMessage || requestError.message || "初始化失败";
    } finally {
      loading.value = false;
    }
  }

  function createTask(input) {
    const task = normalizeTask(input);
    tasks.value.unshift(task);
    persist();
    return task;
  }

  function updateTask(id, input) {
    const index = tasks.value.findIndex((task) => task.id === id);
    if (index < 0) return null;
    const task = normalizeTask(input, tasks.value[index]);
    tasks.value.splice(index, 1, task);
    persist();
    return task;
  }

  function toggleTask(id) {
    const task = taskById(id);
    if (!task) return;
    task.status = task.status === "done" ? "doing" : "done";
    task.updatedAt = new Date().toISOString();
    persist();
  }

  function setStatus(id, status) {
    const task = taskById(id);
    if (!task || !["todo", "doing", "done"].includes(status)) return;
    task.status = status;
    task.updatedAt = new Date().toISOString();
    persist();
  }

  function removeTask(id) {
    tasks.value = tasks.value.filter((task) => task.id !== id);
    persist();
  }

  function resetFilters() {
    filters.value = {
      keyword: "",
      status: "all",
      priority: "all",
      projectId: "all",
      sort: "dueAsc",
    };
  }

  async function restoreDemo() {
    loading.value = true;
    error.value = "";
    try {
      const seed = await fetchSeedData();
      tasks.value = clone(seed.tasks);
      projects.value = seed.projects;
      profile.value = seed.profile;
      meta.value = seed.meta;
      clearStoredTasks();
      persist();
      source.value = "seed.json";
      resetFilters();
    } catch (requestError) {
      error.value = requestError.userMessage || requestError.message || "重置失败";
      throw requestError;
    } finally {
      loading.value = false;
    }
  }

  return {
    tasks,
    projects,
    profile,
    meta,
    ready,
    loading,
    error,
    source,
    filters,
    projectMap,
    filteredTasks,
    stats,
    upcomingTasks,
    projectSummaries,
    taskById,
    bootstrap,
    createTask,
    updateTask,
    toggleTask,
    setStatus,
    removeTask,
    resetFilters,
    restoreDemo,
  };
});
