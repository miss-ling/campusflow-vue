<script setup>
import { nextTick, reactive, ref, watch } from "vue";
import AppIcon from "./AppIcon.vue";

const props = defineProps({
  initial: { type: Object, default: null },
  projects: { type: Array, required: true },
  saving: { type: Boolean, default: false },
});

const emit = defineEmits(["submit", "cancel", "dirty"]);
const formEl = ref(null);
const errors = reactive({});

function defaults() {
  return {
    title: "",
    description: "",
    projectId: props.projects[0]?.id || "",
    status: "todo",
    priority: "medium",
    dueDate: new Date().toISOString().slice(0, 10),
    estimate: 1,
    tagsText: "",
  };
}

const form = reactive(defaults());

function fillForm(task) {
  Object.assign(
    form,
    task
      ? {
          title: task.title,
          description: task.description || "",
          projectId: task.projectId,
          status: task.status,
          priority: task.priority,
          dueDate: task.dueDate,
          estimate: task.estimate,
          tagsText: task.tags.join("，"),
        }
      : defaults(),
  );
  Object.keys(errors).forEach((key) => delete errors[key]);
  emit("dirty", false);
}

watch(() => props.initial, fillForm, { immediate: true });

function clearError(field) {
  if (errors[field]) delete errors[field];
  emit("dirty", true);
}

function validate() {
  Object.keys(errors).forEach((key) => delete errors[key]);
  const title = form.title.trim();
  if (!title) errors.title = "请输入任务标题";
  else if (title.length < 2) errors.title = "标题至少需要 2 个字符";
  else if (title.length > 40) errors.title = "标题不能超过 40 个字符";
  if (!form.projectId) errors.projectId = "请选择所属项目";
  if (!form.dueDate) errors.dueDate = "请选择截止日期";
  if (!(Number(form.estimate) > 0 && Number(form.estimate) <= 24)) {
    errors.estimate = "预计工时应在 0.5 到 24 小时之间";
  }
  if (form.description.length > 200) errors.description = "描述不能超过 200 个字符";
  return Object.keys(errors).length === 0;
}

async function submit() {
  if (!validate()) {
    await nextTick();
    formEl.value?.querySelector("[aria-invalid='true']")?.focus();
    return;
  }
  emit("submit", {
    title: form.title.trim(),
    description: form.description.trim(),
    projectId: form.projectId,
    status: form.status,
    priority: form.priority,
    dueDate: form.dueDate,
    estimate: Number(form.estimate),
    tags: form.tagsText
      .split(/[，,]/)
      .map((tag) => tag.trim().replace(/^#/, ""))
      .filter(Boolean)
      .slice(0, 5),
  });
}

function cancel() {
  emit("cancel");
}
</script>

<template>
  <form ref="formEl" class="task-form" novalidate @submit.prevent="submit">
    <section class="form-section">
      <div class="section-heading">
        <span>01</span>
        <div><h2>基本信息</h2><p>用清晰的标题说明要完成的结果。</p></div>
      </div>
      <div class="field full">
        <label for="task-title">任务标题 <em>*</em></label>
        <input
          id="task-title"
          v-model="form.title"
          type="text"
          maxlength="40"
          placeholder="例如：完成课程设计报告初稿"
          :aria-invalid="Boolean(errors.title)"
          @input="clearError('title')"
        />
        <div class="field-meta">
          <span v-if="errors.title" class="field-error">{{ errors.title }}</span>
          <span v-else>建议使用“动词 + 对象 + 结果”的写法</span>
          <span>{{ form.title.length }}/40</span>
        </div>
      </div>
      <div class="field full">
        <label for="task-description">任务说明</label>
        <textarea
          id="task-description"
          v-model="form.description"
          rows="4"
          maxlength="200"
          placeholder="补充范围、验收标准或需要提前准备的材料"
          :aria-invalid="Boolean(errors.description)"
          @input="clearError('description')"
        ></textarea>
        <div class="field-meta">
          <span v-if="errors.description" class="field-error">{{ errors.description }}</span>
          <span v-else>可选，最多 200 个字符</span>
          <span>{{ form.description.length }}/200</span>
        </div>
      </div>
    </section>

    <section class="form-section">
      <div class="section-heading">
        <span>02</span>
        <div><h2>计划与归属</h2><p>决定任务何时完成，以及它服务于哪个目标。</p></div>
      </div>
      <div class="field-grid">
        <div class="field">
          <label for="task-project">所属项目 <em>*</em></label>
          <select id="task-project" v-model="form.projectId" :aria-invalid="Boolean(errors.projectId)" @change="clearError('projectId')">
            <option v-for="project in projects" :key="project.id" :value="project.id">{{ project.name }}</option>
          </select>
          <span v-if="errors.projectId" class="field-error">{{ errors.projectId }}</span>
        </div>
        <div class="field">
          <label for="task-due">截止日期 <em>*</em></label>
          <input id="task-due" v-model="form.dueDate" type="date" :aria-invalid="Boolean(errors.dueDate)" @input="clearError('dueDate')" />
          <span v-if="errors.dueDate" class="field-error">{{ errors.dueDate }}</span>
        </div>
        <div class="field">
          <label for="task-estimate">预计工时（小时） <em>*</em></label>
          <input id="task-estimate" v-model.number="form.estimate" type="number" min="0.5" max="24" step="0.5" :aria-invalid="Boolean(errors.estimate)" @input="clearError('estimate')" />
          <span v-if="errors.estimate" class="field-error">{{ errors.estimate }}</span>
        </div>
        <div class="field">
          <label for="task-tags">标签</label>
          <input id="task-tags" v-model="form.tagsText" type="text" placeholder="报告，答辩，Vue" @input="clearError('tags')" />
          <span class="field-hint">使用逗号分隔，最多保留 5 个</span>
        </div>
      </div>
    </section>

    <section class="form-section">
      <div class="section-heading">
        <span>03</span>
        <div><h2>优先级与状态</h2><p>帮助工作台准确计算进度与近期重点。</p></div>
      </div>
      <div class="field full">
        <label>状态</label>
        <div class="segmented-control status-control">
          <button v-for="item in [['todo', '待开始'], ['doing', '进行中'], ['done', '已完成']]" :key="item[0]" type="button" :class="{ active: form.status === item[0] }" @click="form.status = item[0]; emit('dirty', true)">
            <i></i>{{ item[1] }}
          </button>
        </div>
      </div>
      <div class="field full">
        <label>优先级</label>
        <div class="segmented-control priority-control">
          <button v-for="item in [['high', '高'], ['medium', '中'], ['low', '低']]" :key="item[0]" type="button" :class="[item[0], { active: form.priority === item[0] }]" @click="form.priority = item[0]; emit('dirty', true)">
            <AppIcon name="flag" :size="16" />{{ item[1] }}优先级
          </button>
        </div>
      </div>
    </section>

    <div class="form-actions">
      <button type="button" class="button button-secondary" @click="cancel">取消</button>
      <button type="submit" class="button button-primary" :disabled="saving">
        <AppIcon name="check" :size="18" />{{ initial ? "保存修改" : "创建任务" }}
      </button>
    </div>
  </form>
</template>
