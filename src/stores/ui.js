import { defineStore } from "pinia";
import { reactive, ref } from "vue";
import { loadPreferences, savePreferences } from "../services/storage";

export const useUiStore = defineStore("ui", () => {
  const sidebarOpen = ref(false);
  const formDirty = ref(false);
  const toasts = reactive([]);
  const preferences = reactive(loadPreferences());

  function setSidebar(value) {
    sidebarOpen.value = Boolean(value);
  }

  function setFormDirty(value) {
    formDirty.value = Boolean(value);
  }

  function setPreference(key, value) {
    preferences[key] = value;
    savePreferences(preferences);
  }

  function notify(message, tone = "success") {
    const id = `toast-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    toasts.push({ id, message, tone });
    window.setTimeout(() => dismiss(id), 3200);
  }

  function dismiss(id) {
    const index = toasts.findIndex((toast) => toast.id === id);
    if (index >= 0) toasts.splice(index, 1);
  }

  return {
    sidebarOpen,
    formDirty,
    toasts,
    preferences,
    setSidebar,
    setFormDirty,
    setPreference,
    notify,
    dismiss,
  };
});
