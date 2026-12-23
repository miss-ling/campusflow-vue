<script setup>
import { computed } from "vue";
import AppIcon from "../components/AppIcon.vue";
import TaskCard from "../components/TaskCard.vue";
import { useTaskStore } from "../stores/tasks";
import { useUiStore } from "../stores/ui";
import { greetingByHour } from "../utils/date";

const tasks = useTaskStore();
const ui = useUiStore();
const firstName = computed(() => tasks.profile.name || "同学");

function complete(id) {
  tasks.toggleTask(id);
  ui.notify("任务状态已更新并保存。");
}
</script>

<template>
  <div class="page dashboard-page">
    <section class="welcome-band">
      <div>
        <p class="eyebrow"><span></span> 今日概览</p>
        <h2>{{ greetingByHour() }}，{{ firstName }}</h2>
        <p class="welcome-copy">
          你有 <strong>{{ tasks.stats.dueToday }}</strong> 项任务今天到期，
          <strong>{{ tasks.stats.doing }}</strong> 项正在推进。
        </p>
      </div>
      <RouterLink class="button button-dark" :to="{ name: 'tasks' }">
        查看全部任务 <AppIcon name="arrow" :size="18" />
      </RouterLink>
    </section>

    <section class="metric-grid" aria-label="任务统计">
      <article class="metric-card metric-primary">
        <div class="metric-icon"><AppIcon name="tasks" /></div>
        <div><span>全部任务</span><strong>{{ tasks.stats.total }}</strong><small>来自 {{ tasks.projects.length }} 个项目</small></div>
      </article>
      <article class="metric-card">
        <div class="metric-icon green"><AppIcon name="check" /></div>
        <div><span>已完成</span><strong>{{ tasks.stats.done }}</strong><small>整体完成率 {{ tasks.stats.rate }}%</small></div>
      </article>
      <article class="metric-card">
        <div class="metric-icon amber"><AppIcon name="clock" /></div>
        <div><span>进行中</span><strong>{{ tasks.stats.doing }}</strong><small>{{ tasks.stats.todo }} 项等待开始</small></div>
      </article>
      <article class="metric-card">
        <div class="metric-icon coral"><AppIcon name="alert" /></div>
        <div><span>已逾期</span><strong>{{ tasks.stats.overdue }}</strong><small>{{ tasks.stats.dueToday }} 项今天截止</small></div>
      </article>
    </section>

    <div class="dashboard-grid">
      <section class="surface focus-section">
        <div class="section-title-row">
          <div><h2>近期重点</h2><p>按截止日期排列的未完成任务</p></div>
          <RouterLink class="text-link" :to="{ name: 'tasks' }">全部任务 <AppIcon name="arrow" :size="15" /></RouterLink>
        </div>
        <div class="compact-task-list">
          <TaskCard v-for="task in tasks.upcomingTasks" :key="task.id" :task="task" compact @toggle="complete" />
        </div>
      </section>

      <section class="surface progress-section">
        <div class="section-title-row">
          <div><h2>整体进度</h2><p>已完成任务占全部任务的比例</p></div>
          <span class="live-badge"><i></i>实时计算</span>
        </div>
        <div class="progress-overview">
          <div class="progress-ring" :style="{ '--progress': `${tasks.stats.rate * 3.6}deg` }">
            <div><strong>{{ tasks.stats.rate }}%</strong><span>完成率</span></div>
          </div>
          <dl class="status-legend">
            <div><dt><i class="dot todo"></i>待开始</dt><dd>{{ tasks.stats.todo }}</dd></div>
            <div><dt><i class="dot doing"></i>进行中</dt><dd>{{ tasks.stats.doing }}</dd></div>
            <div><dt><i class="dot done"></i>已完成</dt><dd>{{ tasks.stats.done }}</dd></div>
          </dl>
        </div>
        <div class="progress-callout">
          <AppIcon name="spark" :size="18" />
          <p>完成下一个任务后，整体完成率将提升至 <strong>{{ tasks.stats.total ? Math.round(((tasks.stats.done + 1) / tasks.stats.total) * 100) : 0 }}%</strong>。</p>
        </div>
      </section>
    </div>

    <section class="surface project-strip">
      <div class="section-title-row">
        <div><h2>项目空间</h2><p>各项目的任务数量与完成情况</p></div>
        <RouterLink class="text-link" :to="{ name: 'projects' }">管理项目 <AppIcon name="arrow" :size="15" /></RouterLink>
      </div>
      <div class="project-mini-grid">
        <RouterLink v-for="project in tasks.projectSummaries" :key="project.id" class="project-mini" :to="{ name: 'tasks', query: { project: project.id } }" :style="{ '--accent': project.color, '--soft': project.softColor }">
          <span class="project-code">{{ project.code }}</span>
          <div><strong>{{ project.name }}</strong><small>{{ project.done }}/{{ project.count }} 项已完成</small></div>
          <b>{{ project.progress }}%</b>
        </RouterLink>
      </div>
    </section>
  </div>
</template>
