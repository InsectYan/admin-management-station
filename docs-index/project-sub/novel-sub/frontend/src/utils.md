# project-sub/novel-sub/frontend/src/utils

> 知识库索引。源码路径：`project-sub/novel-sub/frontend/src/utils/`

## 目录职责

目录 project-sub/novel-sub/frontend/src/utils

上级索引：[project-sub/novel-sub/frontend/src](../src.md)

## 本目录文件

### `aiApplyPatch.js`

- **路径**：`project-sub/novel-sub/frontend/src/utils/aiApplyPatch.js`
- **角色**：源文件
- **作用**：源文件：aiApplyPatch.js
- **规模**：约 282 行
- **导出**：`applyBasicPatch`、`applyWorldPatch`、`applyCharacterPatch`、`applyFactionPatch`、`applyOutlinePatch`、`flattenOutlineTitles`、`applyChaptersPatch`
- **引用了**：`project-sub/novel-sub/frontend/src/utils/novelCreateSchema.js`
- **被引用**：`project-sub/novel-sub/frontend/src/components/novel/NovelEditDialog.vue`、`project-sub/novel-sub/frontend/src/composables/useNovelCreateWizard.js`、`project-sub/novel-sub/frontend/src/views/NovelCreatePage.vue`

### `aiBoundContext.js`

- **路径**：`project-sub/novel-sub/frontend/src/utils/aiBoundContext.js`
- **角色**：源文件
- **作用**：源文件：aiBoundContext.js
- **规模**：约 57 行
- **导出**：`basicContextForAgent`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/frontend/src/views/NovelCreatePage.vue`

### `aiChatDisplay.js`

- **路径**：`project-sub/novel-sub/frontend/src/utils/aiChatDisplay.js`
- **角色**：源文件
- **作用**：源文件：aiChatDisplay.js
- **规模**：约 159 行
- **导出**：`collectContextLabels`、`thinkingContextLabels`、`localizeThinking`、`formatPatchPreview`、`displayAssistantBody`
- **引用了**：`project-sub/novel-sub/frontend/src/utils/aiReplyText.js`
- **被引用**：`project-sub/novel-sub/frontend/src/components/novel/ai/AiChatThread.vue`、`project-sub/novel-sub/frontend/src/components/novel/ai/AiFormDock.vue`、`project-sub/novel-sub/frontend/src/composables/useAiDock.js`

### `aiDispatchNav.js`

- **路径**：`project-sub/novel-sub/frontend/src/utils/aiDispatchNav.js`
- **角色**：源文件
- **作用**：源文件：aiDispatchNav.js
- **规模**：约 28 行
- **导出**：`routeAfterDispatch`
- **引用了**：`project-sub/novel-sub/frontend/src/utils/novelDetail.js`
- **被引用**：`project-sub/novel-sub/frontend/src/components/novel/ai/AiOpenBookDialog.vue`、`project-sub/novel-sub/frontend/src/views/NovelCreatePage.vue`

### `aiReplyText.js`

- **路径**：`project-sub/novel-sub/frontend/src/utils/aiReplyText.js`
- **角色**：源文件
- **作用**：Skill / Loop 经常把整段 JSON 信封当正文。聊天只展示给人看的 reply / thinking。 | /
- **规模**：约 193 行
- **导出**：`extractJsonStringField`、`salvagePatchFromContent`、`peelSkillEnvelope`、`displayMessageContent`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/frontend/src/components/novel/ai/AiChatThread.vue`、`project-sub/novel-sub/frontend/src/composables/useAiDock.js`、`project-sub/novel-sub/frontend/src/utils/aiChatDisplay.js`

### `aiScenes.js`

- **路径**：`project-sub/novel-sub/frontend/src/utils/aiScenes.js`
- **角色**：源文件
- **作用**：源文件：aiScenes.js
- **规模**：约 517 行
- **导出**：`BASIC_AI_SCENES`、`WORLD_AI_SCENES`、`buildFactionScenes`、`CHARACTER_FIELD_KEYS`、`buildCharacterScenes`、`STYLE_AI_SCENES`、`PLOTLINE_AI_SCENES`、`SCRIPT_AI_SCENES`、`INTENT_AI_SCENES`、`OUTLINE_AI_SCENES`、`CONTENT_AI_SCENES`、`CHAPTER_AI_SCENES`、`ORCHESTRATE_AI_SCENES`、`decoratePlanScenes`、`isSelectableScene`、`collectPaths`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/frontend/src/components/novel/NovelEditDialog.vue`、`project-sub/novel-sub/frontend/src/components/novel/ai/AiFormDock.vue`、`project-sub/novel-sub/frontend/src/components/novel/ai/AiOpenBookDialog.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/DetailChapterStudio.vue`、`project-sub/novel-sub/frontend/src/composables/useAiDock.js`、`project-sub/novel-sub/frontend/src/views/NovelCreatePage.vue`

### `aiSettingAutorun.js`

- **路径**：`project-sub/novel-sub/frontend/src/utils/aiSettingAutorun.js`
- **角色**：源文件
- **作用**：源文件：aiSettingAutorun.js
- **规模**：约 12 行
- **导出**：`SETTING_FEATURE_LABELS`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/frontend/src/composables/useNovelCreateWizard.js`

