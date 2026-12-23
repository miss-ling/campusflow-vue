# CampusFlow 校园任务协作系统

基于 Vue 3 的课程设计项目，覆盖组件化、组件通信、Vue Router、Pinia、Axios、表单校验、列表筛选与 `localStorage` 持久化。

## 运行环境

- Node.js 18 或更高版本
- npm 9 或更高版本
- 现代浏览器（Chrome、Edge、Safari）

## 启动项目

```bash
npm install
npm run dev
```

浏览器访问终端输出的地址（默认 `http://localhost:5173`）。

生产构建：

```bash
npm run build
npm run preview
```

## 功能清单

- 工作台：任务指标、近期重点、完成率、项目概览。
- 任务列表：关键词搜索，按状态、项目、优先级筛选，按截止日期、优先级、状态或创建时间排序。
- 任务表单：新建与编辑共用表单组件，包含必填、长度、数值范围校验及未保存离开提醒。
- 任务操作：创建、编辑、完成任务、恢复任务、删除任务。
- 项目空间：项目资料来自静态 JSON，进度由任务数据实时派生。
- 状态管理：Pinia 管理任务、筛选、统计、通知与偏好。
- 数据请求：Axios 请求 `public/mock/seed.json`，响应拦截器统一整理错误提示。
- 本地持久化：任务写入 `campusflow.tasks.v1`，界面偏好写入 `campusflow.preferences.v1`，刷新后不丢失。
- 响应式布局：桌面侧栏、平板重排、移动端抽屉导航。

## 工程结构

```text
campusflow/
├── public/mock/seed.json          # Axios 读取的静态演示数据
├── src/
│   ├── api/                       # Axios 实例、响应拦截器与数据请求
│   ├── components/                # 侧栏、顶栏、筛选栏、任务卡、任务表单、通知
│   ├── router/                    # 路由表、任务存在性守卫、未保存离开守卫
│   ├── services/storage.js        # localStorage 封装与结构校验
│   ├── stores/                    # Pinia 任务状态与界面状态
│   ├── styles/main.css            # 视觉系统与响应式样式
│   ├── utils/date.js              # 日期格式化与到期状态
│   ├── views/                     # 工作台、任务列表、任务表单、项目空间
│   ├── App.vue
│   └── main.js
├── index.html
├── package.json
└── vite.config.js
```

## 数据流

1. 路由首次进入时，守卫调用 `taskStore.bootstrap()`。
2. Store 先读取 `localStorage`；若存在合法任务，则直接恢复。
3. Store 再通过 Axios 请求 `mock/seed.json`，获得用户、项目与初始任务。
4. 首次访问或点击“重置演示数据”时，将静态任务复制到 Pinia 并写入 `localStorage`。
5. 表单提交、状态切换、删除等操作只修改 Store；每次修改后由 Store 同步持久化。
6. 仪表盘和项目空间通过 getter 计算统计信息，不保存冗余的统计字段。

## 接口说明

### GET `mock/seed.json`

- 请求库：Axios
- 请求参数：无
- 超时时间：6000 ms
- 返回字段：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `meta` | Object | 数据版本、生成时间与来源 |
| `profile` | Object | 演示用户姓名、角色与班级 |
| `projects` | Array | 项目编号、名称、颜色与描述 |
| `tasks` | Array | 任务标题、项目、状态、优先级、截止日期、工时、标签等 |

## 本地存储

- `campusflow.tasks.v1`：任务数组。加载时检查是否为数组，并逐项验证 `id`、`title`、`status`。
- `campusflow.preferences.v1`：视图偏好，默认 `{ view: "all", showCompleted: true }`。

隐私模式或禁用存储时，读写函数会捕获异常，系统仍可在当前会话中使用。

## 测试建议

1. 首次打开：浏览器网络面板应出现一次 `seed.json` 请求，任务数为 13。
2. 刷新页面：任务与修改时间保持不变，数据来源标记为 `localStorage`。
3. 新建任务：空标题、单字符标题、非法工时均阻止提交并给出错误。
4. 筛选组合：状态“进行中”+项目“Web 课程设计”+关键词“报告”只保留匹配任务。
5. 编辑不存在的任务：路由守卫重定向至任务列表。
6. 表单有改动时离开：弹出确认；取消后留在原页面。
7. 响应式：375 px 宽度下侧栏改为抽屉，表单字段单列显示。

## 说明

本项目不依赖后端服务。`seed.json` 用于模拟接口响应，所有新增和修改后的任务保存在当前浏览器本地，不会跨设备同步。
