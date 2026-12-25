# project-sub/cartoon-sub/backend/app/lib

> 知识库索引。源码路径：`project-sub/cartoon-sub/backend/app/lib/`

## 目录职责

后端工具库：图集参考图、场景外观、媒体路径、提示词和运维调用。

上级索引：[project-sub/cartoon-sub/backend/app](../app.md)

## 本目录文件

### `activeRuns.js`

- **路径**：`project-sub/cartoon-sub/backend/app/lib/activeRuns.js`
- **角色**：后端工具库
- **作用**：进程内进行中任务登记，供取消与直播。
- **规模**：约 140 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/controller/project.js`、`project-sub/cartoon-sub/backend/app/service/draft.js`、`project-sub/cartoon-sub/backend/app/service/fullAuto.js`、`project-sub/cartoon-sub/backend/app/service/generate.js`、`project-sub/cartoon-sub/backend/app/service/liveWork.js`、`project-sub/cartoon-sub/backend/app/service/project.js`

### `agentProxy.js`

- **路径**：`project-sub/cartoon-sub/backend/app/lib/agentProxy.js`
- **角色**：后端工具库
- **作用**：调用 cartoon-* Skill。
- **规模**：约 391 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/localGate.js`、`project-sub/cartoon-sub/backend/app/service/localQueue.js`
- **被引用**：`project-sub/cartoon-sub/backend/app/service/customNode.js`、`project-sub/cartoon-sub/backend/app/service/draft.js`、`project-sub/cartoon-sub/backend/app/service/fullAuto.js`、`project-sub/cartoon-sub/backend/app/service/skillSuggest.js`

### `assetExcerpt.js`

- **路径**：`project-sub/cartoon-sub/backend/app/lib/assetExcerpt.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：nameAt、clipSentence、passages、ownPassage、sceneIsSparse、polishSheetPrompt。
- **规模**：约 115 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/fullAuto.js`

### `assetProfile.js`

- **路径**：`project-sub/cartoon-sub/backend/app/lib/assetProfile.js`
- **角色**：后端工具库
- **作用**：人物和场景外形槽。写提示词时另导出 promptFactText。常规视频时间轴不写脸和常服。高密度稿和首尾帧有参考图时不重写不变体征；没有参考图时才按外形细稿写可见外形。
- **规模**：约 379 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/lib/shotAssets.js`、`project-sub/cartoon-sub/backend/app/service/draft.js`、`project-sub/cartoon-sub/backend/app/service/fullAuto.js`、`project-sub/cartoon-sub/backend/app/service/generate.js`、`project-sub/cartoon-sub/backend/app/service/project.js`、`project-sub/cartoon-sub/backend/app/service/refmod.js`、`project-sub/cartoon-sub/backend/app/service/skillSuggest.js`

### `cartoonMeta.js`

- **路径**：`project-sub/cartoon-sub/backend/app/lib/cartoonMeta.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：VISUAL_STYLES、STYLE_CLASSES、SHOT_SIZES、CAMERA_MOVES、XIANXIA_STYLE_VALUES、styleOf、stylePromptOf、styleLabelOf、styleClassOf、readStyleLayers 等。
- **规模**：约 586 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/topics.js`、`project-sub/cartoon-sub/backend/app/lib/contentCatalog.js`
- **被引用**：`project-sub/cartoon-sub/backend/app/controller/project.js`、`project-sub/cartoon-sub/backend/app/model/project.js`、`project-sub/cartoon-sub/backend/app/service/director.js`、`project-sub/cartoon-sub/backend/app/service/draft.js`、`project-sub/cartoon-sub/backend/app/service/enumCatalog.js`、`project-sub/cartoon-sub/backend/app/service/generate.js`、`project-sub/cartoon-sub/backend/app/service/project.js`

### `clientAbort.js`

- **路径**：`project-sub/cartoon-sub/backend/app/lib/clientAbort.js`
- **角色**：后端工具库
- **作用**：请求关闭时中止后续生成，并给出停止错误。
- **规模**：约 27 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/controller/project.js`、`project-sub/cartoon-sub/backend/app/service/draft.js`

