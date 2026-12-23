<script setup>
import { useTaskStore } from "./stores/tasks";
import { useUiStore } from "./stores/ui";
import AppHeader from "./components/AppHeader.vue";
import AppIcon from "./components/AppIcon.vue";
import AppSidebar from "./components/AppSidebar.vue";
import ToastStack from "./components/ToastStack.vue";

const tasks = useTaskStore();
const ui = useUiStore();
</script>

<template>
  <div v-if="!tasks.ready && !tasks.error" class="app-loading">
    <div class="loading-mark"><span></span><span></span><span></span></div>
    <strong>CampusFlow</strong>
    <p>正在读取演示数据与本地任务…</p>
  </div>

  <div v-else-if="tasks.error" class="fatal-state">
    <div class="empty-illustration"><AppIcon name="alert" :size="34" /></div>
    <h1>暂时无法载入系统</h1>
    <p>{{ tasks.error }}</p>
    <button class="button button-primary" @click="tasks.bootstrap"><AppIcon name="refresh" :size="18" />重新读取</button>
  </div>

  <div v-else class="app-shell" :class="{ 'sidebar-visible': ui.sidebarOpen }">
    <AppSidebar />
    <button v-if="ui.sidebarOpen" class="sidebar-backdrop" aria-label="关闭导航遮罩" @click="ui.setSidebar(false)"></button>
    <div class="app-main">
      <AppHeader />
      <main class="content">
        <RouterView v-slot="{ Component }">
          <Transition name="page" mode="out-in">
            <component :is="Component" :key="$route.fullPath" />
          </Transition>
        </RouterView>
      </main>
      <footer class="app-footer">
        <span>CampusFlow · Vue 3 课程设计</span>
        <span>数据来源：{{ tasks.source === "localStorage" ? "localStorage 本地任务" : "Axios 静态 JSON" }}</span>
      </footer>
    </div>
    <ToastStack />
  </div>
</template>
