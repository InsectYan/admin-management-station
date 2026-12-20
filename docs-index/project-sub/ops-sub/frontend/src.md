# project-sub/ops-sub/frontend/src

> 知识库索引。源码路径：`project-sub/ops-sub/frontend/src/`

## 目录职责

目录 project-sub/ops-sub/frontend/src

上级索引：[project-sub/ops-sub/frontend](../frontend.md)

## 子目录

| 子目录 | 索引 | 说明 |
|--------|------|------|
| `components/` | [components.md](./src/components.md) | 前端组件目录。 |
| `composables/` | [composables.md](./src/composables.md) | 目录 project-sub/ops-sub/frontend/src/composables |
| `config/` | [config.md](./src/config.md) | 目录 project-sub/ops-sub/frontend/src/config |
| `lib/` | [lib.md](./src/lib.md) | 目录 project-sub/ops-sub/frontend/src/lib |
| `qiankun/` | [qiankun.md](./src/qiankun.md) | 目录 project-sub/ops-sub/frontend/src/qiankun |
| `router/` | [router.md](./src/router.md) | 目录 project-sub/ops-sub/frontend/src/router |
| `services/` | [services.md](./src/services.md) | 业务服务目录。 |
| `styles/` | [styles.md](./src/styles.md) | 目录 project-sub/ops-sub/frontend/src/styles |
| `utils/` | [utils.md](./src/utils.md) | 目录 project-sub/ops-sub/frontend/src/utils |
| `views/` | [views.md](./src/views.md) | 路由页面目录。 |

## 本目录文件

### `App.css`

- **路径**：`project-sub/ops-sub/frontend/src/App.css`
- **角色**：源文件
- **作用**：样式文件 App.css。
- **规模**：约 83 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/ops-sub/frontend/src/main.js`

### `App.vue`

- **路径**：`project-sub/ops-sub/frontend/src/App.vue`
- **角色**：源文件
- **作用**：Vue 单文件组件 App.vue。
- **规模**：约 27 行
- **引用了**：`project-sub/ops-sub/frontend/src/lib/subappScope.js`
- **被引用**：`project-sub/ops-sub/frontend/src/main.js`

### `main.js`

- **路径**：`project-sub/ops-sub/frontend/src/main.js`
- **角色**：源文件
- **作用**：前端入口：挂载 Vue、路由、样式与 Qiankun 生命周期。
- **规模**：约 71 行
- **引用了**：`project-sub/ops-sub/frontend/src/App.vue`、`project-sub/ops-sub/frontend/src/router/index.js`、`project-sub/ops-sub/frontend/src/qiankun/config.js`、`project-sub/ops-sub/frontend/src/lib/subappScope.js`、`project-sub/ops-sub/frontend/src/lib/qiankunStyleKeeper.js`、`project-sub/ops-sub/frontend/src/lib/amsAuth.js`、`project-sub/ops-sub/frontend/src/App.css`、`project-sub/ops-sub/frontend/src/styles/variables.css`、`project-sub/ops-sub/frontend/src/styles/element-override.css`、`project-sub/ops-sub/frontend/src/styles/forest-motion.css`、`project-sub/ops-sub/frontend/src/styles/landscapes.css`
- **被引用**：无（或仅被框架按约定加载）

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
