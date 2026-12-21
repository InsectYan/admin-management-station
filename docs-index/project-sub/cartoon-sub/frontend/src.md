# project-sub/cartoon-sub/frontend/src

> 知识库索引。源码路径：`project-sub/cartoon-sub/frontend/src/`

## 目录职责

Vue 前端源码：页面、组件、组合式函数、路由和样式。

上级索引：[project-sub/cartoon-sub/frontend](../frontend.md)

## 子目录

| 子目录 | 索引 | 说明 |
|--------|------|------|
| `components/` | [components.md](./src/components.md) | 跨页共用组件，以及项目、分镜、工作台等业务组件。 |
| `composables/` | [composables.md](./src/composables.md) | 项目详情、分镜生成和工作台的组合式逻辑。 |
| `data/` | [data.md](./src/data.md) | 流水线图谱等前端静态数据。 |
| `lib/` | [lib.md](./src/lib.md) | 前端工具：权限、图集参考图、分页和提示词。 |
| `qiankun/` | [qiankun.md](./src/qiankun.md) | Qiankun 基座路径。 |
| `router/` | [router.md](./src/router.md) | 前端路由表。 |
| `services/` | [services.md](./src/services.md) | 访问本应用 BFF 的请求封装。 |
| `stores/` | [stores.md](./src/stores.md) | 前端状态。 |
| `styles/` | [styles.md](./src/styles.md) | 子应用壳层和页面样式。 |
| `utils/` | [utils.md](./src/utils.md) | 画面风格、场景覆盖和批量删除确认。 |
| `views/` | [views.md](./src/views.md) | 项目、工作台、技能、流水线、产物和审核页面。 |

## 本目录文件

### `App.css`

- **路径**：`project-sub/cartoon-sub/frontend/src/App.css`
- **角色**：源文件
- **作用**：独立运行时锁住页面高度，避免整页滚动。
- **规模**：约 9 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/frontend/src/main.js`

### `App.vue`

- **路径**：`project-sub/cartoon-sub/frontend/src/App.vue`
- **角色**：源文件
- **作用**：Vue 单文件组件 App.vue。
- **规模**：约 6 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/frontend/src/main.js`

### `main.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/main.js`
- **角色**：源文件
- **作用**：前端入口：挂载 Vue、路由、样式与 Qiankun 生命周期。
- **规模**：约 67 行
- **引用了**：`project-sub/cartoon-sub/frontend/src/App.vue`、`project-sub/cartoon-sub/frontend/src/router/index.js`、`project-sub/cartoon-sub/frontend/src/qiankun/config.js`、`project-sub/cartoon-sub/frontend/src/lib/subappScope.js`、`project-sub/cartoon-sub/frontend/src/lib/amsAuth.js`、`project-sub/cartoon-sub/frontend/src/styles/base.css`、`project-sub/cartoon-sub/frontend/src/styles/shell.css`、`project-sub/cartoon-sub/frontend/src/App.css`、`project-sub/cartoon-sub/frontend/src/lib/fitTable.js`
- **被引用**：无（或仅被框架按约定加载）

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
