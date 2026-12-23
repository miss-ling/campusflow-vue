<script setup>
import AppIcon from "../components/AppIcon.vue";
import { useTaskStore } from "../stores/tasks";

const tasks = useTaskStore();
</script>

<template>
  <div class="page projects-page">
    <section class="page-intro">
      <div>
        <p class="eyebrow"><span></span> 项目空间</p>
        <h2>从项目看目标，从进度看节奏</h2>
        <p>项目来自静态 JSON；完成数量、进行中数量与进度由任务集合实时计算。</p>
      </div>
      <RouterLink class="button button-primary" :to="{ name: 'task-create' }"><AppIcon name="plus" :size="18" />添加任务</RouterLink>
    </section>

    <div class="project-grid">
      <article v-for="project in tasks.projectSummaries" :key="project.id" class="project-card" :style="{ '--accent': project.color, '--soft': project.softColor }">
        <div class="project-card-top">
          <span class="project-code large">{{ project.code }}</span>
          <span class="project-count">{{ project.count }} 项任务</span>
        </div>
        <h3>{{ project.name }}</h3>
        <p>{{ project.description }}</p>
        <div class="project-progress-label"><span>完成进度</span><strong>{{ project.progress }}%</strong></div>
        <div class="progress-bar"><i :style="{ width: `${project.progress}%` }"></i></div>
        <div class="project-stats">
          <span><i class="dot doing"></i>{{ project.active }} 项进行中</span>
          <span><i class="dot done"></i>{{ project.done }} 项已完成</span>
        </div>
        <RouterLink class="project-link" :to="{ name: 'tasks', query: { project: project.id } }">
          查看该项目任务 <AppIcon name="arrow" :size="16" />
        </RouterLink>
      </article>
    </div>
  </div>
</template>
