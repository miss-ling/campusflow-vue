<script setup>
import { useUiStore } from "../stores/ui";
import AppIcon from "./AppIcon.vue";
const ui = useUiStore();
</script>

<template>
  <div class="toast-stack" aria-live="polite" aria-atomic="true">
    <TransitionGroup name="toast">
      <div v-for="toast in ui.toasts" :key="toast.id" class="toast" :class="`toast-${toast.tone}`">
        <span class="toast-icon"><AppIcon :name="toast.tone === 'danger' ? 'alert' : 'check'" :size="17" /></span>
        <p>{{ toast.message }}</p>
        <button aria-label="关闭提示" @click="ui.dismiss(toast.id)"><AppIcon name="close" :size="15" /></button>
      </div>
    </TransitionGroup>
  </div>
</template>