### `complianceCheck.js`

- **路径**：`project-sub/cartoon-sub/backend/app/lib/complianceCheck.js`
- **角色**：后端工具库
- **作用**：向运维平台提交文本合规检查。
- **规模**：约 33 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/delivery.js`、`project-sub/cartoon-sub/backend/app/service/generate.js`

### `contentCatalog.js`

- **路径**：`project-sub/cartoon-sub/backend/app/lib/contentCatalog.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：TYPES、applyContentTypes、LEGACY_KEYS、contentType、contentTypeIds、isLocal、pinModeOf、assertKnown、panelFields、panelReady 等。
- **规模**：约 269 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/lib/cartoonMeta.js`、`project-sub/cartoon-sub/backend/app/lib/pipelineDefaults.js`、`project-sub/cartoon-sub/backend/app/service/batch.js`、`project-sub/cartoon-sub/backend/app/service/enumCatalog.js`、`project-sub/cartoon-sub/backend/app/service/project.js`、`project-sub/cartoon-sub/backend/app/service/rule.js`

### `dataPulse.js`

- **路径**：`project-sub/cartoon-sub/backend/app/lib/dataPulse.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：DATA_KINDS、isDataKind。
- **规模**：约 22 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/fullAuto.js`

### `enumCatalog.js`

- **路径**：`project-sub/cartoon-sub/backend/app/lib/enumCatalog.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：CATALOGS、catalogOf。
- **规模**：约 82 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/enumCatalog.js`

### `executionTrace.js`

- **路径**：`project-sub/cartoon-sub/backend/app/lib/executionTrace.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：openRun、closeRun、noteStep、startMediaWatch。
- **规模**：约 124 行
- **引用了**：`project-sub/cartoon-sub/backend/app/model/shot.js`
- **被引用**：`project-sub/cartoon-sub/backend/app/service/autoJob.js`、`project-sub/cartoon-sub/backend/app/service/draft.js`、`project-sub/cartoon-sub/backend/app/service/fullAuto.js`

### `exportPresets.js`

- **路径**：`project-sub/cartoon-sub/backend/app/lib/exportPresets.js`
- **角色**：后端工具库
- **作用**：横屏、竖屏等导出规格预设。
- **规模**：约 92 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/delivery.js`、`project-sub/cartoon-sub/backend/app/service/library.js`

### `framePrompt.js`

- **路径**：`project-sub/cartoon-sub/backend/app/lib/framePrompt.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：collapseFrameStyle、prependProjectStyle、referenceUseLine、stripEmbeddedStyle、withReferenceUse。
- **规模**：约 79 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/director.js`、`project-sub/cartoon-sub/backend/app/service/fullAuto.js`、`project-sub/cartoon-sub/backend/app/service/generate.js`、`project-sub/cartoon-sub/backend/app/service/project.js`

### `galleryRefs.js`

- **路径**：`project-sub/cartoon-sub/backend/app/lib/galleryRefs.js`
- **角色**：后端工具库
- **作用**：判断文生图、文生视频能否挂图集参考图，并核对提交图是否接进 ComfyUI。
- **规模**：约 109 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/generate.js`、`project-sub/cartoon-sub/backend/app/service/fullAuto.js`、`project-sub/cartoon-sub/backend/app/service/project.js`

### `httpError.js`

