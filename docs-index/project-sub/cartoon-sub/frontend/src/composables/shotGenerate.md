# project-sub/cartoon-sub/frontend/src/composables/shotGenerate

> 知识库索引。源码路径：`project-sub/cartoon-sub/frontend/src/composables/shotGenerate/`

## 目录职责

分镜生成抽屉：工作流、图集参考图、首尾帧和提交。

上级索引：[project-sub/cartoon-sub/frontend/src/composables](../composables.md)

## 本目录文件

### `index.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/composables/shotGenerate/index.js`
- **角色**：组合式函数
- **作用**：组装分镜生成抽屉的三段逻辑。
- **规模**：约 10 行
- **导出**：`installShotGenerate`
- **引用了**：`project-sub/cartoon-sub/frontend/src/composables/shotGenerate/part1.js`、`project-sub/cartoon-sub/frontend/src/composables/shotGenerate/part2.js`、`project-sub/cartoon-sub/frontend/src/composables/shotGenerate/part3.js`
- **被引用**：`project-sub/cartoon-sub/frontend/src/views/ShotGeneratePage.vue`

### `part1.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/composables/shotGenerate/part1.js`
- **角色**：组合式函数
- **作用**：分镜生成表单状态。有图集时文生图、文生视频预览会带上参考图锁定。
- **规模**：约 641 行
- **导出**：`installShotGeneratePart1`
- **引用了**：`project-sub/cartoon-sub/frontend/src/services/apiConfig.js`、`project-sub/cartoon-sub/frontend/src/lib/useRegionLoad.js`、`project-sub/cartoon-sub/frontend/src/lib/framePrompt.js`、`project-sub/cartoon-sub/frontend/src/lib/h3ImageSize.js`、`project-sub/cartoon-sub/frontend/src/lib/sceneMaster.js`、`project-sub/cartoon-sub/frontend/src/lib/galleryRefs.js`
- **被引用**：`project-sub/cartoon-sub/frontend/src/composables/shotGenerate/index.js`

### `part2.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/composables/shotGenerate/part2.js`
- **角色**：组合式函数
- **作用**：拼提交提示词、场景外观和视频时长。生成进度先看任务状态，任务结束后再读这一条任务。
- **规模**：约 605 行
- **导出**：`installShotGeneratePart2`
- **引用了**：`project-sub/cartoon-sub/frontend/src/services/apiConfig.js`、`project-sub/cartoon-sub/frontend/src/lib/promptDuration.js`、`project-sub/cartoon-sub/frontend/src/utils/visualStyles.js`、`project-sub/cartoon-sub/frontend/src/lib/sceneSpace.js`、`project-sub/cartoon-sub/frontend/src/lib/taskStatus.js`
- **被引用**：`project-sub/cartoon-sub/frontend/src/composables/shotGenerate/index.js`

### `part3.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/composables/shotGenerate/part3.js`
- **角色**：组合式函数
- **作用**：保存首尾帧并提交生成。文生图能接参考图时按勾选图集送图。
- **规模**：约 465 行
- **导出**：`installShotGeneratePart3`
- **引用了**：`project-sub/cartoon-sub/frontend/src/services/apiConfig.js`、`project-sub/cartoon-sub/frontend/src/lib/framePrompt.js`、`project-sub/cartoon-sub/frontend/src/lib/sceneMaster.js`、`project-sub/cartoon-sub/frontend/src/lib/galleryRefs.js`
- **被引用**：`project-sub/cartoon-sub/frontend/src/composables/shotGenerate/index.js`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
