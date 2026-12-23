<script setup>
import { computed } from "vue";

const props = defineProps({
  name: { type: String, required: true },
  size: { type: [Number, String], default: 20 },
  strokeWidth: { type: [Number, String], default: 1.9 },
});

const paths = {
  dashboard: ["M4 4h6v6H4z", "M14 4h6v6h-6z", "M4 14h6v6H4z", "M14 14h6v6h-6z"],
  tasks: ["M9 6h11", "M9 12h11", "M9 18h11", "M4 6l1 1 2-2", "M4 12l1 1 2-2", "M4 18l1 1 2-2"],
  projects: ["M3 7h7l2 2h9v10H3z", "M3 7V5h7l2 2"],
  plus: ["M12 5v14", "M5 12h14"],
  menu: ["M4 7h16", "M4 12h16", "M4 17h16"],
  search: ["M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z", "m21 21-4.35-4.35"],
  calendar: ["M5 5h14v15H5z", "M8 3v4", "M16 3v4", "M5 10h14"],
  check: ["m5 12 4 4L19 6"],
  clock: ["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z", "M12 6v6l4 2"],
  flag: ["M5 21V4", "M5 5h11l-2 4 2 4H5"],
  edit: ["M12 20h9", "M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4z"],
  trash: ["M4 7h16", "M9 7V4h6v3", "M7 7l1 13h8l1-13", "M10 11v5", "M14 11v5"],
  arrow: ["M5 12h14", "m13 6 6 6-6 6"],
  chevron: ["m9 18 6-6-6-6"],
  close: ["M6 6l12 12", "M18 6 6 18"],
  filter: ["M4 5h16l-6 7v6l-4 2v-8z"],
  refresh: ["M20 11a8 8 0 1 0-2.3 5.7", "M20 4v7h-7"],
  alert: ["M12 3 2.5 20h19z", "M12 9v5", "M12 17h.01"],
  folder: ["M3 7h7l2 2h9v10H3z"],
  spark: ["M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"],
  user: ["M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", "M4 21a8 8 0 0 1 16 0"],
  more: ["M5 12h.01", "M12 12h.01", "M19 12h.01"],
  inbox: ["M4 5h16v14H4z", "M4 14h5l2 3h2l2-3h5"],
};

const iconPaths = computed(() => paths[props.name] || paths.spark);
</script>

<template>
  <svg
    class="app-icon"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    :stroke-width="strokeWidth"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path v-for="path in iconPaths" :key="path" :d="path" />
  </svg>
</template>
