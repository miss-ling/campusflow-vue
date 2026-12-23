<script setup>
import { computed, onMounted, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import AppIcon from "../components/AppIcon.vue";
import FilterBar from "../components/FilterBar.vue";
import TaskCard from "../components/TaskCard.vue";
import { useTaskStore } from "../stores/tasks";
import { useUiStore } from "../stores/ui";

const tasks = useTaskStore();
const ui = useUiStore();
const route = useRoute();
const router = useRouter();

function applyRouteQuery(query) {
  tasks.filters.keyword = typeof query.q === "string" ? query.q : "";
  tasks.filters.status = ["todo", "doing", "done"].includes(query.status) ? query.status : "all";
  tasks.filters.projectId = typeof query.project === "string" ? query.project : "all";
}

onMounted(() => applyRouteQuery(route.query));
watch(() => route.query, applyRouteQuery);

const resultLabel = computed(() => `${tasks.filteredTasks.length} / ${tasks.stats.total} 项任务`);

function toggle(id) {
  tasks.toggleTask(id);
  ui.notify("任务状态已更新并保存。");
}

function edit(id) {
  router.push({ name: "task-edit", params: { id } });
}

function remove(task) {
  if (!window.confirm(`确定删除“${task.title}”吗？此操作无法撤销。`)) return;
  tasks.removeTask(task.id);
  ui.notify("任务已删除，本地数据已同步。", "danger");
}
</script>

<template>
  <div class="page task-list-page">
    <section class="page-intro">
      <div>
        <p class="eyebrow"><span></span> 任务中心</p>
        <h2>把复杂的事情，拆成下一步</h2>
        <p>组合关键词、状态、项目与优先级，快速找到现在最需要处理的任务。</p>
      </div>
      <RouterLink class="button button-primary" :to="{ name: 'task-create' }"><AppIcon name="plus" :size="18" />新建任务</RouterLink>
    </section>

    <FilterBar />

    <div class="result-bar">
      <p><strong>{{ tasks.filteredTasks.length }}</strong> 条结果</p>
      <span>{{ resultLabel }}</span>
    </div>

    <TransitionGroup v-if="tasks.filteredTasks.length" name="list" tag="div" class="full-task-list">
      <TaskCard v-for="task in tasks.filteredTasks" :key="task.id" :task="task" @toggle="toggle" @edit="edit" @remove="remove" />
    </TransitionGroup>

    <section v-else class="empty-state">
      <div class="empty-illustration"><AppIcon name="search" :size="34" /></div>
      <h3>没有找到符合条件的任务</h3>
      <p>尝试更换关键词或清空筛选条件，也可以直接创建一项新任务。</p>
      <button class="button button-secondary" @click="tasks.resetFilters"><AppIcon name="refresh" :size="17" />清空筛选</button>
    </section>
  </div>
</template>
