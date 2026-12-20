# menu-master/frontend/src

> 知识库索引。源码路径：`menu-master/frontend/src/`

## 目录职责

目录 menu-master/frontend/src

上级索引：[menu-master/frontend](../frontend.md)

## 子目录

| 子目录 | 索引 | 说明 |
|--------|------|------|
| `components/` | [components.md](./src/components.md) | 主应用布局与侧栏组件。 |
| `composables/` | [composables.md](./src/composables.md) | 目录 menu-master/frontend/src/composables |
| `lib/` | [lib.md](./src/lib.md) | 目录 menu-master/frontend/src/lib |
| `qiankun/` | [qiankun.md](./src/qiankun.md) | 子应用注册、入口解析、样式隔离。 |
| `router/` | [router.md](./src/router.md) | 目录 menu-master/frontend/src/router |
| `services/` | [services.md](./src/services.md) | 业务服务目录。 |
| `views/` | [views.md](./src/views.md) | 主应用页面。 |

## 本目录文件

### `App.css`

- **路径**：`menu-master/frontend/src/App.css`
- **角色**：源文件
- **作用**：清除浏览器默认 body margin（UA 通常为 8px）
- **规模**：约 308 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`menu-master/frontend/src/main.js`

### `App.vue`

- **路径**：`menu-master/frontend/src/App.vue`
- **角色**：源文件
- **作用**：Vue 单文件组件 App.vue。
- **规模**：约 7 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`menu-master/frontend/src/main.js`

### `main.js`

- **路径**：`menu-master/frontend/src/main.js`
- **角色**：源文件
- **作用**：挂载 Element Plus 与路由；有 token 时拉取 /api/auth/me。
- **规模**：约 28 行
- **引用了**：`menu-master/frontend/src/App.vue`、`menu-master/frontend/src/router/index.js`、`menu-master/frontend/src/lib/amsAuth.js`、`menu-master/frontend/src/services/authService.js`、`menu-master/frontend/src/App.css`
- **被引用**：无（或仅被框架按约定加载）

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