- **路径**：`project-sub/cartoon-sub/backend/app/lib/httpError.js`
- **角色**：后端工具库
- **作用**：把异常整理成统一 JSON 错误响应。
- **规模**：约 45 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/controller/batch.js`、`project-sub/cartoon-sub/backend/app/controller/caption.js`、`project-sub/cartoon-sub/backend/app/controller/customNode.js`、`project-sub/cartoon-sub/backend/app/controller/delivery.js`、`project-sub/cartoon-sub/backend/app/controller/director.js`、`project-sub/cartoon-sub/backend/app/controller/edit.js`、`project-sub/cartoon-sub/backend/app/controller/enumCatalog.js`、`project-sub/cartoon-sub/backend/app/controller/fullAuto.js`、`project-sub/cartoon-sub/backend/app/controller/library.js`、`project-sub/cartoon-sub/backend/app/controller/ops_internal.js`、`project-sub/cartoon-sub/backend/app/controller/pipeline.js`、`project-sub/cartoon-sub/backend/app/controller/project.js`、…共 20 项

### `localGate.js`

- **路径**：`project-sub/cartoon-sub/backend/app/lib/localGate.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：isLocalProfile、snapshot、peek、acquire、hold、release、attachTask、releaseTask、cancelChain、cancelProject 等。
- **规模**：约 224 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/lib/agentProxy.js`、`project-sub/cartoon-sub/backend/app/service/localQueue.js`

### `mediaPaths.js`

- **路径**：`project-sub/cartoon-sub/backend/app/lib/mediaPaths.js`
- **角色**：后端工具库
- **作用**：产物路径解析。
- **规模**：约 22 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/caption.js`、`project-sub/cartoon-sub/backend/app/service/capture.js`、`project-sub/cartoon-sub/backend/app/service/delivery.js`、`project-sub/cartoon-sub/backend/app/service/director.js`、`project-sub/cartoon-sub/backend/app/service/edit.js`、`project-sub/cartoon-sub/backend/app/service/edit_export.js`、`project-sub/cartoon-sub/backend/app/service/fullAuto.js`、`project-sub/cartoon-sub/backend/app/service/generate.js`、`project-sub/cartoon-sub/backend/app/service/library.js`、`project-sub/cartoon-sub/backend/app/service/project.js`、`project-sub/cartoon-sub/backend/app/service/refmod.js`、`project-sub/cartoon-sub/backend/app/service/trash.js`、…共 13 项

### `mediaTools.js`

- **路径**：`project-sub/cartoon-sub/backend/app/lib/mediaTools.js`
- **角色**：后端工具库
- **作用**：ffmpeg/ffprobe 封装。
- **规模**：约 135 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/controller/edit.js`、`project-sub/cartoon-sub/backend/app/service/capture.js`、`project-sub/cartoon-sub/backend/app/service/delivery.js`、`project-sub/cartoon-sub/backend/app/service/edit.js`、`project-sub/cartoon-sub/backend/app/service/edit_export.js`、`project-sub/cartoon-sub/backend/app/service/generate.js`、`project-sub/cartoon-sub/backend/app/service/voiceLibrary.js`

### `modelGate.js`

- **路径**：`project-sub/cartoon-sub/backend/app/lib/modelGate.js`
- **角色**：后端工具库
- **作用**：向运维平台确认模型配置是否启用。
- **规模**：约 30 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/pipeline.js`、`project-sub/cartoon-sub/backend/app/service/skillSuggest.js`

### `pipelineDefaults.js`

- **路径**：`project-sub/cartoon-sub/backend/app/lib/pipelineDefaults.js`
- **角色**：后端工具库
- **作用**：流水线默认节点。设定图产出写人物正面图、面部特写和 16:9 三视图。
- **规模**：约 199 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/contentCatalog.js`
- **被引用**：`project-sub/cartoon-sub/backend/app/service/customNode.js`、`project-sub/cartoon-sub/backend/app/service/pipeline.js`、`project-sub/cartoon-sub/backend/app/service/skillSuggest.js`

### `productionInput.js`

- **路径**：`project-sub/cartoon-sub/backend/app/lib/productionInput.js`
- **角色**：后端工具库
- **作用**：整理故事包或本地文案输入，禁止两者同时使用。
- **规模**：约 35 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/topics.js`
- **被引用**：`project-sub/cartoon-sub/backend/app/service/customNode.js`、`project-sub/cartoon-sub/backend/app/service/draft.js`、`project-sub/cartoon-sub/backend/app/service/skillSuggest.js`

