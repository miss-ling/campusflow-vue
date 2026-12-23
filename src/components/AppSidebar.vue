<script setup>
import { useRoute } from "vue-router";
import { useTaskStore } from "../stores/tasks";
import { useUiStore } from "../stores/ui";
import AppIcon from "./AppIcon.vue";

const route = useRoute();
const tasks = useTaskStore();
const ui = useUiStore();

const navigation = [
  { name: "dashboard", label: "工作台", icon: "dashboard", to: "/" },
  { name: "tasks", label: "全部任务", icon: "tasks", to: "/tasks", count: () => tasks.stats.total },
  { name: "projects", label: "项目空间", icon: "projects", to: "/projects", count: () => tasks.projects.length },
];

function isActive(name) {
  if (name === "tasks") return ["tasks", "task-create", "task-edit"].includes(route.name);
  return route.name === name;
}
</script>

<template>
  <aside class="sidebar" :class="{ 'is-open': ui.sidebarOpen }" aria-label="主导航">
    <div class="brand">
      <div class="brand-mark" aria-hidden="true"><span></span><span></span><span></span></div>
      <div>
        <strong>CampusFlow</strong>
        <small>校园任务协作</small>
      </div>
      <button class="icon-button sidebar-close" aria-label="关闭导航" @click="ui.setSidebar(false)">
        <AppIcon name="close" />
      </button>
    </div>

    <RouterLink class="sidebar-create" :to="{ name: 'task-create' }">
      <AppIcon name="plus" :size="18" />
      新建任务
      <kbd>N</kbd>
    </RouterLink>

    <p class="nav-caption">工作区</p>
    <nav class="nav-list">
      <RouterLink
        v-for="item in navigation"
        :key="item.name"
        class="nav-item"
        :class="{ active: isActive(item.name) }"
        :to="item.to"
      >
        <AppIcon :name="item.icon" />
        <span>{{ item.label }}</span>
        <em v-if="item.count">{{ item.count() }}</em>
      </RouterLink>
    </nav>

    <div class="sidebar-spacer"></div>
    <div class="sidebar-note">
      <div class="note-icon"><AppIcon name="spark" :size="17" /></div>
      <p>今天有 <strong>{{ tasks.stats.dueToday }}</strong> 项任务到期</p>
      <span>先完成最重要的一件事。</span>
    </div>
    <div class="profile-chip">
      <div class="avatar">{{ tasks.profile.name?.slice(0, 1) || "同" }}</div>
      <div>
        <strong>{{ tasks.profile.name || "同学" }}</strong>
        <small>{{ tasks.profile.role || "项目成员" }}</small>
      </div>
      <RouterLink :to="{ name: 'tasks', query: { focus: 'overdue' } }" class="profile-link" aria-label="查看待处理任务">
        <AppIcon name="chevron" :size="17" />
      </RouterLink>
    </div>
  </aside>
</template>
