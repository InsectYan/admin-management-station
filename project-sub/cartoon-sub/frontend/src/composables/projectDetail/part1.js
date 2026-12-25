import { computed, nextTick, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useRegionLoad } from '../../lib/useRegionLoad.js';
import { autoRunMark, rememberAutoRun } from '../../lib/autoRunMark.js';
import { groupVisualStyles } from '../../utils/visualStyles.js';
import { request, resolveApiBase } from '../../services/apiConfig.js';
import { isLocalType, supportsAv, TOPIC_OPTIONS, topicsOfProject } from '../../lib/contentTypes.js';
import { uncoveredScenes } from '../../utils/sceneCoverage.js';
import { DEFAULT_PAGE_SIZE } from '../../lib/pager.js';

export function installProjectDetailPart1(box) {
  const { props } = box;
  const route = useRoute();
  const router = useRouter();
  box.heldProjectId = '';
  box.jobLock = '';
  box.jobLockCount = 0;
  function projectKey() {
    if (box.jobLock) return box.jobLock;
    const live = String(route.params.id || '');
    if (live) box.heldProjectId = live;
    return box.heldProjectId;
  }
  function lockJob() {
    const live = String(route.params.id || '');
    if (live) box.heldProjectId = live;
    if (!box.heldProjectId) return 0;
    box.jobLock = box.heldProjectId;
    box.jobLockCount += 1;
    return box.jobLockCount;
  }
  function unlockJob(token) {
    if (!token) return;
    box.jobLockCount = Math.max(0, box.jobLockCount - 1);
    if (!box.jobLockCount) box.jobLock = '';
  }
  const region = useRegionLoad();
  const steps = [
    { step: 1, title: '项目' },
    { step: 2, title: '快照' },
    { step: 3, title: '剧本' },
    { step: 4, title: '镜头' },
  ];
  const flowBusy = computed(() => props.pipelineRunning);
  const embedded = computed(() => props.forcedStep > 0);
  const step = ref(props.forcedStep || Number(route.query.step) || 1);
  watch(() => props.forcedStep, (value) => {
    if (!value) return;
    if (value === 2 && step.value === 3) return;
    step.value = value;
  });
  watch(() => props.navTarget, (value) => {
    const id = String(value || '').split(':')[0];
    if (id === 'storyboard') step.value = 4;
    else if (id === 'script') step.value = 2;
    else if (id === 'input') step.value = 1;
  });
  watch(step, (value, prev) => {
    if (value === 3 && prev !== 3) box.ensureScriptSnapshot();
  });
  const detail = ref(null);
  const novels = ref([]);
  const chapters = ref([]);
  const meta = reactive({ visual_styles: [], style_classes: [], shot_sizes: [ '中景' ], camera_moves: [ '固定' ], topic_options: TOPIC_OPTIONS });
  const styleGroups = computed(() => groupVisualStyles(meta.visual_styles));
  const projectForm = reactive({ name: '', source_novel_id: '', visual_style: '', style_layers: {}, topics: [], era_note: '' });
  const chapterId = ref('');
  const snapSourceTab = ref('pull');
  const pullingAll = ref(false);
  const packageDesk = ref(null);
  const packageVersion = ref(null);
  const promoteVisible = ref(false);
  const promoteBefore = ref('');
  const promoteAfter = ref('');
  const promoteDialogue = ref('');
  const promoteMatched = ref(false);
  const promoteShotId = ref(null);
  const shotDrawerMode = ref('detail');
  const shotDrawerSurface = ref('edit');
  const shotCreateOpen = ref(false);
  const shotMoveOpen = ref(false);
  const shotMoveId = ref(null);
  const shotMoveImport = ref(null);
  const shotMoveAfter = ref(null);
  const shotPanel = ref(null);
  const pinRequired = computed(() => (detail.value?.project?.pin_mode || 'required') !== 'legacy');
  const isLocal = computed(() => isLocalType(detail.value?.project?.content_type));
  const showWardrobe = computed(() => topicsOfProject(detail.value?.project).includes('av'));
  const packageVersions = computed(() => packageDesk.value?.versions || []);
  const matchingImport = computed(() => (detail.value?.imports || []).find(item => (
    !item.deleted_at && String(item.chapter_id) === String(chapterId.value)
  )));
  const pullLabel = computed(() => {
    const row = matchingImport.value;
    if (row?.package_version && packageVersion.value && Number(row.package_version) !== Number(packageVersion.value)) {
      return '更新到此版本';
    }
    return '拉取正文';
  });
  const pullChapters = computed(() => {
    const version = packageVersions.value.find(item => item.version === packageVersion.value);
    if (version?.chapters?.length) {
      return version.chapters.map(item => ({ id: item.chapter_id, title: item.title, label: item.title }));
    }
    return chapters.value;
  });
  const chapterTitle = ref('');
  const body = ref('');
  const shot = reactive({
    shot_sizes: [ '中景' ],
    camera_moves: [ '固定' ],
    description: '',
    positive_zh: '',
    frame_start_zh: '',
    frame_end_zh: '',
    after_shot_id: null,
  });
  const scriptPageSize = ref(DEFAULT_PAGE_SIZE);
  const boardPageSize = ref(DEFAULT_PAGE_SIZE);
  const recordPageSize = ref(DEFAULT_PAGE_SIZE);
  const scriptPage = ref(1);
  const boardPage = ref(1);
  const novelBrief = ref(null);
  const novelLoading = ref(false);
  const draftingId = ref(null);
  const liveRuns = ref([]);
  function paceText(kind, targetId) {
    const rows = liveRuns.value.filter(item => item.kind === kind && (targetId == null || String(item.target_id) === String(targetId)));
    const row = rows.sort((a, b) => Number(b.started_at || 0) - Number(a.started_at || 0))[0];
    if (!row) return '';
    const speed = Number(row.chars_per_sec) || 0;
    return speed > 0 ? `${speed} 字/秒` : '正在生成';
  }
  const promptFormPace = computed(() => {
    const id = promptFormShot.value?.id;
    if (!id) return '';
    return paceText('prompt-form', id) || paceText('prompt', id);
  });
  const autoModeId = ref(null);
  const outliningId = ref(null);
  const expandingKey = ref('');
  const promptFormOpen = ref(false);
  const promptFormShot = ref(null);
  const promptFormImportId = ref('');
  const promptFormPart = ref('positive');
  const promptFormParts = [
    { key: 'positive', label: '视频提示词' },
    { key: 'frame_start', label: '首帧提示词' },
    { key: 'frame_end', label: '尾帧提示词' },
  ];
  const selectedImportKey = ref('');
  const chapterBodyOpen = ref(false);
  const chapterBodyTitle = ref('');
  const chapterBodyText = ref('');
  const LIVE_TASK = new Set([ 'queued', 'running', 'saving' ]);
  const generateOpen = ref(false);
  const shotDrawerTab = ref('text');
  const frameBoardOpen = ref(false);
  const frameBoardSides = ref([ 'start', 'end' ]);
  const frameBoardWorkflowId = ref(null);
  const frameBoardWidth = ref(768);
  const frameBoardHeight = ref(768);
  const frameBoardWorkflows = ref([]);
  const frameBoardLoading = ref(false);
  const frameBoardRunning = ref(false);
  const frameBoardConfirming = ref(false);
  const assetAdjustOpen = ref(false);
  const assetAdjustLoading = ref(false);
  const assetAdjustSaving = ref(false);
  const assetAdjustRows = ref([]);
  const assetAdjustChoices = ref([]);
  const assetAdjustPacks = ref({});
  const frameSideBusy = reactive({});
  box.frameBoardWatch = null;
  const frameSideWatches = new Map();
  const generateShotId = ref('');
  const shotSwitchingId = ref(0);
  const viewedShot = computed(() => {
    const id = String(generateShotId.value || '');
    return (boardPageRows.value || []).find(item => String(item.id) === id)
      || (framePageRows.value || []).find(item => String(item.id) === id)
      || (boardShots.value || []).find(item => String(item.id) === id)
      || null;
  });
  const shotDrawerTitle = computed(() => {
    const action = shotDrawerSurface.value === 'frames'
      ? '首尾帧'
      : (shotDrawerMode.value === 'edit' ? '编辑镜头' : '镜头详情');
    const code = String(viewedShot.value?.shot_code || '').trim();
    return code ? `${action}-${code}` : action;
  });
  const runMark = autoRunMark(projectKey());
  const autoRunning = computed({
    get: () => runMark.running,
    set: value => { runMark.running = value; },
  });
  const stopRev = ref(0);
  const promptStops = new Set();
  const allStops = new Set();
  function bumpStops() { stopRev.value += 1; }
  const promptBatchLive = computed(() => { void stopRev.value; return promptStops.size > 0; });
  const allClientLive = computed(() => { void stopRev.value; return allStops.size > 0; });
  const videoGroupLive = ref(false);
  const allJobLive = ref(false);
  const allGroupLive = computed(() => allClientLive.value || allJobLive.value);
  const shotTab = ref('table');
  const videoAutoOpen = ref(false);
  const videoAutoGenerateEnd = ref(true);
  const videoAutoFace = ref(true);
  const videoAutoIds = ref([]);
  const videoAutoAll = ref(false);
  const videoAutoSome = ref(false);
  const autoRecords = computed({
    get: () => runMark.records,
    set: value => { runMark.records = value; },
  });
  const liveSliceLog = ref([]);
  const recordPage = ref(1);
  const autoPrompt = runMark.prompt;
  const autoVideo = runMark.video;
  const manualJob = ref(false);
  const canStop = computed(() => flowBusy.value || autoRunning.value || promptBatchLive.value || videoGroupLive.value || allGroupLive.value || runMark.videoLive || runMark.promptLive || Boolean(expandingKey.value) || manualJob.value || Boolean(shotPanel.value?.jobLive) || Boolean(shotPanel.value?.generating) || Boolean(draftingId.value) || Boolean(outliningId.value) || liveRuns.value.some(item => [ 'script', 'outline', 'prompt', 'prompt-form' ].includes(item.kind)));
  function onShotRunning(payload) {
    manualJob.value = Boolean(payload?.live);
  }
  function stopError() {
    const err = new Error('已停止');
    err.stop = true;
    return err;
  }
  function isStop(err) {
    return Boolean(err?.stop)
      || err?.code === 'ERR_CANCELED'
      || err?.name === 'CanceledError'
      || err?.name === 'AbortError'
      || [ 'canceled', '已停止' ].includes(err?.message);
  }
  function isMissingPositive(err) {
    const message = String(err?.message || '');
    if (message.includes('工作流不存在')) return false;
    return message.includes('还没有视频提示词')
      || message.includes('还没有正向提示词')
      || message.includes('没有写回视频提示词')
      || message.includes('没有写回正向提示词')
      || message.includes('没有视频提示词')
      || message.includes('没有正向提示词')
      || message.includes('没有返回视频提示词')
      || message.includes('没有返回首帧提示词')
      || message.includes('没有返回尾帧提示词')
      || message.includes('需要一句提示词')
      || message.includes('需要一句视频提示词')
      || message.includes('需要一句首帧提示词')
      || message.includes('需要一句尾帧提示词');
  }
  function pause(ms, signal) {
    return new Promise((resolve, reject) => {
      if (signal?.aborted) {
        reject(stopError());
        return;
      }
      const timer = setTimeout(() => {
        signal?.removeEventListener('abort', onAbort);
        resolve();
      }, ms);
      const onAbort = () => {
        clearTimeout(timer);
        reject(stopError());
      };
      signal?.addEventListener('abort', onAbort, { once: true });
    });
  }
  function abortSet(set) {
    set.forEach(controller => controller.abort());
    set.clear();
    bumpStops();
  }
  function abortClientLoops() {
    abortSet(promptStops);
    abortSet(allStops);
    runMark.controller?.abort();
    runMark.controller = null;
    runMark.running = false;
    shotPanel.value?.haltJob?.();
    manualJob.value = false;
  }
  function noteJobSources(job, running) {
    const sources = running
      ? (Array.isArray(job?.running_sources) && job.running_sources.length ? job.running_sources : [ job?.source || 'video' ])
      : [];
    videoGroupLive.value = sources.some(item => item !== 'all');
    allJobLive.value = sources.includes('all');
  }
  async function stopWork() {
    abortClientLoops();
    try {
      await request(`/projects/${projectKey()}/generate/stop`, { method: 'post' });
      await box.load();
      await box.syncServerRuns();
      ElMessage.info('已停止当前项目的全部工作');
    } catch (err) {
      if (!isStop(err)) ElMessage.error(err.message || '没有停止');
    }
  }
  watch(() => props.stopAllToken, (value, prev) => {
    if (!value || value === prev) return;
    abortClientLoops();
    box.syncServerRuns().catch(() => {});
  });
  watch(() => props.liveStop?.seq, (value, prev) => {
    if (!value || value === prev) return;
    if (String(props.liveStop?.projectId || '') !== String(projectKey())) return;
    if (props.liveStop?.category !== 'prompts') return;
    abortSet(promptStops);
    abortSet(allStops);
    runMark.running = false;
  });
  watch(runMark, () => rememberAutoRun(projectKey(), runMark), { deep: true });
  const recordRows = computed(() => {
    const logs = [
      ...(Array.isArray(props.pipelineRun?.log) ? props.pipelineRun.log : []),
      ...liveSliceLog.value,
    ];
    const seen = new Set();
    const slices = [];
    logs.forEach((item, index) => {
      if (item?.node !== 'storyboard') return;
      const text = String(item.text || '');
      if (!/已写入/.test(text)) return;
      const key = `${item.at || ''}|${text}`;
      if (seen.has(key)) return;
      seen.add(key);
      slices.push({
        id: `slice-${item.at || index}-${index}`,
        at: box.jobClock(item.at),
        shotCode: '—',
        action: '写入镜头',
        result: '成功',
        reason: text,
      });
    });
    return [ ...slices.reverse(), ...autoRecords.value ];
  });
  const recordPageRows = computed(() => {
    const size = recordPageSize.value;
    return recordRows.value.slice((recordPage.value - 1) * size, recordPage.value * size);
  });
  watch(recordRows, (rows) => {
    const max = Math.max(1, Math.ceil(rows.length / recordPageSize.value));
    if (recordPage.value > max) recordPage.value = max;
  }, { deep: true });
  watch(shotTab, () => {
    nextTick(() => window.dispatchEvent(new Event('resize')));
    if (step.value === 4) box.loadShotTab?.();
  });
  function recordTag(result) {
    if (result === '成功') return 'success';
    if (result === '失败') return 'danger';
    if (result === '跳过') return 'warning';
    return 'info';
  }
  function writeNote(item, note) {
    item.note = note;
    if (item.record) item.record.reason = note;
  }
  function openRecord(item) {
    const now = new Date();
    const row = {
      id: `${now.getTime()}-${item.key}`,
      at: box.jobClock(now),
      shotCode: item.shotCode,
      action: item.kind === 'prompt' ? '生成提示词' : '生成视频',
      result: '进行中',
      reason: '',
    };
    autoRecords.value.unshift(row);
    return row;
  }
  const liveImports = computed(() => (detail.value?.imports || []).filter(item => !item.deleted_at));
  function hasScript(item) {
    if (item?.has_script) return true;
    return Boolean(item?.script_data?.scenes?.length);
  }
  function chapterPreview(body) {
    return String(body || '').replace(/\s+/g, ' ').trim();
  }
  async function openChapterBody(row) {
    chapterBodyTitle.value = row?.chapter_title || '未命名章节';
    chapterBodyText.value = String(row?.body || row?.body_preview || '');
    chapterBodyOpen.value = true;
    if (!row?.id || row.body) return;
    try {
      const full = await request(`/projects/${projectKey()}/imports/${row.id}`);
      if (chapterBodyOpen.value) chapterBodyText.value = String(full?.body || '');
    } catch (err) {
      ElMessage.error(err.message || '没有读到章节正文');
    }
  }
  function sceneCount(row) {
    if (Number.isFinite(Number(row?.scene_count))) return Number(row.scene_count);
    const scenes = row?.script_data?.scenes;
    return Array.isArray(scenes) ? scenes.length : 0;
  }
  function shotsOf(row) {
    return (detail.value?.shots || []).filter(shot => String(shot.import_id) === String(row?.id));
  }
  function shotCountOf(row) {
    if (Number.isFinite(Number(row?.shot_count))) return Number(row.shot_count);
    return shotsOf(row).length;
  }
  function productRatio(row, kind) {
    if (kind === 'video' && row?.video_ratio) return row.video_ratio;
    if (kind === 'image' && row?.image_ratio) return row.image_ratio;
    const shots = shotsOf(row);
    const covered = new Set();
    const shotIds = new Set(shots.map(shot => String(shot.id)));
    (detail.value?.tasks || []).forEach(task => {
      const shotId = String(task.shot_id || '');
      if (!shotIds.has(shotId)) return;
      const outputs = Array.isArray(task.outputs) ? task.outputs : [];
      const hit = outputs.some(item => item.media_kind === kind && item.file_path);
      if (hit) covered.add(shotId);
    });
    if (kind === 'image') {
      shots.forEach(shot => {
        if (shot.first_frame_path || shot.manual_frame_path) covered.add(String(shot.id));
      });
    }
    return `${covered.size}/${shots.length}`;
  }
  function runLive(kind, targetId) {
    return liveRuns.value.some(item => item.kind === kind && (targetId == null || String(item.target_id) === String(targetId)));
  }
  function scriptBusy(id) {
    return String(draftingId.value || '') === String(id) || runLive('script', id);
  }
  function outlineBusy(id) {
    return String(outliningId.value || '') === String(id) || runLive('outline', id);
  }
  function promptBusy(id) {
    return runLive('prompt', id) || runLive('prompt-form', id);
  }
  function runningLabel(row) {
    const parts = [];
    if (scriptBusy(row.id)) parts.push('正在生成剧本');
    if (String(autoModeId.value || '') === String(row.id)) parts.push('正在到分镜');
    if (outlineBusy(row.id) && String(autoModeId.value || '') !== String(row.id)) parts.push('正在拆分分镜');
    if (promptBusy() && shotsOf(row).some(shot => promptBusy(shot.id))) parts.push('正在生成提示词');
    const run = props.pipelineRun;
    if (run?.status === 'running' && String(run.import_id || '') === String(row.id)) parts.push(run.message || '全流程执行中');
    if (row?.running_label && row.running_label !== '-') parts.push(row.running_label);
    const shotIds = new Set(shotsOf(row).map(shot => String(shot.id)));
    const tasks = (detail.value?.tasks || []).filter(task => shotIds.has(String(task.shot_id || '')) && LIVE_TASK.has(task.status));
    const video = tasks.filter(task => task.kind === 'video' || task.kind === 'i2v').length;
    const image = tasks.filter(task => task.kind === 'image' || task.kind === 'edit').length;
    const other = tasks.length - video - image;
    if (video) parts.push(video > 1 ? `视频执行中 ${video}` : '视频执行中');
    if (image) parts.push(image > 1 ? `图片执行中 ${image}` : '图片执行中');
    if (other > 0) parts.push(other > 1 ? `执行中 ${other}` : '执行中');
    return parts.length ? parts.join('、') : '-';
  }
  const scriptBoardItems = computed(() => {
    const shots = detail.value?.shots || [];
    return liveImports.value.map(item => ({
      key: String(item.id),
      title: item.chapter_title || '未命名章节',
      hasScript: hasScript(item),
      count: Object.prototype.hasOwnProperty.call(shotTotals, String(item.id))
        ? shotTotals[String(item.id)]
        : (Number.isFinite(Number(item.shot_count)) ? Number(item.shot_count) : shots.filter(shotRow => String(shotRow.import_id) === String(item.id)).length),
    }));
  });
  const scriptSnapshot = ref(null);
  const coverageOpen = ref(false);
  const coverageNote = ref({ title: '', reason: '' });
  function openCoverage(note) {
    coverageNote.value = {
      title: note?.label || note?.title || '说明',
      reason: note?.reason || '',
    };
    coverageOpen.value = true;
  }
  function noticeLabel(title, target) {
    const place = String(target || '').trim();
    if (!place || place === '分镜') return title;
    return `${title} · ${place}`;
  }
  const scriptSnapshotLoading = ref(false);
  const scriptShotRows = ref([]);
  const scriptShotTotal = ref(0);
  const scriptShotCoverage = ref([]);
  const scriptShotLoading = ref(false);
  const shotTotals = reactive({});
  box.scriptFetchSerial = 0;
  box.scriptShotSerial = 0;
  box.scriptShotPaging = false;
  box.scriptShotSizing = false;
  const selectedScriptImport = computed(() => scriptSnapshot.value);
  const activeScriptData = computed(() => {
    const raw = scriptSnapshot.value?.script_data;
    if (raw && typeof raw === 'object') return raw;
    if (!scriptSnapshot.value) return null;
    return { logline: '', summary: '', characters: [], scenes: [], places: [] };
  });
  const scriptTab = ref('overview');
  const rosterOpen = ref(false);
  const scriptEditOpen = ref(false);
  const scriptSaving = ref(false);
  const scriptDraft = reactive({ characters: [], places: [] });
  const bulkMedia = ref('video');
  const bulkWorkflowId = ref(null);
  const workflowChoices = ref([]);
  const bulkWorkflows = computed(() => workflowChoices.value.filter(item => item.media === bulkMedia.value));
  watch(bulkMedia, () => { bulkWorkflowId.value = null; });
  const rosterKind = ref('character');
  const rosterForm = reactive({ name: '', detail: '' });
  function derivePlaces(scenes) {
    const seen = new Set();
    const list = [];
    (scenes || []).forEach(scene => {
      let title = String(scene?.title || '').replace(/^Scene\s*\d+\s*[:：]\s*/i, '').trim();
      const cut = title.split(/\s[-—]\s/)[0].trim();
      if (cut) title = cut;
      if (!title || seen.has(title)) return;
      seen.add(title);
      list.push({ name: title, note: '' });
    });
    return list;
  }
  const scriptPlaces = computed(() => {
    const data = activeScriptData.value;
    if (!data) return [];
    if (Array.isArray(data.places)) return data.places;
    return derivePlaces(data.scenes);
  });
  function assetRecord(kind, name) {
    return (detail.value?.assets || []).find(asset => !asset.disabled && asset.kind === kind && asset.name === name);
  }
  function namedAsset(kind, name) {
    return Boolean(assetRecord(kind, name));
  }
  function chapterNote(kind, item) {
    const note = String(item?.stage_note || '').trim();
    if (note) return note;
    const base = String(assetRecord(kind, item?.name)?.description || '').trim();
    return base || '未填写本章说明';
  }
  const missingRoster = computed(() => {
    const people = (activeScriptData.value?.characters || [])
      .filter(item => item?.name && !namedAsset('character', item.name))
      .map(item => ({ kind: 'character', name: item.name, look: item.look || '' }));
    const places = scriptPlaces.value
      .filter(item => item?.name && !namedAsset('scene', item.name))
      .map(item => ({ kind: 'scene', name: item.name, note: item.note || '' }));
    return people.concat(places);
  });
  const scriptShots = computed(() => scriptShotCoverage.value);
  function minStoryUnits(charCount) {
    const n = Math.max(0, Number(charCount) || 0);
    if (n < 800) return 1;
    if (n < 2000) return 2;
    if (n < 4000) return 4;
    if (n < 8000) return 6;
    if (n < 12000) return 8;
    return 8 + Math.ceil((n - 12000) / 2000);
  }
  const coverageNotices = computed(() => {
    const item = scriptSnapshot.value;
    const script = activeScriptData.value;
    if (!item || !script) return [];
    const notes = [];
    const scenes = script.scenes || [];
    const bodyLen = String(item.body || '').length;
    const floor = minStoryUnits(bodyLen);
    const scriptReasons = (script.omissions || []).filter(row => row && row.reason);
    if (scriptReasons.length) {
      scriptReasons.forEach(row => {
        notes.push({
          title: '剧本删减',
          label: noticeLabel('剧本删减', row.target),
          reason: row.target ? `${row.target}：${row.reason}` : row.reason,
        });
      });
    } else if (scenes.length > 0 && scenes.length < floor) {
      notes.push({
        title: '剧本删减',
        label: '剧本删减',
        reason: `本章约 ${bodyLen} 字，场次下限是 ${floor}，当前 ${scenes.length} 场，少掉的情节被合并或删掉了。`,
      });
    }
    const shotCount = scriptShotTotal.value;
    const shotReasons = (script.shot_omissions || []).filter(row => row && row.reason);
    shotReasons.forEach(row => {
      const title = row.notice || '分镜跳过';
      notes.push({
        title,
        label: noticeLabel(title, row.target),
        reason: row.target ? `${row.target}：${row.reason}` : row.reason,
      });
    });
    const mentioned = shotReasons.map(row => `${row.target || ''}\n${row.reason || ''}`).join('\n');
    const missingScenes = shotCount > 0 ? uncoveredScenes(scenes, scriptShots.value) : [];
    const fresh = missingScenes.filter(scene => !mentioned.includes(`第${scene.index}场`));
    if (fresh.length) {
      notes.push({
        title: '分镜合并',
        label: '分镜合并',
        reason: `${fresh.map(scene => `第${scene.index}场${scene.title ? `「${scene.title}」` : ''}`).join('、')}没有单独的镜头，已并进其他场。`,
      });
    }
    return notes;
  });
  const boardItems = computed(() => {
    const imports = detail.value?.imports || [];
    const shots = detail.value?.shots || [];
    const items = imports.map(item => ({
      key: String(item.id),
      importId: item.id,
      title: item.chapter_title || '未命名章节',
      deleted: Boolean(item.deleted_at),
      removed: Boolean(item.upstream_removed),
      count: Number.isFinite(Number(item.shot_count)) ? Number(item.shot_count) : shots.filter(shotRow => String(shotRow.import_id) === String(item.id)).length,
      raw: item,
    }));
    const orphans = shots.filter(shotRow => shotRow.import_id == null);
    const orphanCount = Number(detail.value?.orphan_count) || orphans.length;
    if (orphanCount) {
      items.push({
        key: 'orphan',
        importId: null,
        title: '未关联快照',
        deleted: false,
        count: orphanCount,
        raw: null,
      });
    }
    return items;
  });
  const selectedBoard = computed(() => boardItems.value.find(item => item.key === selectedImportKey.value) || null);
  const boardScript = computed(() => selectedBoard.value?.raw?.script_data || null);
  const boardShots = ref([]);
  const boardPageRows = ref([]);
  const boardShotTotal = ref(0);
  const boardShotLoading = ref(false);
  const framePageRows = ref([]);
  const framePage = ref(1);
  const framePageSize = ref(DEFAULT_PAGE_SIZE);
  const frameTotal = ref(0);
  const framePaneLoading = ref(false);
  const recordPaneLoading = ref(false);
  box.boardFetchSerial = 0;
  const videoAutoHint = computed(() => {
    const picked = videoAutoIds.value.length;
    if (!picked) return '请至少选择一条镜头。';
    return `已选 ${picked} 条，按镜头顺序执行。`;
  });
  watch(videoAutoIds, (ids) => {
    const total = boardShots.value.length;
    const count = ids.length;
    videoAutoAll.value = total > 0 && count === total;
    videoAutoSome.value = count > 0 && count < total;
  }, { deep: true });
  const batchOpen = ref(false);
  const snapshotDeleteOpen = ref(false);
  const snapshotDeleteIds = ref([]);
  const snapshotDeleting = ref(false);
  const batchMode = ref('generate');
  const batchImportIds = ref([]);
  const batchImportAll = ref(false);
  const batchImportSome = ref(false);
  function toggleBatchImportAll(checked) {
    batchImportSome.value = false;
    batchImportIds.value = checked ? liveImports.value.map(item => item.id) : [];
  }
  watch(batchImportIds, (ids) => {
    const total = liveImports.value.length;
    const count = ids.length;
    batchImportAll.value = total > 0 && count === total;
    batchImportSome.value = count > 0 && count < total;
  }, { deep: true });
  const batchSteps = ref([]);
  const batchStepCatalog = [
    { value: 'script', label: '生成剧本' },
    { value: 'profiles', label: '资产描述' },
    { value: 'assets', label: '资产生图' },
    { value: 'storyboard', label: '拆分镜头' },
    { value: 'prompts', label: '生成提示词' },
    { value: 'video', label: '生成视频' },
  ];
  const batchVideoSteps = new Set([ 'assets', 'video' ]);
  const batchStepOptions = computed(() => (
    batchMode.value === 'video'
      ? batchStepCatalog.filter(item => batchVideoSteps.has(item.value))
      : batchStepCatalog
  ));
  const batchAssetWorkflowId = ref(null);
  const batchVideoWorkflowId = ref(null);
  const batchAssetWidth = ref(1024);
  const batchAssetHeight = ref(1024);
  const batchVideoWidth = ref(1024);
  const batchVideoHeight = ref(1024);
  const batchFace = ref(true);
  const batchDenseVideo = ref(false);
  const batchDenseFrame = ref(false);
  const videoMaxOptions = [ 5, 10, 15, 20 ];
  const dialogueExtraOptions = [ 0, 5, 10 ];
  const batchVideoMax = ref(15);
  const batchDialogueExtra = ref(5);
  const batchStarting = ref(false);
  const batchSegmentCount = ref(1);
  const promptFailOpen = ref(false);
  const promptFailRows = ref([]);
  const promptFailLoading = ref(false);
  const lastPromptSummary = ref(null);
  const runningBatches = computed(() => {
    const listed = props.pipelineRun?.running_batches;
    if (Array.isArray(listed)) return listed;
    const run = props.pipelineRun;
    if (run?.status === 'running' && (run.run_kind === 'snapshot-batch' || run.run_kind === 'snapshot-video')) return [ run ];
    return [];
  });
  const snapshotBatchLive = computed(() => runningBatches.value.some(item => item.run_kind === 'snapshot-batch' || item.scope === 'snapshot-batch'));
  const snapshotVideoLive = computed(() => runningBatches.value.some(item => item.run_kind === 'snapshot-video' || item.scope === 'snapshot-video'));
  function batchRunMessage(kind) {
    const rows = runningBatches.value.filter(item => item.run_kind === kind || item.scope === kind);
    if (rows.length > 1) {
      const name = kind === 'snapshot-video' ? '批量视频' : '批量生成';
      return `${name}进行中，共 ${rows.length} 段`;
    }
    if (rows[0]?.message) return rows[0].message;
    return kind === 'snapshot-video' ? '批量视频进行中' : '批量生成进行中';
  }
  const projectTaskLive = computed(() => (
    Boolean(props.pipelineRunning)
    || snapshotBatchLive.value
    || snapshotVideoLive.value
    || liveRuns.value.length > 0
    || autoRunning.value
    || promptBatchLive.value
  ));
  const batchImageWorkflows = computed(() => workflowChoices.value.filter(item => item.media === 'image' && !/反推|改图|图生图/.test(item.name || '')));
  const batchVideoWorkflows = computed(() => workflowChoices.value.filter(item => item.media === 'video'));
  const batchReady = computed(() => {
    if (!batchImportIds.value.length || !batchSteps.value.length || batchStarting.value) return false;
    if (batchMode.value !== 'video' && !(Number.isInteger(Number(batchSegmentCount.value)) && Number(batchSegmentCount.value) >= 1)) return false;
    if (batchSteps.value.includes('assets') && (!batchAssetWorkflowId.value || !box.sizeReady(batchAssetWidth.value, batchAssetHeight.value))) return false;
    if (batchSteps.value.includes('video') && (!batchVideoWorkflowId.value || !box.sizeReady(batchVideoWidth.value, batchVideoHeight.value))) return false;
    return true;
  });
  box.route = route;
  box.router = router;
  box.projectKey = projectKey;
  box.lockJob = lockJob;
  box.unlockJob = unlockJob;
  box.region = region;
  box.steps = steps;
  box.flowBusy = flowBusy;
  box.embedded = embedded;
  box.step = step;
  box.detail = detail;
  box.novels = novels;
  box.chapters = chapters;
  box.meta = meta;
  box.styleGroups = styleGroups;
  box.projectForm = projectForm;
  box.chapterId = chapterId;
  box.snapSourceTab = snapSourceTab;
  box.pullingAll = pullingAll;
  box.packageDesk = packageDesk;
  box.packageVersion = packageVersion;
  box.promoteVisible = promoteVisible;
  box.promoteBefore = promoteBefore;
  box.promoteAfter = promoteAfter;
  box.promoteDialogue = promoteDialogue;
  box.promoteMatched = promoteMatched;
  box.promoteShotId = promoteShotId;
  box.shotDrawerMode = shotDrawerMode;
  box.shotDrawerSurface = shotDrawerSurface;
  box.shotDrawerTitle = shotDrawerTitle;
  box.shotCreateOpen = shotCreateOpen;
  box.shotMoveOpen = shotMoveOpen;
  box.shotMoveId = shotMoveId;
  box.shotMoveImport = shotMoveImport;
  box.shotMoveAfter = shotMoveAfter;
  box.shotPanel = shotPanel;
  box.pinRequired = pinRequired;
  box.isLocal = isLocal;
  box.showWardrobe = showWardrobe;
  box.packageVersions = packageVersions;
  box.matchingImport = matchingImport;
  box.pullLabel = pullLabel;
  box.pullChapters = pullChapters;
  box.chapterTitle = chapterTitle;
  box.body = body;
  box.shot = shot;
  box.scriptPageSize = scriptPageSize;
  box.boardPageSize = boardPageSize;
  box.recordPageSize = recordPageSize;
  box.scriptPage = scriptPage;
  box.boardPage = boardPage;
  box.novelBrief = novelBrief;
  box.novelLoading = novelLoading;
  box.draftingId = draftingId;
  box.liveRuns = liveRuns;
  box.paceText = paceText;
  box.promptFormPace = promptFormPace;
  box.autoModeId = autoModeId;
  box.outliningId = outliningId;
  box.expandingKey = expandingKey;
  box.promptFormOpen = promptFormOpen;
  box.promptFormShot = promptFormShot;
  box.promptFormImportId = promptFormImportId;
  box.promptFormPart = promptFormPart;
  box.promptFormParts = promptFormParts;
  box.selectedImportKey = selectedImportKey;
  box.chapterBodyOpen = chapterBodyOpen;
  box.chapterBodyTitle = chapterBodyTitle;
  box.chapterBodyText = chapterBodyText;
  box.LIVE_TASK = LIVE_TASK;
  box.generateOpen = generateOpen;
  box.shotDrawerTab = shotDrawerTab;
  box.frameBoardOpen = frameBoardOpen;
  box.frameBoardSides = frameBoardSides;
  box.frameBoardWorkflowId = frameBoardWorkflowId;
  box.frameBoardWidth = frameBoardWidth;
  box.frameBoardHeight = frameBoardHeight;
  box.frameBoardWorkflows = frameBoardWorkflows;
  box.frameBoardLoading = frameBoardLoading;
  box.frameBoardRunning = frameBoardRunning;
  box.frameBoardConfirming = frameBoardConfirming;
  box.assetAdjustOpen = assetAdjustOpen;
  box.assetAdjustLoading = assetAdjustLoading;
  box.assetAdjustSaving = assetAdjustSaving;
  box.assetAdjustRows = assetAdjustRows;
  box.assetAdjustChoices = assetAdjustChoices;
  box.assetAdjustPacks = assetAdjustPacks;
  box.frameSideBusy = frameSideBusy;
  box.frameSideWatches = frameSideWatches;
  box.generateShotId = generateShotId;
  box.shotSwitchingId = shotSwitchingId;
  box.viewedShot = viewedShot;
  box.runMark = runMark;
  box.autoRunning = autoRunning;
  box.stopRev = stopRev;
  box.promptStops = promptStops;
  box.allStops = allStops;
  box.bumpStops = bumpStops;
  box.promptBatchLive = promptBatchLive;
  box.allClientLive = allClientLive;
  box.videoGroupLive = videoGroupLive;
  box.allJobLive = allJobLive;
  box.allGroupLive = allGroupLive;
  box.shotTab = shotTab;
  box.videoAutoOpen = videoAutoOpen;
  box.videoAutoGenerateEnd = videoAutoGenerateEnd;
  box.videoAutoFace = videoAutoFace;
  box.videoAutoIds = videoAutoIds;
  box.videoAutoAll = videoAutoAll;
  box.videoAutoSome = videoAutoSome;
  box.autoRecords = autoRecords;
  box.liveSliceLog = liveSliceLog;
  box.recordPage = recordPage;
  box.autoPrompt = autoPrompt;
  box.autoVideo = autoVideo;
  box.manualJob = manualJob;
  box.canStop = canStop;
  box.onShotRunning = onShotRunning;
  box.stopError = stopError;
  box.isStop = isStop;
  box.isMissingPositive = isMissingPositive;
  box.pause = pause;
  box.abortSet = abortSet;
  box.abortClientLoops = abortClientLoops;
  box.noteJobSources = noteJobSources;
  box.stopWork = stopWork;
  box.recordRows = recordRows;
  box.recordPageRows = recordPageRows;
  box.recordTag = recordTag;
  box.writeNote = writeNote;
  box.openRecord = openRecord;
  box.liveImports = liveImports;
  box.hasScript = hasScript;
  box.chapterPreview = chapterPreview;
  box.openChapterBody = openChapterBody;
  box.sceneCount = sceneCount;
  box.shotsOf = shotsOf;
  box.shotCountOf = shotCountOf;
  box.productRatio = productRatio;
  box.runLive = runLive;
  box.scriptBusy = scriptBusy;
  box.outlineBusy = outlineBusy;
  box.promptBusy = promptBusy;
  box.runningLabel = runningLabel;
  box.scriptBoardItems = scriptBoardItems;
  box.scriptSnapshot = scriptSnapshot;
  box.coverageOpen = coverageOpen;
  box.coverageNote = coverageNote;
  box.openCoverage = openCoverage;
  box.noticeLabel = noticeLabel;
  box.scriptSnapshotLoading = scriptSnapshotLoading;
  box.scriptShotRows = scriptShotRows;
  box.scriptShotTotal = scriptShotTotal;
  box.scriptShotCoverage = scriptShotCoverage;
  box.scriptShotLoading = scriptShotLoading;
  box.shotTotals = shotTotals;
  box.selectedScriptImport = selectedScriptImport;
  box.activeScriptData = activeScriptData;
  box.scriptTab = scriptTab;
  box.rosterOpen = rosterOpen;
  box.scriptEditOpen = scriptEditOpen;
  box.scriptSaving = scriptSaving;
  box.scriptDraft = scriptDraft;
  box.bulkMedia = bulkMedia;
  box.bulkWorkflowId = bulkWorkflowId;
  box.workflowChoices = workflowChoices;
  box.bulkWorkflows = bulkWorkflows;
  box.rosterKind = rosterKind;
  box.rosterForm = rosterForm;
  box.derivePlaces = derivePlaces;
  box.scriptPlaces = scriptPlaces;
  box.assetRecord = assetRecord;
  box.namedAsset = namedAsset;
  box.chapterNote = chapterNote;
  box.missingRoster = missingRoster;
  box.scriptShots = scriptShots;
  box.minStoryUnits = minStoryUnits;
  box.coverageNotices = coverageNotices;
  box.boardItems = boardItems;
  box.selectedBoard = selectedBoard;
  box.boardScript = boardScript;
  box.boardShots = boardShots;
  box.boardPageRows = boardPageRows;
  box.boardShotTotal = boardShotTotal;
  box.boardShotLoading = boardShotLoading;
  box.framePageRows = framePageRows;
  box.framePage = framePage;
  box.framePageSize = framePageSize;
  box.frameTotal = frameTotal;
  box.framePaneLoading = framePaneLoading;
  box.recordPaneLoading = recordPaneLoading;
  box.videoAutoHint = videoAutoHint;
  box.batchOpen = batchOpen;
  box.snapshotDeleteOpen = snapshotDeleteOpen;
  box.snapshotDeleteIds = snapshotDeleteIds;
  box.snapshotDeleting = snapshotDeleting;
  box.batchMode = batchMode;
  box.batchImportIds = batchImportIds;
  box.batchImportAll = batchImportAll;
  box.batchImportSome = batchImportSome;
  box.toggleBatchImportAll = toggleBatchImportAll;
  box.batchSteps = batchSteps;
  box.batchStepCatalog = batchStepCatalog;
  box.batchVideoSteps = batchVideoSteps;
  box.batchStepOptions = batchStepOptions;
  box.batchAssetWorkflowId = batchAssetWorkflowId;
  box.batchVideoWorkflowId = batchVideoWorkflowId;
  box.batchAssetWidth = batchAssetWidth;
  box.batchAssetHeight = batchAssetHeight;
  box.batchVideoWidth = batchVideoWidth;
  box.batchVideoHeight = batchVideoHeight;
  box.batchFace = batchFace;
  box.batchDenseVideo = batchDenseVideo;
  box.batchDenseFrame = batchDenseFrame;
  box.videoMaxOptions = videoMaxOptions;
  box.dialogueExtraOptions = dialogueExtraOptions;
  box.batchVideoMax = batchVideoMax;
  box.batchDialogueExtra = batchDialogueExtra;
  box.batchStarting = batchStarting;
  box.batchSegmentCount = batchSegmentCount;
  box.projectTaskLive = projectTaskLive;
  box.promptFailOpen = promptFailOpen;
  box.promptFailRows = promptFailRows;
  box.promptFailLoading = promptFailLoading;
  box.lastPromptSummary = lastPromptSummary;
  box.runningBatches = runningBatches;
  box.snapshotBatchLive = snapshotBatchLive;
  box.snapshotVideoLive = snapshotVideoLive;
  box.batchRunMessage = batchRunMessage;
  box.batchImageWorkflows = batchImageWorkflows;
  box.batchVideoWorkflows = batchVideoWorkflows;
  box.batchReady = batchReady;
}
