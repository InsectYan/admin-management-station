# menu-master/frontend/src/qiankun

> 知识库索引。源码路径：`menu-master/frontend/src/qiankun/`

## 目录职责

子应用注册、入口解析、样式隔离。

上级索引：[menu-master/frontend/src](../src.md)

## 本目录文件

### `config.js`

- **路径**：`menu-master/frontend/src/qiankun/config.js`
- **角色**：源文件
- **作用**：解析子应用 entry、activeRule、basename。
- **规模**：约 42 行
- **导出**：`resolveSubAppEntry`、`buildActiveRule`、`buildBasename`、`buildMenuPath`
- **引用了**：`menu-master/frontend/src/lib/publicHost.js`
- **被引用**：`menu-master/frontend/src/components/AppSider.vue`、`menu-master/frontend/src/components/HomeWelcome.vue`、`menu-master/frontend/src/qiankun/registerApps.js`

### `hideQiankunChrome.js`

- **路径**：`menu-master/frontend/src/qiankun/hideQiankunChrome.js`
- **角色**：源文件
- **作用**：隐藏子应用自带壳层，命名空间化样式。
- **规模**：约 112 行
- **导出**：`AMS_STYLE_NS`、`namespaceExistingViteStyles`、`hideQiankunChrome`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`menu-master/frontend/src/qiankun/registerApps.js`

### `registerApps.js`

- **路径**：`menu-master/frontend/src/qiankun/registerApps.js`
- **角色**：源文件
- **作用**：按根菜单 registerMicroApps 并 start。
- **规模**：约 44 行
- **导出**：`registerSubApps`
- **引用了**：`menu-master/frontend/src/qiankun/config.js`、`menu-master/frontend/src/qiankun/hideQiankunChrome.js`
- **被引用**：`menu-master/frontend/src/components/MainLayout.vue`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
