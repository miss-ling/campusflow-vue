<script setup>
import { computed, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { formatLongDate } from "../utils/date";
import { useTaskStore } from "../stores/tasks";
import { useUiStore } from "../stores/ui";
import AppIcon from "./AppIcon.vue";

const route = useRoute();
const router = useRouter();
const tasks = useTaskStore();
const ui = useUiStore();
const query = ref("");

const pageTitle = computed(() => route.meta.title || "工作台");

watch(
  () => route.query.q,
  (value) => {
    query.value = typeof value === "string" ? value : "";
  },
  { immediate: true },
);

function submitSearch() {
  const keyword = query.value.trim();
  router.push({ name: "tasks", query: keyword ? { q: keyword } : {} });
}
</script>

<template>
  <header class="topbar">
    <div class="topbar-left">
      <button class="icon-button mobile-menu" aria-label="打开导航" @click="ui.setSidebar(true)">
        <AppIcon name="menu" />
      </button>
      <div>
        <p class="eyebrow">{{ formatLongDate() }}</p>
        <h1>{{ pageTitle }}</h1>
      </div>
    </div>

    <div class="topbar-actions">
      <form class="global-search" role="search" @submit.prevent="submitSearch">
        <AppIcon name="search" :size="18" />
        <input v-model="query" type="search" placeholder="搜索任务、标签…" aria-label="搜索任务" />
        <kbd>Enter</kbd>
      </form>
      <RouterLink class="button button-primary topbar-create" :to="{ name: 'task-create' }">
        <AppIcon name="plus" :size="18" />
        <span>新建任务</span>
      </RouterLink>
      <button class="icon-button notification-button" aria-label="查看到期提醒" @click="router.push({ name: 'tasks', query: { status: 'todo' } })">
        <AppIcon name="inbox" />
        <span v-if="tasks.stats.dueToday" class="notification-dot">{{ tasks.stats.dueToday }}</span>
      </button>
    </div>
  </header>
</template>
