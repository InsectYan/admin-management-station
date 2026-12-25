# project-sub/cartoon-sub/frontend/src/components/workbench

> 知识库索引。源码路径：`project-sub/cartoon-sub/frontend/src/components/workbench/`

## 目录职责

制作工作台各步骤面板。

上级索引：[project-sub/cartoon-sub/frontend/src/components](../components.md)

## 本目录文件

### `AssetEntryFields.vue`

- **路径**：`project-sub/cartoon-sub/frontend/src/components/workbench/AssetEntryFields.vue`
- **角色**：前端组件
- **作用**：资产名称、描述、参考图和配音字段。人物一致性备注写面部特写和 16:9 三视图。
- **规模**：约 116 行
- **引用了**：`project-sub/cartoon-sub/frontend/src/components/AssetImageField.vue`、`project-sub/cartoon-sub/frontend/src/components/CharacterVoiceField.vue`、`project-sub/cartoon-sub/frontend/src/components/common/FormTip.vue`
- **被引用**：`project-sub/cartoon-sub/frontend/src/components/workbench/AssetPane.vue`、`project-sub/cartoon-sub/frontend/src/views/LibraryPage.vue`

### `AssetPane.vue`

- **路径**：`project-sub/cartoon-sub/frontend/src/components/workbench/AssetPane.vue`
- **角色**：前端组件
- **作用**：工作台资产页。人物自动生成补正面图，并把面部特写和 16:9 三视图写入 RefMod。
- **规模**：约 193 行
- **引用了**：`project-sub/cartoon-sub/frontend/src/lib/appAccess.js`、`project-sub/cartoon-sub/frontend/src/components/RefModPacks.vue`、`project-sub/cartoon-sub/frontend/src/components/AssetThumb.vue`、`project-sub/cartoon-sub/frontend/src/components/workbench/AssetEntryFields.vue`、`project-sub/cartoon-sub/frontend/src/components/RegionLoad.vue`
- **被引用**：`project-sub/cartoon-sub/frontend/src/views/WorkbenchPage.vue`

### `PreviewPane.vue`

- **路径**：`project-sub/cartoon-sub/frontend/src/components/workbench/PreviewPane.vue`
- **角色**：前端组件
- **作用**：工作台成片预览。
- **规模**：约 120 行
- **引用了**：`project-sub/cartoon-sub/frontend/src/lib/pager.js`、`project-sub/cartoon-sub/frontend/src/services/apiConfig.js`、`project-sub/cartoon-sub/frontend/src/components/ClampText.vue`、`project-sub/cartoon-sub/frontend/src/views/ShotOutputsPage.vue`、`project-sub/cartoon-sub/frontend/src/components/VideoWithRate.vue`
- **被引用**：`project-sub/cartoon-sub/frontend/src/views/WorkbenchPage.vue`

### `VoicePane.vue`

- **路径**：`project-sub/cartoon-sub/frontend/src/components/workbench/VoicePane.vue`
- **角色**：前端组件
- **作用**：工作台配音和收音。
- **规模**：约 140 行
- **引用了**：`project-sub/cartoon-sub/frontend/src/lib/pager.js`
- **被引用**：`project-sub/cartoon-sub/frontend/src/views/WorkbenchPage.vue`

### `WorkbenchDialogs.vue`

- **路径**：`project-sub/cartoon-sub/frontend/src/components/workbench/WorkbenchDialogs.vue`
- **角色**：前端组件
- **作用**：工作台对话框。资产生成说明写明三视图是面部特写加正面、侧面、背面全身。
- **规模**：约 95 行
- **引用了**：`project-sub/cartoon-sub/frontend/src/components/LoadMask.vue`
- **被引用**：`project-sub/cartoon-sub/frontend/src/views/WorkbenchPage.vue`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