### `chapterTree.js`

- **路径**：`project-sub/novel-sub/frontend/src/utils/chapterTree.js`
- **角色**：源文件
- **作用**：源文件：chapterTree.js
- **规模**：约 90 行
- **导出**：`sortedChapters`、`matchChapterToOutline`、`buildChapterTree`、`firstChapterId`、`firstEmptyChapterId`、`hasChapters`、`neighborChapters`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/frontend/src/components/novel/detail/DetailChapterStudio.vue`、`project-sub/novel-sub/frontend/src/composables/useNovelCreateWizard.js`、`project-sub/novel-sub/frontend/src/views/NovelListPage.vue`

### `countBodyWords.js`

- **路径**：`project-sub/novel-sub/frontend/src/utils/countBodyWords.js`
- **角色**：源文件
- **作用**：与 BFF `NovelService.countBodyWords` 同一套：汉字计字 + 其余按空白分词。
- **规模**：约 12 行
- **导出**：`countBodyWords`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/frontend/src/components/novel/detail/DetailChapterStudio.vue`

### `formatDateTime.js`

- **路径**：`project-sub/novel-sub/frontend/src/utils/formatDateTime.js`
- **角色**：源文件
- **作用**：源文件：formatDateTime.js
- **规模**：约 50 行
- **导出**：`formatDateTime`、`formatLooseDate`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/frontend/src/components/novel/NovelDetailDrawer.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/DetailBasicInfo.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/DetailWorldSetting.vue`、`project-sub/novel-sub/frontend/src/composables/useNovelDetail.js`、`project-sub/novel-sub/frontend/src/views/NovelListPage.vue`

### `llmProfileSession.js`

- **路径**：`project-sub/novel-sub/frontend/src/utils/llmProfileSession.js`
- **角色**：源文件
- **作用**：与主应用 menu-master 侧栏键名一致
- **规模**：约 33 行
- **导出**：`LLM_PROFILE_ID_KEY`、`LLM_MAX_TOKENS_KEY`、`getLlmProfileId`、`getLlmMaxTokens`、`withLlmSession`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/frontend/src/services/aiService.js`、`project-sub/novel-sub/frontend/src/services/novelService.js`

### `mediaProfileSession.js`

- **路径**：`project-sub/novel-sub/frontend/src/utils/mediaProfileSession.js`
- **角色**：源文件
- **作用**：与主应用 menu-master/frontend/src/composables/useMediaProfile.js 键名一致
- **规模**：约 16 行
- **导出**：`MEDIA_PROFILE_ID_KEY`、`getMediaProfileId`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `novelCreateSchema.js`

