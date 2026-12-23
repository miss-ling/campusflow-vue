<script setup>
import { computed } from "vue";
import { useTaskStore } from "../stores/tasks";
import AppIcon from "./AppIcon.vue";

const tasks = useTaskStore();
const hasFilter = computed(() => {
  const f = tasks.filters;
  return f.keyword || f.status !== "all" || f.priority !== "all" || f.projectId !== "all";
});

const statuses = [
  { value: "all", label: "全部" },
  { value: "todo", label: "待开始" },
  { value: "doing", label: "进行中" },
  { value: "done", label: "已完成" },
];
</script>

<template>
  <section class="filter-panel" aria-label="任务筛选">
    <div class="filter-search">
      <AppIcon name="search" :size="18" />
      <input v-model="tasks.filters.keyword" type="search" placeholder="搜索标题、描述、标签或项目" />
    </div>
    <div class="status-tabs" role="tablist" aria-label="状态筛选">
      <button
        v-for="item in statuses"
        :key="item.value"
        :class="{ active: tasks.filters.status === item.value }"
        role="tab"
        @click="tasks.filters.status = item.value"
      >
        {{ item.label }}
      </button>
    </div>
    <div class="filter-selects">
      <label>
        <span>项目</span>
        <select v-model="tasks.filters.projectId">
          <option value="all">全部项目</option>
          <option v-for="project in tasks.projects" :key="project.id" :value="project.id">{{ project.name }}</option>
        </select>
      </label>
      <label>
        <span>优先级</span>
        <select v-model="tasks.filters.priority">
          <option value="all">全部优先级</option>
          <option value="high">高优先级</option>
          <option value="medium">中优先级</option>
          <option value="low">低优先级</option>
        </select>
      </label>
      <label>
        <span>排序</span>
        <select v-model="tasks.filters.sort">
          <option value="dueAsc">截止日期最近</option>
          <option value="priority">优先级最高</option>
          <option value="status">按状态分组</option>
          <option value="createdDesc">最近创建</option>
        </select>
      </label>
      <button v-if="hasFilter" class="button button-ghost reset-button" @click="tasks.resetFilters">
        <AppIcon name="refresh" :size="16" /> 重置
      </button>
    </div>
  </section>
</template>
