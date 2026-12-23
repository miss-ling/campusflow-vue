import { createRouter, createWebHistory } from "vue-router";
import { useTaskStore } from "../stores/tasks";
import { useUiStore } from "../stores/ui";
import DashboardView from "../views/DashboardView.vue";
import ProjectsView from "../views/ProjectsView.vue";
import TaskFormView from "../views/TaskFormView.vue";
import TaskListView from "../views/TaskListView.vue";

const routes = [
  {
    path: "/",
    name: "dashboard",
    component: DashboardView,
    meta: { title: "工作台" },
  },
  {
    path: "/tasks",
    name: "tasks",
    component: TaskListView,
    meta: { title: "全部任务" },
  },
  {
    path: "/tasks/new",
    name: "task-create",
    component: TaskFormView,
    meta: { title: "新建任务" },
  },
  {
    path: "/tasks/:id/edit",
    name: "task-edit",
    component: TaskFormView,
    meta: { title: "编辑任务" },
  },
  {
    path: "/projects",
    name: "projects",
    component: ProjectsView,
    meta: { title: "项目空间" },
  },
  {
    path: "/:pathMatch(.*)*",
    redirect: { name: "dashboard" },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 };
  },
});

router.beforeEach(async (to, from) => {
  const tasks = useTaskStore();
  const ui = useUiStore();

  if (!tasks.ready && !tasks.loading) {
    await tasks.bootstrap();
  }

  if (to.name === "task-edit" && tasks.ready && !tasks.taskById(to.params.id)) {
    ui.notify("没有找到要编辑的任务，已返回任务列表。", "danger");
    return { name: "tasks" };
  }

  const formRoutes = ["task-create", "task-edit"];
  if (formRoutes.includes(from.name) && !formRoutes.includes(to.name) && ui.formDirty) {
    const leave = window.confirm("表单还有未保存的内容，确定离开吗？");
    if (!leave) return false;
    ui.setFormDirty(false);
  }

  return true;
});

router.afterEach((to) => {
  document.title = `${to.meta.title || "工作台"} | CampusFlow`;
  useUiStore().setSidebar(false);
});

export default router;