### `promptDuration.js`

- **路径**：`project-sub/cartoon-sub/backend/app/lib/promptDuration.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：promptCoveredMs、clampDurationSec、fitDurationSec、speechSeconds。
- **规模**：约 83 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/autoJob.js`、`project-sub/cartoon-sub/backend/app/service/draft.js`、`project-sub/cartoon-sub/backend/app/service/fullAuto.js`、`project-sub/cartoon-sub/backend/app/service/generate.js`、`project-sub/cartoon-sub/backend/app/service/project.js`

### `promptSkill.js`

- **路径**：`project-sub/cartoon-sub/backend/app/lib/promptSkill.js`
- **角色**：后端工具库
- **作用**：按视频高密度和首尾帧高密度分别选择 `cartoon-prompt-skill` 或 `cartoon-dense-prompt-skill`。旧的 `dense_prompt` 在新字段缺失时仍表示两项都开。
- **规模**：约 52 行
- **导出**：`densePromptOn`、`denseVideoOn`、`denseFrameOn`、`promptSkillOf`、`denseColumns`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/draft.js`、`project-sub/cartoon-sub/backend/app/service/fullAuto.js`

### `promptText.js`

- **路径**：`project-sub/cartoon-sub/backend/app/lib/promptText.js`
- **角色**：后端工具库
- **作用**：去掉重复风格段和后期备注，得到可提交提示词。
- **规模**：约 16 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/draft.js`、`project-sub/cartoon-sub/backend/app/service/project.js`

### `rebasePlan.js`

- **路径**：`project-sub/cartoon-sub/backend/app/lib/rebasePlan.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：sameBody、keepsProductionText、withOverride。
- **规模**：约 30 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/project.js`、`project-sub/cartoon-sub/backend/scripts/rebase-plan-check.js`

### `reportAudit.js`

- **路径**：`project-sub/cartoon-sub/backend/app/lib/reportAudit.js`
- **角色**：后端工具库
- **作用**：向 ops-sub 写审计。
- **规模**：约 29 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/edit_export.js`、`project-sub/cartoon-sub/backend/app/service/generate.js`、`project-sub/cartoon-sub/backend/app/service/project.js`、`project-sub/cartoon-sub/backend/app/service/review.js`、`project-sub/cartoon-sub/backend/app/service/skillSuggest.js`

### `rosterNames.js`

- **路径**：`project-sub/cartoon-sub/backend/app/lib/rosterNames.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：characterTag、sceneHeading、placeTag、normalizeScript。
- **规模**：约 84 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/lib/shotAssets.js`、`project-sub/cartoon-sub/backend/app/service/draft.js`、`project-sub/cartoon-sub/backend/app/service/project.js`

### `sceneSpace.js`

- **路径**：`project-sub/cartoon-sub/backend/app/lib/sceneSpace.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：assetLook、sceneSubmitText、assetSubmitText、scenePromptText、assetPromptText、sceneSpaceText、matchSceneAssets、assertSceneParent。
- **规模**：约 104 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/draft.js`、`project-sub/cartoon-sub/backend/app/service/generate.js`、`project-sub/cartoon-sub/backend/app/service/library.js`、`project-sub/cartoon-sub/backend/app/service/project.js`、`project-sub/cartoon-sub/backend/app/service/refmod.js`

### `schemaSync.js`

- **路径**：`project-sub/cartoon-sub/backend/app/lib/schemaSync.js`
- **角色**：后端工具库
- **作用**：启动时执行 init.sql/migrations，并对齐 ORM 与库表。
- **规模**：约 96 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app.js`

### `scriptGate.js`

- **路径**：`project-sub/cartoon-sub/backend/app/lib/scriptGate.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：extractQuotes、lookIssues、splitEmbeddedScenes、settleScript。
- **规模**：约 325 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/customNode.js`、`project-sub/cartoon-sub/backend/app/service/draft.js`、`project-sub/cartoon-sub/backend/app/service/fullAuto.js`、`project-sub/cartoon-sub/backend/app/service/project.js`

