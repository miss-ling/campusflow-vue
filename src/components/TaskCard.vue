<script setup>
import { computed } from "vue";
import { useTaskStore } from "../stores/tasks";
import { describeDue } from "../utils/date";
import AppIcon from "./AppIcon.vue";

const props = defineProps({
  task: { type: Object, required: true },
  compact: { type: Boolean, default: false },
});

const emit = defineEmits(["toggle", "edit", "remove", "status"]);
const tasks = useTaskStore();
const project = computed(() => tasks.projectMap[props.task.projectId]);
const due = computed(() => describeDue(props.task.dueDate, props.task.status));
const priorityLabel = { high: "高优先级", medium: "中优先级", low: "低优先级" };
const statusLabel = { todo: "待开始", doing: "进行中", done: "已完成" };
</script>

<template>
  <article class="task-card" :class="[{ done: task.status === 'done' }, `priority-${task.priority}`, { compact }]">
    <button
      class="task-check"
      :class="{ checked: task.status === 'done' }"
      :aria-label="task.status === 'done' ? '恢复任务' : '完成任务'"
      @click="emit('toggle', task.id)"
    >
      <AppIcon v-if="task.status === 'done'" name="check" :size="15" :stroke-width="2.5" />
    </button>

    <div class="task-card-body">
      <div class="task-meta-row">
        <span class="project-pill" :style="{ '--project-color': project?.color, '--project-soft': project?.softColor }">
          <i></i>{{ project?.name || "未分组" }}
        </span>
        <span class="due-chip" :class="due.tone"><AppIcon name="clock" :size="14" />{{ due.label }}</span>
      </div>
      <RouterLink class="task-title" :to="{ name: 'task-edit', params: { id: task.id } }">
        {{ task.title }}
      </RouterLink>
      <p v-if="!compact && task.description" class="task-description">{{ task.description }}</p>
      <div class="task-footer">
        <div class="task-tags">
          <span v-for="tag in task.tags.slice(0, compact ? 2 : 3)" :key="tag">#{{ tag }}</span>
          <span v-if="!compact && task.tags.length > 3">+{{ task.tags.length - 3 }}</span>
        </div>
        <div class="task-signals">
          <span class="priority-label" :class="task.priority"><AppIcon name="flag" :size="14" />{{ priorityLabel[task.priority] }}</span>
          <span v-if="!compact" class="estimate">{{ task.estimate }}h</span>
        </div>
      </div>
    </div>

    <div v-if="!compact" class="task-actions">
      <button class="icon-button" aria-label="编辑任务" title="编辑任务" @click="emit('edit', task.id)">
        <AppIcon name="edit" :size="17" />
      </button>
      <button class="icon-button danger" aria-label="删除任务" title="删除任务" @click="emit('remove', task)">
        <AppIcon name="trash" :size="17" />
      </button>
    </div>
  </article>
</template>
