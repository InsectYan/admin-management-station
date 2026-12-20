# project-sub/testgen-sub/frontend/src

> 知识库索引。源码路径：`project-sub/testgen-sub/frontend/src/`

## 目录职责

目录 project-sub/testgen-sub/frontend/src

上级索引：[project-sub/testgen-sub/frontend](../frontend.md)

## 子目录

| 子目录 | 索引 | 说明 |
|--------|------|------|
| `components/` | [components.md](./src/components.md) | 前端组件目录。 |
| `composables/` | [composables.md](./src/composables.md) | 目录 project-sub/testgen-sub/frontend/src/composables |
| `config/` | [config.md](./src/config.md) | 目录 project-sub/testgen-sub/frontend/src/config |
| `constants/` | [constants.md](./src/constants.md) | 目录 project-sub/testgen-sub/frontend/src/constants |
| `lib/` | [lib.md](./src/lib.md) | 目录 project-sub/testgen-sub/frontend/src/lib |
| `qiankun/` | [qiankun.md](./src/qiankun.md) | 目录 project-sub/testgen-sub/frontend/src/qiankun |
| `router/` | [router.md](./src/router.md) | 目录 project-sub/testgen-sub/frontend/src/router |
| `services/` | [services.md](./src/services.md) | 业务服务目录。 |
| `stores/` | [stores.md](./src/stores.md) | 目录 project-sub/testgen-sub/frontend/src/stores |
| `styles/` | [styles.md](./src/styles.md) | 目录 project-sub/testgen-sub/frontend/src/styles |
| `utils/` | [utils.md](./src/utils.md) | 目录 project-sub/testgen-sub/frontend/src/utils |
| `views/` | [views.md](./src/views.md) | 路由页面目录。 |

## 本目录文件

### `App.css`

- **路径**：`project-sub/testgen-sub/frontend/src/App.css`
- **角色**：源文件
- **作用**：页面壳层（PageShell）— testgen 子应用全局样式
- **规模**：约 86 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/frontend/src/main.js`

### `App.vue`

- **路径**：`project-sub/testgen-sub/frontend/src/App.vue`
- **角色**：源文件
- **作用**：Vue 单文件组件 App.vue。
- **规模**：约 22 行
- **引用了**：`project-sub/testgen-sub/frontend/src/lib/subappScope.js`
- **被引用**：`project-sub/testgen-sub/frontend/src/main.js`

### `main.js`

- **路径**：`project-sub/testgen-sub/frontend/src/main.js`
- **角色**：源文件
- **作用**：前端入口：挂载 Vue、路由、样式与 Qiankun 生命周期。
- **规模**：约 74 行
- **引用了**：`project-sub/testgen-sub/frontend/src/App.vue`、`project-sub/testgen-sub/frontend/src/router/index.js`、`project-sub/testgen-sub/frontend/src/qiankun/config.js`、`project-sub/testgen-sub/frontend/src/lib/subappScope.js`、`project-sub/testgen-sub/frontend/src/lib/qiankunStyleKeeper.js`、`project-sub/testgen-sub/frontend/src/App.css`、`project-sub/testgen-sub/frontend/src/styles/variables.css`、`project-sub/testgen-sub/frontend/src/styles/element-override.css`、`project-sub/testgen-sub/frontend/src/styles/forest-motion.css`、`project-sub/testgen-sub/frontend/src/styles/landscapes.css`
- **被引用**：无（或仅被框架按约定加载）

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