### `shotAssets.js`

- **路径**：`project-sub/cartoon-sub/backend/app/lib/shotAssets.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：catalogOf、findMentions、shotText、auditShot、mentionedAssetIds。
- **规模**：约 130 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/rosterNames.js`、`project-sub/cartoon-sub/backend/app/lib/assetProfile.js`
- **被引用**：`project-sub/cartoon-sub/backend/app/service/draft.js`、`project-sub/cartoon-sub/backend/app/service/fullAuto.js`、`project-sub/cartoon-sub/backend/app/service/project.js`、`project-sub/cartoon-sub/backend/app/service/refmod.js`

### `shotList.js`

- **路径**：`project-sub/cartoon-sub/backend/app/lib/shotList.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：listOrder、neighborWhere、neighborOrder、compareShots。
- **规模**：约 39 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/autoJob.js`、`project-sub/cartoon-sub/backend/app/service/capture.js`、`project-sub/cartoon-sub/backend/app/service/delivery.js`、`project-sub/cartoon-sub/backend/app/service/draft.js`、`project-sub/cartoon-sub/backend/app/service/edit.js`、`project-sub/cartoon-sub/backend/app/service/fullAuto.js`、`project-sub/cartoon-sub/backend/app/service/generate.js`、`project-sub/cartoon-sub/backend/app/service/project.js`、`project-sub/cartoon-sub/backend/app/service/skillSuggest.js`

### `sourceExcerpt.js`

- **路径**：`project-sub/cartoon-sub/backend/app/lib/sourceExcerpt.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：chapterParagraphs、excerptFromIndexes、matchExcerpt、resolveExcerpt。
- **规模**：约 106 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/draft.js`、`project-sub/cartoon-sub/backend/app/service/project.js`

### `storyCoverage.js`

- **路径**：`project-sub/cartoon-sub/backend/app/lib/storyCoverage.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：minStoryUnits、normalizeOmissions、sceneNumbersIn、uncoveredScenes、quotedLines、uncoveredParagraphs、skipExcuse。
- **规模**：约 148 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/draft.js`

### `streamFile.js`

- **路径**：`project-sub/cartoon-sub/backend/app/lib/streamFile.js`
- **角色**：后端工具库
- **作用**：按 Range 流式输出视频文件。
- **规模**：约 50 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/edit.js`

### `topics.js`

- **路径**：`project-sub/cartoon-sub/backend/app/lib/topics.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：TOPIC_OPTIONS、applyTopicOptions、topicList、topicsOf、topicPatch、topicAllowed。
- **规模**：约 77 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/lib/cartoonMeta.js`、`project-sub/cartoon-sub/backend/app/lib/productionInput.js`、`project-sub/cartoon-sub/backend/app/model/project.js`、`project-sub/cartoon-sub/backend/app/service/draft.js`、`project-sub/cartoon-sub/backend/app/service/enumCatalog.js`、`project-sub/cartoon-sub/backend/app/service/fullAuto.js`、`project-sub/cartoon-sub/backend/app/service/project.js`

### `usageSummary.js`

- **路径**：`project-sub/cartoon-sub/backend/app/lib/usageSummary.js`
- **角色**：后端工具库
- **作用**：向运维平台读取项目用量摘要。
- **规模**：约 26 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/generate.js`

### `videoFace.js`

- **路径**：`project-sub/cartoon-sub/backend/app/lib/videoFace.js`
- **角色**：后端工具库
- **作用**：在视频解码后按开关插入 MiniMax 修脸节点。
- **规模**：约 145 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/generate.js`

### `videoTemplates.js`

- **路径**：`project-sub/cartoon-sub/backend/app/lib/videoTemplates.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：listVideoTemplates、videoTemplateDraft、templateGaps。
- **规模**：约 283 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/controller/project.js`、`project-sub/cartoon-sub/backend/app/service/project.js`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