- **路径**：`project-sub/novel-sub/frontend/src/utils/novelCreateSchema.js`
- **角色**：源文件
- **作用**：源文件：novelCreateSchema.js
- **规模**：约 375 行
- **导出**：`WIZARD_STEPS`、`wizardStepOf`、`WIZARD_STEP_MAX`、`createBasicInfoForm`、`coverImagesFromNovel`、`coverImagesFromForm`、`parseTargetAudience`、`novelToBasicForm`、`basicFormToPayload`、`validateBasicStep`、`createUid`、`createWorldForm`、`createTimelineNode`、`createCharacter`、`createCharacterEdge`、`CHARACTER_RELATION_OPTIONS`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/frontend/src/components/novel/AnomalyFixPanel.vue`、`project-sub/novel-sub/frontend/src/components/novel/NovelEditDialog.vue`、`project-sub/novel-sub/frontend/src/components/novel/create/ChapterTagList.vue`、`project-sub/novel-sub/frontend/src/components/novel/create/CharacterCard.vue`、`project-sub/novel-sub/frontend/src/components/novel/create/CharacterLibrary.vue`、`project-sub/novel-sub/frontend/src/components/novel/create/CharacterRelationGraph.vue`、`project-sub/novel-sub/frontend/src/components/novel/create/FactionCard.vue`、`project-sub/novel-sub/frontend/src/components/novel/create/OutlineTree.vue`、`project-sub/novel-sub/frontend/src/components/novel/create/StepFactions.vue`、`project-sub/novel-sub/frontend/src/components/novel/create/StepWorldSetting.vue`、`project-sub/novel-sub/frontend/src/components/novel/create/WorldTimeline.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/DetailOutline.vue`、…共 19 项

### `novelDetail.js`

- **路径**：`project-sub/novel-sub/frontend/src/utils/novelDetail.js`
- **角色**：源文件
- **作用**：源文件：novelDetail.js
- **规模**：约 164 行
- **导出**：`DETAIL_SETTING_TABS`、`DETAIL_STUDIO_TAB`、`DETAIL_READER_TAB`、`DETAIL_PACKAGE_TAB`、`DETAIL_TEAM_TAB`、`DETAIL_RECORD_TAB`、`STUDIO_TAB`、`READER_TAB`、`DETAIL_TABS`、`DETAIL_TAB_MAX`、`SUMMARY_PREVIEW_LEN`、`roleLabel`、`factionLabel`、`factionKindLabel`、`factionAlignmentLabel`、`roleTagType`
- **引用了**：`project-sub/novel-sub/frontend/src/utils/novelMeta.js`、`project-sub/novel-sub/frontend/src/utils/novelCreateSchema.js`
- **被引用**：`project-sub/novel-sub/frontend/src/components/novel/AnomalyFixPanel.vue`、`project-sub/novel-sub/frontend/src/components/novel/ai/AiOpenBookDialog.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/DetailBasicInfo.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/DetailChapterStudio.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/DetailCharacters.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/DetailContentOrg.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/DetailFactions.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/DetailWorldSetting.vue`、`project-sub/novel-sub/frontend/src/composables/useNovelCreateWizard.js`、`project-sub/novel-sub/frontend/src/composables/useNovelDetail.js`、`project-sub/novel-sub/frontend/src/utils/aiDispatchNav.js`、`project-sub/novel-sub/frontend/src/views/AnomalyDetailPage.vue`、…共 14 项

### `novelExport.js`

- **路径**：`project-sub/novel-sub/frontend/src/utils/novelExport.js`
- **角色**：源文件
- **作用**：源文件：novelExport.js
- **规模**：约 69 行
- **导出**：`readerToMarkdown`、`downloadText`、`exportReader`、`exportPlain`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/frontend/src/components/novel/detail/DetailStoryPackages.vue`、`project-sub/novel-sub/frontend/src/views/NovelDetailPage.vue`

### `novelMeta.js`

- **路径**：`project-sub/novel-sub/frontend/src/utils/novelMeta.js`
- **角色**：源文件
- **作用**：源文件：novelMeta.js
- **规模**：约 65 行
- **导出**：`GENRE_OPTIONS`、`NOVEL_TYPE_OPTIONS`、`PROGRESS_OPTIONS`、`SOURCE_KIND_OPTIONS`、`sourceKindLabel`、`TARGET_AUDIENCE_OPTIONS`、`UPDATE_CADENCE_OPTIONS`、`GENRE_TAG_TYPE`、`progressLabel`、`coverFallback`、`TABLE_COLUMNS`、`formatGenreLabel`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/frontend/src/components/novel/NovelDetailDrawer.vue`、`project-sub/novel-sub/frontend/src/components/novel/NovelEditDialog.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/DetailBasicInfo.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/NovelDetailShell.vue`、`project-sub/novel-sub/frontend/src/utils/novelDetail.js`、`project-sub/novel-sub/frontend/src/views/NovelListPage.vue`

### `novelQa.js`

- **路径**：`project-sub/novel-sub/frontend/src/utils/novelQa.js`
- **角色**：源文件
- **作用**：源文件：novelQa.js
- **规模**：约 38 行
- **导出**：`QA_MODULE_META`、`healthStatusLabel`、`healthTagType`、`moduleStatusIcon`、`severityTagType`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/frontend/src/views/NovelListPage.vue`、`project-sub/novel-sub/frontend/src/views/NovelQaPage.vue`

### `tableBulkDelete.js`

- **路径**：`project-sub/novel-sub/frontend/src/utils/tableBulkDelete.js`
- **角色**：源文件
- **作用**：源文件：tableBulkDelete.js
- **规模**：约 22 行
- **导出**：`confirmBulkDelete`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/frontend/src/components/novel/detail/DetailIntentShots.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/DetailPlotlines.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/DetailScripts.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/DetailStoryPackages.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/DetailTeam.vue`、`project-sub/novel-sub/frontend/src/views/NovelListPage.vue`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
