import { computed, nextTick, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { request, resolveApiBase } from '../../services/apiConfig.js';
import { clearLlmPin, pinLlmSession } from '../../utils/llmProfileSession.js';
import { isLocalType, supportsAv, TOPIC_OPTIONS, topicsOfProject } from '../../lib/contentTypes.js';
import { h3ImageSizeOptions } from '../../lib/h3ImageSize.js';
import { imageGalleryCap } from '../../lib/galleryRefs.js';
import { durationLimitsOf, fitDurationSec, promptCoveredMs } from '../../lib/promptDuration.js';

export function installProjectDetailPart3(box) {
  const { projectKey, projectForm, isLocal, detail, load, pullingAll, packageVersion, packageDesk, chapterId, pullLabel, promoteShotId, pinnedSentence, promoteMatched, promoteBefore, promoteDialogue, promoteAfter, promoteVisible, body, chapterTitle, selectedImportKey, rosterKind, rosterForm, rosterOpen, activeScriptData, scriptPlaces, step, scriptDraft, bulkMedia, bulkWorkflowId, scriptEditOpen, workflowChoices, selectedScriptImport, scriptSaving, fillProject, loadScriptSnapshot, scriptBoardItems, embedded, route, router, frameBoardWorkflows, frameBoardWorkflowId, frameBoardWidth, frameBoardHeight, lockJob, autoModeId, watchLiveShots, pullSliceLog, isStop, unlockJob, emit } = box;
  async function saveProject() {
    try {
      await request(`/projects/${projectKey()}`, {
        method: 'put',
        data: {
          name: projectForm.name,
          source_novel_id: isLocal.value ? null : (projectForm.source_novel_id || null),
          visual_style: projectForm.visual_style || '',
          style_layers: projectForm.style_layers || {},
          topics: supportsAv(detail.value?.project?.content_type) ? projectForm.topics : [],
          era_note: projectForm.era_note || '',
        },
      });
      await load();
      emit('saved');
      ElMessage.success('已保存');
    } catch (err) {
      ElMessage.error(err.message);
    }
  }
  async function pullAll() {
    if (!projectForm.source_novel_id || pullingAll.value) return;
    try {
      await ElMessageBox.confirm(
        '把这本小说已有的章节全部加为快照。已经在列表里的章节会跳过，不会覆盖。',
        '一键添加快照',
        { confirmButtonText: '添加', cancelButtonText: '取消' },
      );
    } catch {
      return;
    }
    pullingAll.value = true;
    try {
      const data = { novel_id: projectForm.source_novel_id };
      if (packageVersion.value && packageDesk.value?.package_id) {
        data.package_id = packageDesk.value.package_id;
        data.version = packageVersion.value;
      }
      const result = await request(`/projects/${projectKey()}/imports/from-novel-all`, {
        method: 'post',
        timeout: 600000,
        data,
      });
      await load();
      const added = Number(result?.added) || 0;
      const skipped = Number(result?.skipped) || 0;
      const empty = Number(result?.empty) || 0;
      const parts = [ `添加 ${added} 章` ];
      if (skipped) parts.push(`已有 ${skipped} 章跳过`);
      if (empty) parts.push(`${empty} 章没有正文`);
      ElMessage.success(parts.join('，'));
    } catch (err) {
      ElMessage.error(err.message || '没有添加');
    } finally {
      pullingAll.value = false;
    }
  }
  async function pull() {
    try {
      const data = { novel_id: projectForm.source_novel_id, chapter_id: chapterId.value };
      if (packageVersion.value && packageDesk.value?.package_id) {
        data.package_id = packageDesk.value.package_id;
        data.version = packageVersion.value;
      }
      const updating = pullLabel.value === '更新到此版本';
      const result = updating
        ? await request(`/projects/${projectKey()}/rebase`, { method: 'post', data: { version: packageVersion.value, chapter_id: chapterId.value } })
        : await request(`/projects/${projectKey()}/imports/from-novel`, { method: 'post', data });
      await load();
      if (result?.unchanged) ElMessage.success(`这一章已经是故事包 v${result.package_version}`);
      else if (result?.preserved_shots) ElMessage.success(`已更新到 v${result.package_version}，${result.preserved_shots} 条已改过的台词或描述保持原样`);
      else if (result?.updated) ElMessage.success(`已更新到 v${result.package_version}`);
      else ElMessage.success(data.package_id ? '已按故事包版本拉取' : '已拉取章节');
    } catch (err) {
      ElMessage.error(err.message);
    }
  }
  async function openPromote(row) {
    promoteShotId.value = row.id;
    let chapterBody = '';
    if (row?.import_id) {
      try {
        const chapter = await request(`/projects/${projectKey()}/imports/${row.import_id}`);
        chapterBody = String(chapter?.body || '');
      } catch {
        chapterBody = '';
      }
    }
    const source = pinnedSentence(row, chapterBody);
    promoteMatched.value = Boolean(source);
    promoteBefore.value = source;
    promoteDialogue.value = row.dialogue || '';
    promoteAfter.value = row.dialogue || '';
    promoteVisible.value = true;
  }
  async function submitPromote() {
    try {
      await request(`/shots/${promoteShotId.value}/promote`, {
        method: 'post',
        data: { before: promoteBefore.value, after: promoteAfter.value },
      });
      promoteVisible.value = false;
      ElMessage.success('已提交到叙事工作台，等待作者应用');
    } catch (err) {
      ElMessage.error(err.message);
    }
  }
  async function saveImport() {
    if (!body.value.trim()) {
      ElMessage.warning('请填写正文');
      return;
    }
    await request(`/projects/${projectKey()}/imports`, {
      method: 'post',
      data: {
        chapter_title: chapterTitle.value,
        body: body.value,
        source_novel_id: projectForm.source_novel_id || null,
      },
    });
    body.value = '';
    await load();
  }
  async function removeSnapshot(item) {
    try {
      await ElMessageBox.confirm(
        '删除快照会同时删除其关联的全部分镜、提示词与产物，且不可恢复。',
        '删除快照',
        { type: 'warning', confirmButtonText: '删除', cancelButtonText: '取消' },
      );
    } catch {
      return;
    }
    try {
      await request(`/projects/${projectKey()}/imports/${item.id}`, { method: 'delete' });
      selectedImportKey.value = '';
      await load();
      ElMessage.success('已删除快照及关联镜头');
    } catch (err) {
      ElMessage.error(err.message);
    }
  }
  function sceneNumber(row) {
    const stored = Number(row?.scene_index);
    if (Number.isInteger(stored) && stored > 0) return stored;
    const matched = String(row?.description || '').match(/第\s*(\d+)\s*场/);
    return matched ? Number(matched[1]) : 0;
  }
  const SCENE_PURPOSES = [ '推进剧情', '揭示人物', '制造冲突', '埋设伏笔', '释放信息' ];
  function scenePurposes(row, script) {
    const scenes = Array.isArray(script?.scenes) ? script.scenes : [];
    const index = sceneNumber(row);
    const purpose = index ? scenes[index - 1]?.purpose : '';
    const text = Array.isArray(purpose) ? purpose.join('、') : String(purpose || '');
    return SCENE_PURPOSES.filter(name => text.includes(name));
  }
  function linkedAssetMarks(row) {
    return (row?.asset_marks || []).filter(item => item?.state !== 'miss' && item?.name);
  }
  function sceneCell(row, script) {
    const scenes = Array.isArray(script?.scenes) ? script.scenes : [];
    const index = sceneNumber(row);
    const title = index ? String(scenes[index - 1]?.title || '').trim() : '';
    if (index && title) return `第${index}场 · ${title}`;
    if (index) return `第${index}场`;
    return String(row?.scene_label || '').trim() || '—';
  }
  function fittedShotSeconds(row) {
    const coveredMs = promptCoveredMs(row?.prompt?.positive_zh);
    const covered = coveredMs ? coveredMs / 1000 : 0;
    const stored = Number(row?.duration_ms) > 0 ? Number(row.duration_ms) / 1000 : 0;
    const proposed = covered || stored;
    if (!proposed) return 0;
    return fitDurationSec(proposed, row?.dialogue, proposed, durationLimitsOf(row));
  }
  function promptModelText(row, key) {
    return String(row?.prompt?.[key] || '').trim() || '未记';
  }
  function shotDurationLabel(row, withUnit) {
    const sec = fittedShotSeconds(row);
    if (!sec) return '—';
    return withUnit ? `${sec}s` : String(sec);
  }
  function shotDurationSeed(row) {
    const sec = fittedShotSeconds(row);
    return sec > 0 ? sec : undefined;
  }
  function shotSizeText(row) {
    const sizes = Array.isArray(row.shot_sizes) && row.shot_sizes.length
      ? row.shot_sizes
      : String(row.shot_size || '').split(/[,，、|/]+/).map(item => item.trim()).filter(Boolean);
    return sizes.length ? sizes.join('、') : '—';
  }
  function cameraMoveText(row) {
    const moves = Array.isArray(row.camera_moves) && row.camera_moves.length
      ? row.camera_moves
      : String(row.camera_move || '').split(/[,，、|/]+/).map(item => item.trim()).filter(Boolean);
    return moves.length ? moves.join('、') : '—';
  }
  function cameraMovesOf(row) {
    if (Array.isArray(row?.camera_moves) && row.camera_moves.length) return row.camera_moves;
    return String(row?.camera_move || '').split(/[,，、|/]+/).map(item => item.trim()).filter(Boolean);
  }
  function ensureShotSizes(row) {
    if (!row) return [ '中景' ];
    if (Array.isArray(row.shot_sizes) && row.shot_sizes.length) return row.shot_sizes;
    const text = String(row.shot_size || '').trim();
    const list = text ? text.split(/[,，、|/]+/).map(item => item.trim()).filter(Boolean) : [];
    row.shot_sizes = list.length ? list : [ '中景' ];
    return row.shot_sizes;
  }
  function openRoster(kind) {
    rosterKind.value = kind;
    rosterForm.name = '';
    rosterForm.detail = '';
    rosterOpen.value = true;
  }
  function rosterPayload() {
    return {
      characters: (activeScriptData.value?.characters || []).map(item => ({
        name: item.name,
        look: item.look || '',
        stage_note: String(item.stage_note || '').trim(),
      })),
      places: scriptPlaces.value.map(item => ({
        name: item.name,
        note: item.note || '',
        stage_note: String(item.stage_note || '').trim(),
      })),
    };
  }
  const carryOpen = ref(false);
  const carryShot = ref(null);
  const carryAt = ref(0);
  const carryList = computed(() => carryShot.value?.carry_frames || []);
  const carryFrame = computed(() => carryList.value[carryAt.value] || null);
  const carryTitle = computed(() => (carryFrame.value ? `上镜尾帧 · 第 ${carryFrame.value.index + 1} 条` : '上镜尾帧'));
  function carrySrc(row, frame) {
    return `${resolveApiBase()}/projects/${projectKey()}/shots/${row.id}/frame/carry-${frame.index}?v=${frame.mtime || frame.index}`;
  }
  function carryBox(frame) {
    const width = Number(frame?.width) || 0;
    const height = Number(frame?.height) || 0;
    const long = 96;
    if (!width || !height) return { height: `${long}px`, width: 'auto' };
    if (height >= width) return { height: `${long}px`, width: `${Math.max(36, Math.round(long * width / height))}px` };
    return { width: `${long}px`, height: `${Math.max(36, Math.round(long * height / width))}px` };
  }
  function openCarry(row, index) {
    const list = row.carry_frames || [];
    const at = list.findIndex(item => item.index === index);
    carryShot.value = row;
    carryAt.value = at >= 0 ? at : 0;
    carryOpen.value = true;
  }
  function stepCarry(step) {
    const next = carryAt.value + step;
    if (next < 0 || next >= carryList.value.length) return;
    carryAt.value = next;
  }
  function frameSrc(row, which) {
    const stored = which === 'manual' ? row.manual_frame_path : row.first_frame_path;
    if (!stored) return '';
    const version = which === 'manual' ? row.manual_frame_mtime : row.first_frame_mtime;
    return `${resolveApiBase()}/projects/${projectKey()}/shots/${row.id}/frame/${which}?v=${version || encodeURIComponent(stored)}`;
  }
  function frameBox(row, which) {
    const width = Number(which === 'end' ? row.end_frame_width : (which === 'manual' ? row.manual_frame_width : row.first_frame_width)) || 0;
    const height = Number(which === 'end' ? row.end_frame_height : (which === 'manual' ? row.manual_frame_height : row.first_frame_height)) || 0;
    const long = 96;
    if (!width || !height) return { height: `${long}px`, width: 'auto' };
    if (height >= width) return { height: `${long}px`, width: `${Math.max(36, Math.round(long * width / height))}px` };
    return { width: `${long}px`, height: `${Math.max(36, Math.round(long * height / width))}px` };
  }
  async function openScriptEdit() {
    const data = activeScriptData.value || {};
    scriptDraft.characters = (data.characters || []).map(item => ({
      name: item.name,
      look: item.look || '',
      stage_note: String(item.stage_note || ''),
    }));
    scriptDraft.places = scriptPlaces.value.map(item => ({
      name: item.name,
      note: item.note || '',
      stage_note: String(item.stage_note || ''),
    }));
    bulkMedia.value = 'video';
    bulkWorkflowId.value = null;
    scriptEditOpen.value = true;
    if (workflowChoices.value.length) return;
    try {
      const inputs = await request('/generate-inputs');
      workflowChoices.value = inputs?.workflows || [];
    } catch (err) {
      ElMessage.error(err.message || '工作流没有加载出来');
    }
  }
  function applyMessage(reset, applied) {
    const notes = Number(applied?.notes) || 0;
    const workflows = Number(applied?.workflows) || 0;
    const label = applied?.media === 'image' ? '生图工作流' : '生视频工作流';
    if (reset) {
      const parts = [ `说明写入 ${notes} 条镜头` ];
      if (applied?.media) parts.push(workflows ? `${label}改了 ${workflows} 条` : `${label}没有需要改的镜头`);
      return `已重置。${parts.join('，')}`;
    }
    if (!notes && !workflows) return '已保存。镜头里已有内容的字段没有改动';
    const parts = [];
    if (notes) parts.push(`${notes} 条镜头补上了说明`);
    if (workflows) parts.push(`${workflows} 条镜头补上了${applied?.media ? label : '工作流'}`);
    return `已保存。${parts.join('，')}`;
  }
  async function saveScriptEdit(mode) {
    const reset = mode === 'reset';
    const chapter = selectedScriptImport.value;
    const id = projectKey();
    if (!chapter?.id || !id) return;
    if (reset) {
      try {
        await ElMessageBox.confirm(
          '这一剧本下每个镜头的说明会改成当前表单。选了生图工作流，就改每镜的生图工作流；选了生视频工作流，就改每镜的生视频工作流。生图不会改生视频工作流。',
          '重置镜头',
          { type: 'warning', confirmButtonText: '重置', cancelButtonText: '取消' },
        );
      } catch {
        return;
      }
    }
    scriptSaving.value = true;
    try {
      await writeRoster(scriptDraft.characters, scriptDraft.places, false);
      const applied = await request(`/projects/${id}/imports/${chapter.id}/shots/apply`, {
        method: 'post',
        data: {
          mode: reset ? 'reset' : 'fill',
          characters: scriptDraft.characters,
          places: scriptDraft.places,
          ...(bulkWorkflowId.value ? { media: bulkMedia.value, workflow_id: bulkWorkflowId.value } : {}),
        },
      });
      await load();
      ElMessage.success(applyMessage(reset, applied));
      bulkWorkflowId.value = null;
      scriptEditOpen.value = false;
    } catch (err) {
      ElMessage.error(err.message || '没有保存');
    } finally {
      scriptSaving.value = false;
    }
  }
  async function writeRoster(characters, places, ensure) {
    const chapter = selectedScriptImport.value;
    if (!chapter?.id) return;
    detail.value = await request(`/projects/${projectKey()}/imports/${chapter.id}/roster`, {
      method: 'put',
      data: { characters, places, ensure_assets: ensure },
    });
    fillProject();
    await loadScriptSnapshot(chapter.id);
  }
  async function submitRoster() {
    const name = rosterForm.name.trim();
    if (!name) {
      ElMessage.warning(rosterKind.value === 'character' ? '请填写人物名称' : '请填写场景名称');
      return;
    }
    const payload = rosterPayload();
    const characters = payload.characters;
    const places = payload.places;
    if (rosterKind.value === 'character') characters.push({ name, look: rosterForm.detail.trim() });
    else places.push({ name, note: rosterForm.detail.trim() });
    try {
      await writeRoster(characters, places, true);
      rosterOpen.value = false;
      ElMessage.success('已写入');
    } catch (err) {
      ElMessage.error(err.message);
    }
  }
  async function ensureRosterAssets() {
    try {
      const payload = rosterPayload();
      await writeRoster(payload.characters, payload.places, true);
      ElMessage.success('已补齐资产');
    } catch (err) {
      ElMessage.error(err.message);
    }
  }
  function openScriptPage(item) {
    const id = String(item?.id || '');
    const entering = step.value !== 3;
    if (id) selectedImportKey.value = id;
    step.value = 3;
    if (!entering) loadScriptSnapshot(id || scriptBoardItems.value[0]?.key);
    if (embedded.value && String(route.query.node || '') !== 'script') {
      router.replace({ query: { ...route.query, node: 'script' } });
    }
  }
  function goSnapshotPage() {
    step.value = 2;
    if (embedded.value && String(route.query.node || '') !== 'script') {
      router.replace({ query: { ...route.query, node: 'script' } });
    }
  }
  function goShotsPage() {
    if (selectedScriptImport.value) selectedImportKey.value = String(selectedScriptImport.value.id);
    step.value = 4;
    if (embedded.value && String(route.query.node || '') !== 'storyboard') {
      router.replace({ query: { ...route.query, node: 'storyboard' } });
    }
  }
  async function removeShot(row) {
    try {
      await ElMessageBox.confirm(
        '删除这条镜头？提示词、资产绑定、配音和产物会一起删除。',
        '删除镜头',
        { type: 'warning', confirmButtonText: '删除', cancelButtonText: '取消' },
      );
    } catch {
      return;
    }
    try {
      await request(`/shots/${row.id}`, { method: 'delete' });
      await load();
      ElMessage.success('已删除镜头');
    } catch (err) {
      ElMessage.error(err.message);
    }
  }
  const fullAutoOpen = ref(false);
  const fullAutoTarget = ref(null);
  const fullAutoAssetId = ref(null);
  const fullAutoFrameId = ref(null);
  const fullAutoAssetWidth = ref(1024);
  const fullAutoAssetHeight = ref(1024);
  const fullAutoFrameWidth = ref(1024);
  const fullAutoFrameHeight = ref(1024);
  const fullAutoWorkflows = ref([]);
  const fullAutoTextWorkflows = computed(() => fullAutoWorkflows.value.filter(row => !/图生图/.test(row.name || '')));
  const fullAutoEditWorkflows = computed(() => fullAutoWorkflows.value.filter(row => /图生图/.test(row.name || '')));
  function referenceCap(row) {
    return imageGalleryCap(row);
  }
  const fullAutoFrameRefCap = computed(() => referenceCap(fullAutoWorkflows.value.find(item => item.id === fullAutoFrameId.value)));
  const fullAutoLoading = ref(false);
  const fullAutoStarting = ref(false);
  const fullAutoFresh = ref(false);
  const fullAutoVideoCount = ref(1);
  const fullAutoGenerateEnd = ref(true);
  const fullAutoFace = ref(true);
  const fullAutoDenseVideo = ref(false);
  const fullAutoDenseFrame = ref(false);
  const fullAutoVideoMax = ref(15);
  const fullAutoDialogueExtra = ref(5);
  const videoResetOpen = ref(false);
  const videoResetCount = ref(1);
  const videoResetGenerateEnd = ref(true);
  const videoResetFace = ref(true);
  const videoResetFrameId = ref(null);
  const videoResetWorkflows = ref([]);
  const videoResetLoading = ref(false);
  const frameBoardTextWorkflows = computed(() => frameBoardWorkflows.value.filter(row => !/图生图/.test(row.name || '')));
  const frameBoardEditWorkflows = computed(() => frameBoardWorkflows.value.filter(row => /图生图/.test(row.name || '')));
  const frameBoardWorkflow = computed(() => frameBoardWorkflows.value.find(item => item.id === frameBoardWorkflowId.value) || null);
  const frameBoardH3 = computed(() => /minimax/i.test(frameBoardWorkflow.value?.name || ''));
  const frameBoardSizeOptions = computed(() => h3ImageSizeOptions(frameBoardWidth.value, frameBoardHeight.value, /图生图/.test(frameBoardWorkflow.value?.name || '') || (!(Number(frameBoardWidth.value) > 0) && !(Number(frameBoardHeight.value) > 0))));
  const frameBoardSizeChoice = computed({
    get() { return `${Number(frameBoardWidth.value) || 0}x${Number(frameBoardHeight.value) || 0}`; },
    set(value) {
      const found = frameBoardSizeOptions.value.find(item => item.value === value);
      if (!found) return;
      frameBoardWidth.value = found.width;
      frameBoardHeight.value = found.height;
    },
  });
  const videoResetTextWorkflows = computed(() => videoResetWorkflows.value.filter(row => !/图生图/.test(row.name || '')));
  const videoResetEditWorkflows = computed(() => videoResetWorkflows.value.filter(row => /图生图/.test(row.name || '')));
  const allResetFace = ref(true);
  const allResetDenseVideo = ref(false);
  const allResetDenseFrame = ref(false);
  const allResetVideoMax = ref(15);
  const allResetDialogueExtra = ref(5);
  const allResetOpen = ref(false);
  const allResetCount = ref(1);
  const allResetGenerateEnd = ref(true);
  const fullAutoShotCount = computed(() => {
    const id = fullAutoTarget.value?.id;
    if (!id) return 0;
    const summary = (detail.value?.imports || []).find(row => String(row.id) === String(id));
    if (Number.isFinite(Number(summary?.shot_count))) return Number(summary.shot_count);
    return (detail.value?.shots || []).filter(row => String(row.import_id) === String(id)).length;
  });
  function sizeReady(width, height) {
    return Number.isInteger(width) && Number.isInteger(height)
      && width >= 64 && height >= 64 && width <= 2048 && height <= 2048
      && width % 32 === 0 && height % 32 === 0;
  }
  const fullAutoReady = computed(() => Boolean(fullAutoAssetId.value && fullAutoFrameId.value)
    && sizeReady(fullAutoAssetWidth.value, fullAutoAssetHeight.value)
    && sizeReady(fullAutoFrameWidth.value, fullAutoFrameHeight.value)
    && Number.isInteger(fullAutoVideoCount.value) && fullAutoVideoCount.value >= 1 && fullAutoVideoCount.value <= 8);
  function syncFullAutoSize(kind) {
    const id = kind === 'frame' ? fullAutoFrameId.value : fullAutoAssetId.value;
    const row = fullAutoWorkflows.value.find(item => item.id === id);
    const width = Number(row?.width) > 0 ? Number(row.width) : 1024;
    const height = Number(row?.height) > 0 ? Number(row.height) : 1024;
    if (kind === 'frame') {
      fullAutoFrameWidth.value = width;
      fullAutoFrameHeight.value = height;
      return;
    }
    fullAutoAssetWidth.value = width;
    fullAutoAssetHeight.value = height;
  }
  async function runFullAuto(item) {
    fullAutoFresh.value = false;
    fullAutoVideoCount.value = 1;
    fullAutoGenerateEnd.value = true;
    fullAutoDenseVideo.value = false;
    fullAutoDenseFrame.value = false;
    fullAutoVideoMax.value = 15;
    fullAutoDialogueExtra.value = 5;
    fullAutoTarget.value = item;
    fullAutoOpen.value = true;
    if (fullAutoWorkflows.value.length) return;
    fullAutoLoading.value = true;
    try {
      const data = await request('/generate-inputs');
      fullAutoWorkflows.value = (data?.workflows || []).filter(row => row.media === 'image' && !/反推|改图/.test(row.name || ''));
      if (!fullAutoTextWorkflows.value.length && !fullAutoEditWorkflows.value.length) ElMessage.warning('没有可选的生图工作流');
    } catch (err) {
      ElMessage.error(err.message || '没有读到生图工作流');
    } finally {
      fullAutoLoading.value = false;
    }
  }
  async function submitFullAuto() {
    if (!fullAutoReady.value || !fullAutoTarget.value) {
      ElMessage.warning('请选择两条生图工作流，并填写 32 倍数的宽高');
      return;
    }
    fullAutoStarting.value = true;
    try {
      await request(`/projects/${projectKey()}/full-auto`, {
        method: 'post',
        timeout: 120000,
        data: {
          import_id: fullAutoTarget.value.id,
          asset_workflow_id: fullAutoAssetId.value,
          frame_workflow_id: fullAutoFrameId.value,
          asset_width: fullAutoAssetWidth.value,
          asset_height: fullAutoAssetHeight.value,
          frame_width: fullAutoFrameWidth.value,
          frame_height: fullAutoFrameHeight.value,
          fresh: fullAutoFresh.value,
          video_count: fullAutoVideoCount.value,
          generate_end: fullAutoGenerateEnd.value,
          face_refine: fullAutoFace.value,
          dense_video_prompt: fullAutoDenseVideo.value,
          dense_frame_prompt: fullAutoDenseFrame.value,
          dense_prompt: fullAutoDenseVideo.value || fullAutoDenseFrame.value,
          video_max_sec: fullAutoVideoMax.value,
          dialogue_extra_sec: fullAutoDialogueExtra.value,
        },
      });
      fullAutoOpen.value = false;
      ElMessage.success('全流程已在后台开始');
    } catch (err) {
      ElMessage.error(err.message || '没有开始');
    } finally {
      fullAutoStarting.value = false;
    }
  }
  async function runSemiAuto(item) {
    const existingCount = Number(item?.shot_count) || (detail.value?.shots || []).filter(shotRow => String(shotRow.import_id) === String(item.id)).length;
    let replace = false;
    if (existingCount) {
      try {
        await ElMessageBox.confirm(
          `到分镜会重新生成剧本，并替换已有的 ${existingCount} 条分镜。镜头页会一起更新。`,
          '到分镜',
          { type: 'warning', confirmButtonText: '继续', cancelButtonText: '取消' },
        );
        replace = true;
      } catch {
        return;
      }
    }
    const token = lockJob();
    if (!projectKey()) {
      ElMessage.error('项目编号丢了');
      return;
    }
    autoModeId.value = item.id;
    const note = await openFlowNote('storyboard', item.id, '正在生成剧本');
    if (note) pinLlmSession(note);
    try {
      ElMessage.info('正在生成剧本…');
      const data = await request(`/projects/${projectKey()}/imports/${item.id}/draft/script`, {
        method: 'post',
        timeout: 7200000,
      });
      await request(`/projects/${projectKey()}/imports/${item.id}/draft/script/apply`, {
        method: 'post',
        data: { script_data: data.script_data },
      });
      ElMessage.info('剧本已写入，正在拆分分镜…');
      await finishFlowNote(note?.id, 'running', '正在拆分分镜', [ 'script' ], 'storyboard');
      const stopWatch = watchLiveShots(note?.id);
      let outline;
      try {
        outline = await request(`/projects/${projectKey()}/imports/${item.id}/draft/shot-outline`, {
          method: 'post',
          timeout: 7200000,
          data: { replace },
        });
      } finally {
        stopWatch();
        if (note?.id) await pullSliceLog(note.id).catch(() => {});
      }
      selectedImportKey.value = String(item.id);
      await load();
      selectedImportKey.value = String(item.id);
      const summary = (detail.value?.imports || []).find(shotRow => String(shotRow.id) === String(item.id));
      const count = Number(summary?.shot_count) || 0;
      if (!count) {
        await finishFlowNote(note?.id, 'failed', '剧本已写入，但分镜没有落库');
        ElMessage.error('剧本已写入，但分镜没有落库');
        return;
      }
      ElMessage.success(`剧本已生成，并落库 ${count} 段分镜`);
      await finishFlowNote(note?.id, 'success', `已落库 ${count} 段分镜`);
      step.value = 3;
      await nextTick();
      document.getElementById('script-shot-table')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
      if (isStop(err)) {
        await finishFlowNote(note?.id, 'stopped', '已停止');
        return;
      }
      await finishFlowNote(note?.id, 'failed', err.message || '到分镜失败');
      ElMessage.error(err.message);
    } finally {
      clearLlmPin();
      autoModeId.value = null;
      unlockJob(token);
    }
  }
  async function openFlowNote(kind, importId, message) {
    if (!projectKey() || !importId) return null;
    try {
      return await request(`/projects/${projectKey()}/full-auto/notes`, {
        method: 'post',
        data: { run_kind: kind, import_id: importId, message },
      });
    } catch {
      return null;
    }
  }
  async function finishFlowNote(noteId, status, message, done, currentNode) {
    if (!noteId) return;
    try {
      await request(`/projects/${projectKey()}/full-auto/notes/${noteId}`, {
        method: 'post',
        data: {
          status,
          message,
          done: done || [],
          current_node: currentNode || '',
        },
      });
    } catch {
      // 记录失败不打断这次生成
    }
  }
  box.saveProject = saveProject;
  box.pullAll = pullAll;
  box.pull = pull;
  box.openPromote = openPromote;
  box.submitPromote = submitPromote;
  box.saveImport = saveImport;
  box.removeSnapshot = removeSnapshot;
  box.sceneNumber = sceneNumber;
  box.SCENE_PURPOSES = SCENE_PURPOSES;
  box.scenePurposes = scenePurposes;
  box.linkedAssetMarks = linkedAssetMarks;
  box.sceneCell = sceneCell;
  box.fittedShotSeconds = fittedShotSeconds;
  box.promptModelText = promptModelText;
  box.shotDurationLabel = shotDurationLabel;
  box.shotDurationSeed = shotDurationSeed;
  box.shotSizeText = shotSizeText;
  box.cameraMoveText = cameraMoveText;
  box.cameraMovesOf = cameraMovesOf;
  box.ensureShotSizes = ensureShotSizes;
  box.openRoster = openRoster;
  box.rosterPayload = rosterPayload;
  box.carryOpen = carryOpen;
  box.carryShot = carryShot;
  box.carryAt = carryAt;
  box.carryList = carryList;
  box.carryFrame = carryFrame;
  box.carryTitle = carryTitle;
  box.carrySrc = carrySrc;
  box.carryBox = carryBox;
  box.openCarry = openCarry;
  box.stepCarry = stepCarry;
  box.frameSrc = frameSrc;
  box.frameBox = frameBox;
  box.openScriptEdit = openScriptEdit;
  box.applyMessage = applyMessage;
  box.saveScriptEdit = saveScriptEdit;
  box.writeRoster = writeRoster;
  box.submitRoster = submitRoster;
  box.ensureRosterAssets = ensureRosterAssets;
  box.openScriptPage = openScriptPage;
  box.goSnapshotPage = goSnapshotPage;
  box.goShotsPage = goShotsPage;
  box.removeShot = removeShot;
  box.fullAutoOpen = fullAutoOpen;
  box.fullAutoTarget = fullAutoTarget;
  box.fullAutoAssetId = fullAutoAssetId;
  box.fullAutoFrameId = fullAutoFrameId;
  box.fullAutoAssetWidth = fullAutoAssetWidth;
  box.fullAutoAssetHeight = fullAutoAssetHeight;
  box.fullAutoFrameWidth = fullAutoFrameWidth;
  box.fullAutoFrameHeight = fullAutoFrameHeight;
  box.fullAutoWorkflows = fullAutoWorkflows;
  box.fullAutoTextWorkflows = fullAutoTextWorkflows;
  box.fullAutoEditWorkflows = fullAutoEditWorkflows;
  box.referenceCap = referenceCap;
  box.fullAutoFrameRefCap = fullAutoFrameRefCap;
  box.fullAutoLoading = fullAutoLoading;
  box.fullAutoStarting = fullAutoStarting;
  box.fullAutoFresh = fullAutoFresh;
  box.fullAutoVideoCount = fullAutoVideoCount;
  box.fullAutoGenerateEnd = fullAutoGenerateEnd;
  box.fullAutoFace = fullAutoFace;
  box.fullAutoDenseVideo = fullAutoDenseVideo;
  box.fullAutoDenseFrame = fullAutoDenseFrame;
  box.fullAutoVideoMax = fullAutoVideoMax;
  box.fullAutoDialogueExtra = fullAutoDialogueExtra;
  box.videoResetOpen = videoResetOpen;
  box.videoResetCount = videoResetCount;
  box.videoResetGenerateEnd = videoResetGenerateEnd;
  box.videoResetFace = videoResetFace;
  box.videoResetFrameId = videoResetFrameId;
  box.videoResetWorkflows = videoResetWorkflows;
  box.videoResetLoading = videoResetLoading;
  box.frameBoardTextWorkflows = frameBoardTextWorkflows;
  box.frameBoardEditWorkflows = frameBoardEditWorkflows;
  box.frameBoardWorkflow = frameBoardWorkflow;
  box.frameBoardH3 = frameBoardH3;
  box.frameBoardSizeOptions = frameBoardSizeOptions;
  box.frameBoardSizeChoice = frameBoardSizeChoice;
  box.videoResetTextWorkflows = videoResetTextWorkflows;
  box.videoResetEditWorkflows = videoResetEditWorkflows;
  box.allResetFace = allResetFace;
  box.allResetDenseVideo = allResetDenseVideo;
  box.allResetDenseFrame = allResetDenseFrame;
  box.allResetVideoMax = allResetVideoMax;
  box.allResetDialogueExtra = allResetDialogueExtra;
  box.allResetOpen = allResetOpen;
  box.allResetCount = allResetCount;
  box.allResetGenerateEnd = allResetGenerateEnd;
  box.fullAutoShotCount = fullAutoShotCount;
  box.sizeReady = sizeReady;
  box.fullAutoReady = fullAutoReady;
  box.syncFullAutoSize = syncFullAutoSize;
  box.runFullAuto = runFullAuto;
  box.submitFullAuto = submitFullAuto;
  box.runSemiAuto = runSemiAuto;
  box.openFlowNote = openFlowNote;
  box.finishFlowNote = finishFlowNote;
}
