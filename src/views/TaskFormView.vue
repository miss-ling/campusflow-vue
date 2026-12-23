<script setup>
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import AppIcon from "../components/AppIcon.vue";
import TaskForm from "../components/TaskForm.vue";
import { useTaskStore } from "../stores/tasks";
import { useUiStore } from "../stores/ui";

const route = useRoute();
const router = useRouter();
const tasks = useTaskStore();
const ui = useUiStore();
const saving = ref(false);
const editing = computed(() => route.name === "task-edit");
const current = computed(() => (editing.value ? tasks.taskById(route.params.id) : null));

function dirty(value) {
  ui.setFormDirty(value);
}

async function submit(payload) {
  saving.value = true;
  try {
    if (editing.value) {
      tasks.updateTask(route.params.id, payload);
      ui.notify("任务修改已保存。");
    } else {
      tasks.createTask(payload);
      ui.notify("新任务已创建并写入本地存储。");
    }
    ui.setFormDirty(false);
    await router.push({ name: "tasks" });
  } finally {
    saving.value = false;
  }
}

function cancel() {
  ui.setFormDirty(false);
  router.back();
}
</script>

<template>
  <div class="page task-form-page">
    <button class="back-link" @click="cancel"><AppIcon name="arrow" :size="17" />返回</button>
    <section class="form-header">
      <p class="eyebrow"><span></span> {{ editing ? "编辑任务" : "新建任务" }}</p>
      <h2>{{ editing ? "调整计划，让任务重新清晰" : "记录下一步，让计划开始运转" }}</h2>
      <p>{{ editing ? "修改后会立即更新 Pinia 状态与 localStorage 中的任务集合。" : "填写必要信息即可创建；创建后可随时在任务列表中筛选和编辑。" }}</p>
    </section>
    <TaskForm :initial="current" :projects="tasks.projects" :saving="saving" @submit="submit" @cancel="cancel" @dirty="dirty" />
  </div>
</template>
