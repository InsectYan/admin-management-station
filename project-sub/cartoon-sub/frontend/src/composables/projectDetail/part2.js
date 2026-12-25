import { computed, nextTick, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { request, resolveApiBase } from '../../services/apiConfig.js';
import { isLocalType, supportsAv, TOPIC_OPTIONS, topicsOfProject } from '../../lib/contentTypes.js';
import { createPulseGate } from '../../lib/dataPulse.js';
import { frameWorkOf, peekTaskStatus, projectWork, watchTaskStatus, workStamp } from '../../lib/taskStatus.js';

export function installProjectDetailPart2(box) {
  const { batchAssetWorkflowId, batchVideoWorkflowId, workflowChoices, batchAssetWidth, batchAssetHeight, batchVideoWidth, batchVideoHeight, snapshotDeleteIds, snapshotDeleteOpen, snapshotDeleting, projectKey, selectedImportKey, batchMode, batchStepOptions, batchSteps, step, batchOpen, batchReady, batchStarting, batchImportIds, batchSegmentCount, projectTaskLive, steps, batchFace, batchDenseVideo, batchDenseFrame, batchVideoMax, batchDialogueExtra, selectedBoard, lastPromptSummary, promptFailRows, promptFailLoading, promptFailOpen, scriptPage, boardPage, boardShots, boardPageSize, boardPageRows, boardShotTotal, boardShotLoading, framePageRows, framePage, framePageSize, frameTotal, framePaneLoading, recordPaneLoading, shotTab, scriptSnapshot, scriptShotRows, scriptShotTotal, scriptShotCoverage, scriptShotLoading, scriptPageSize, shotTotals, boardItems, shotDrawerMode, shotDrawerSurface, shotDrawerTab, generateShotId, generateOpen, frameSideBusy, frameSideWatches, frameBoardConfirming, frameBoardWidth, frameBoardHeight, frameBoardSides, frameBoardOpen, frameBoardWorkflows, frameBoardWorkflowId, frameBoardLoading, frameBoardRunning, shotSwitchingId, detail, body, embedded, router, shot, projectForm, chapters, novelBrief, novelLoading, packageDesk, packageVersion, chapterId, liveSliceLog, scriptBoardItems, scriptSnapshotLoading, props } = box;
  function snapSize(value, fallback) {
    const n = Number(value);
    if (!Number.isFinite(n) || n < 64) return fallback;
    const snapped = Math.round(n / 32) * 32;
    return Math.min(2048, Math.max(64, snapped));
  }
  function syncBatchSize(kind) {
    const id = kind === 'asset' ? batchAssetWorkflowId.value : batchVideoWorkflowId.value;
    const row = workflowChoices.value.find(item => item.id === id);
    const width = snapSize(row?.width, 1024);
    const height = snapSize(row?.height, 1024);
    if (kind === 'asset') {
      batchAssetWidth.value = width;
      batchAssetHeight.value = height;
    } else {
      batchVideoWidth.value = width;
      batchVideoHeight.value = height;
    }
  }
  function openSnapshotDelete() {
    snapshotDeleteIds.value = [];
    snapshotDeleteOpen.value = true;
  }
  async function submitSnapshotDelete() {
    if (!snapshotDeleteIds.value.length || snapshotDeleting.value) return;
    snapshotDeleting.value = true;
    try {
      const data = await request(`/projects/${projectKey()}/imports/batch-delete`, {
        method: 'post',
        data: { import_ids: snapshotDeleteIds.value },
      });
      if (snapshotDeleteIds.value.map(String).includes(String(selectedImportKey.value))) selectedImportKey.value = '';
      snapshotDeleteOpen.value = false;
      snapshotDeleteIds.value = [];
      await load();
      ElMessage.success(`已删除 ${Number(data?.removed) || 0} 个快照，以及关联的剧本、镜头、提示词和产物`);
    } catch (err) {
      ElMessage.error(err.message || '没有删除');
    } finally {
      snapshotDeleting.value = false;
    }
  }
  async function openSnapshotBatch(mode = 'generate') {
    batchMode.value = mode === 'video' ? 'video' : 'generate';
    const allowed = new Set(batchStepOptions.value.map(item => item.value));
    batchSteps.value = batchSteps.value.filter(step => allowed.has(step));
    batchVideoMax.value = 15;
    batchDialogueExtra.value = 5;
    batchDenseVideo.value = false;
    batchDenseFrame.value = false;
    batchSegmentCount.value = 1;
    batchOpen.value = true;
    if (workflowChoices.value.length) return;
    try {
      const inputs = await request('/generate-inputs');
      workflowChoices.value = inputs?.workflows || [];
    } catch (err) {
      ElMessage.error(err.message || '工作流没有加载出来');
    }
  }
  async function submitSnapshotBatch(reset = false) {
    if (!batchReady.value || !projectKey()) return;
    if (reset) {
      const text = batchMode.value === 'video'
        ? '重置会按当前选择从 0 新增图片和视频，已经有的图片和视频会保留。'
        : '重置会把勾选的剧本、镜头、提示词从零重新生成，并替换已有内容。图片和视频仍从 0 新增，已经有的会保留。';
      try {
        await ElMessageBox.confirm(text, '重置', { type: 'warning', confirmButtonText: '重置', cancelButtonText: '取消' });
      } catch {
        return;
      }
    }
    if (projectTaskLive.value) {
      try {
        await ElMessageBox.confirm('当前项目已有任务在执行。继续开始会再开新任务。本地模型仍排队，线上模型会直接执行。是否继续？', '已有任务', { type: 'warning', confirmButtonText: '继续开始', cancelButtonText: '取消' });
      } catch {
        return;
      }
    }
    batchStarting.value = true;
    try {
      const started = await request(`/projects/${projectKey()}/snapshot-batch`, {
        method: 'post',
        data: {
          import_ids: batchImportIds.value,
          steps: batchSteps.value,
          mode: batchMode.value === 'video' ? 'video' : 'generate',
          reset: reset === true,
          segment_count: batchMode.value === 'video' ? 1 : Number(batchSegmentCount.value) || 1,
          asset_workflow_id: batchAssetWorkflowId.value,
          asset_width: batchAssetWidth.value,
          asset_height: batchAssetHeight.value,
          video_workflow_id: batchVideoWorkflowId.value,
          video_width: batchVideoWidth.value,
          video_height: batchVideoHeight.value,
          face_refine: batchSteps.value.includes('video') ? batchFace.value : false,
          dense_video_prompt: batchSteps.value.includes('prompts') ? batchDenseVideo.value : false,
          dense_frame_prompt: batchSteps.value.includes('prompts') ? batchDenseFrame.value : false,
          dense_prompt: batchSteps.value.includes('prompts') && (batchDenseVideo.value || batchDenseFrame.value),
          video_max_sec: batchVideoMax.value,
          dialogue_extra_sec: batchDialogueExtra.value,
        },
      });
      batchOpen.value = false;
      const name = batchMode.value === 'video' ? '批量视频' : '批量生成';
      const segments = Number(started?.started) || 1;
      if (segments > 1) ElMessage.success(reset ? `${name}重置已同时开始 ${segments} 段` : `${name}已同时开始 ${segments} 段`);
      else ElMessage.success(reset ? `${name}重置已开始，一个快照做完再进入下一个` : `${name}已开始，一个快照做完再进入下一个`);
    } catch (err) {
      ElMessage.error(err.message || '没有开始');
    } finally {
      batchStarting.value = false;
    }
  }
  function promptMemoryKey() {
    const importId = selectedBoard.value?.importId;
    if (!projectKey() || !importId) return '';
    return `cartoon-prompt-fails:${projectKey()}:${importId}`;
  }
  function restorePromptSummary() {
    lastPromptSummary.value = null;
    promptFailRows.value = [];
    const key = promptMemoryKey();
    if (!key) return;
    try {
      const saved = JSON.parse(sessionStorage.getItem(key) || 'null');
      if (!saved) return;
      lastPromptSummary.value = {
        succeeded: Number(saved.succeeded) || 0,
        failed: Number(saved.failed) || 0,
        skipped: Number(saved.skipped) || 0,
      };
      promptFailRows.value = Array.isArray(saved.rows) ? saved.rows : [];
    } catch {
      lastPromptSummary.value = null;
    }
  }
  function rememberPromptRun(succeeded, failed, skipped, rows) {
    lastPromptSummary.value = { succeeded, failed, skipped };
    promptFailRows.value = rows;
    const key = promptMemoryKey();
    if (!key) return;
    try {
      sessionStorage.setItem(key, JSON.stringify({ succeeded, failed, skipped, rows }));
    } catch {
      // 浏览器不让写时，这一页仍看得到
    }
  }
  async function loadPromptFails() {
    const importId = selectedBoard.value?.importId;
    if (!projectKey() || !importId) return;
    promptFailLoading.value = true;
    try {
      const rows = await request(`/projects/${projectKey()}/imports/${importId}/prompt-failures`);
      promptFailRows.value = Array.isArray(rows) ? rows : [];
    } catch (err) {
      ElMessage.error(err.message || '失败原因没有读出来');
    } finally {
      promptFailLoading.value = false;
    }
  }
  async function openPromptFails(preferMemory) {
    promptFailOpen.value = true;
    if (preferMemory && promptFailRows.value.length) return;
    await loadPromptFails();
  }
  watch(selectedImportKey, () => {
    scriptPage.value = 1;
    boardPage.value = 1;
    framePage.value = 1;
    restorePromptSummary();
  });
  function boardImportId() {
    const current = selectedBoard.value;
    if (!current) return '';
    return current.importId == null ? '0' : String(current.importId);
  }
  async function loadBoardIndex() {
    const importId = boardImportId();
    if (!importId || !projectKey()) {
      boardShots.value = [];
      boardShotTotal.value = 0;
      return;
    }
    const rows = await request(`/projects/${projectKey()}/imports/${importId}/shot-index`);
    boardShots.value = Array.isArray(rows) ? rows : [];
    boardShotTotal.value = boardShots.value.length;
  }
  async function loadBoardPage(page) {
    const importId = boardImportId();
    const serial = ++box.boardFetchSerial;
    if (!importId || !projectKey()) {
      boardPageRows.value = [];
      boardShotTotal.value = 0;
      boardShotLoading.value = false;
      return;
    }
    boardShotLoading.value = true;
    try {
      const data = await request(`/projects/${projectKey()}/imports/${importId}/shots`, {
        params: { page: page || boardPage.value || 1, pageSize: boardPageSize.value, view: 'table' },
      });
      if (serial !== box.boardFetchSerial) return;
      boardPageRows.value = Array.isArray(data?.list) ? data.list : [];
      boardShotTotal.value = Number(data?.total) || 0;
      if (data?.page && Number(data.page) !== boardPage.value) boardPage.value = Number(data.page) || 1;
    } catch (err) {
      if (serial !== box.boardFetchSerial) return;
      ElMessage.error(err.message || '镜头表没有刷新');
    } finally {
      if (serial === box.boardFetchSerial) boardShotLoading.value = false;
    }
  }
  async function loadFramePage(page, silent = false) {
    const importId = boardImportId();
    const serial = ++box.boardFetchSerial;
    if (!importId || !projectKey()) {
      framePageRows.value = [];
      frameTotal.value = 0;
      framePaneLoading.value = false;
      return;
    }
    if (!silent) framePaneLoading.value = true;
    try {
      const data = await request(`/projects/${projectKey()}/imports/${importId}/shots`, {
        params: { page: page || framePage.value || 1, pageSize: framePageSize.value, view: 'frames' },
      });
      if (serial !== box.boardFetchSerial) return;
      framePageRows.value = Array.isArray(data?.list) ? data.list : [];
      frameTotal.value = Number(data?.total) || 0;
      if (data?.page && Number(data.page) !== framePage.value) framePage.value = Number(data.page) || 1;
    } catch (err) {
      if (serial !== box.boardFetchSerial) return;
      ElMessage.error(err.message || '首尾帧没有刷新');
    } finally {
      if (serial === box.boardFetchSerial) framePaneLoading.value = false;
    }
  }
  async function loadRecordPane() {
    recordPaneLoading.value = true;
    try {
      await box.syncServerRuns?.();
      const noteId = props.pipelineRun?.id;
      if (noteId) await pullSliceLog(noteId);
    } catch (err) {
      ElMessage.error(err.message || '执行记录没有刷新');
    } finally {
      recordPaneLoading.value = false;
    }
  }
  async function loadShotTab() {
    if (step.value !== 4) return;
    ensureBoard();
    await loadBoardIndex();
    if (shotTab.value === 'frames') {
      await loadFramePage(framePage.value);
      resumeFrameWatch();
    } else if (shotTab.value === 'log') await loadRecordPane();
    else await loadBoardPage(boardPage.value);
  }
  function changeBoardPage(page) {
    boardPage.value = Number(page) || 1;
    loadBoardPage(boardPage.value);
  }
  function changeBoardSize() {
    boardPage.value = 1;
    loadBoardPage(1);
  }
  function changeFramePage(page) {
    framePage.value = Number(page) || 1;
    loadFramePage(framePage.value);
  }
  function changeFrameSize() {
    framePage.value = 1;
    loadFramePage(1);
  }
  function openBoardCard(key) {
    selectedImportKey.value = String(key || '');
    boardPage.value = 1;
    framePage.value = 1;
    loadShotTab().catch(err => ElMessage.error(err.message || '没有刷新这一章'));
  }
  async function loadScriptShots(page, importId) {
    const id = importId || scriptSnapshot.value?.id;
    const serial = ++box.scriptShotSerial;
    if (!id || !projectKey()) {
      scriptShotRows.value = [];
      scriptShotTotal.value = 0;
      scriptShotCoverage.value = [];
      scriptShotLoading.value = false;
      return;
    }
    scriptShotLoading.value = true;
    try {
      const data = await request(`/projects/${projectKey()}/imports/${id}/shots`, {
        params: { page: page || 1, pageSize: scriptPageSize.value },
      });
      if (serial !== box.scriptShotSerial) return;
      scriptShotRows.value = Array.isArray(data?.list) ? data.list : [];
      scriptShotTotal.value = Number(data?.total) || 0;
      scriptShotCoverage.value = Array.isArray(data?.coverage) ? data.coverage : [];
      shotTotals[String(id)] = scriptShotTotal.value;
      if (data?.page && Number(data.page) !== scriptPage.value) {
        box.scriptShotPaging = true;
        scriptPage.value = Number(data.page) || 1;
        box.scriptShotPaging = false;
      }
    } catch (err) {
      if (serial !== box.scriptShotSerial) return;
      ElMessage.error(err.message || '分镜表没有刷新');
    } finally {
      if (serial === box.scriptShotSerial) scriptShotLoading.value = false;
    }
  }
  function changeScriptShotPage(page) {
    if (box.scriptShotPaging || box.scriptShotSizing) return;
    const next = Number(page) || 1;
    scriptPage.value = next;
    loadScriptShots(next);
  }
  function changeScriptShotSize() {
    box.scriptShotSizing = true;
    scriptPage.value = 1;
    loadScriptShots(1);
    nextTick(() => { box.scriptShotSizing = false; });
  }
  function ensureBoard() {
    const items = boardItems.value;
    if (!items.length) {
      selectedImportKey.value = '';
      return;
    }
    if (!items.some(item => item.key === selectedImportKey.value)) {
      const live = items.find(item => !item.deleted) || items[0];
      selectedImportKey.value = live.key;
    }
  }
  function hasOverride(row, field) {
    return Array.isArray(row.overridden_fields) && row.overridden_fields.includes(field);
  }
  function openShotDrawer(row, mode, tab = 'text') {
    const frames = mode === 'frames';
    shotDrawerMode.value = mode === 'detail' ? 'detail' : 'edit';
    shotDrawerSurface.value = frames ? 'frames' : (mode === 'detail' ? 'all' : 'edit');
    shotDrawerTab.value = tab === 'frames' ? 'frames' : 'text';
    generateShotId.value = String(row.id);
    generateOpen.value = true;
  }
  function frameEndSrc(row) {
    if (!row?.end_frame_mtime) return '';
    return `${resolveApiBase()}/projects/${projectKey()}/shots/${row.id}/frame/end?v=${row.end_frame_mtime}`;
  }
  function boardFrameSrc(row, which) {
    const version = which === 'end' ? row?.board_end_mtime : row?.board_start_mtime;
    if (!version) return '';
    const kind = which === 'end' ? 'board-end' : 'board-start';
    return `${resolveApiBase()}/projects/${projectKey()}/shots/${row.id}/frame/${kind}?v=${version}`;
  }
  function boardSceneKey(row) {
    const index = Number(row?.scene_index);
    if (Number.isInteger(index) && index > 0) return `n:${index}`;
    const label = String(row?.scene_label || '').trim();
    return label ? `l:${label}` : '';
  }
  function previousBoardShot(row) {
    if (row?.prev_frame) return row.prev_frame;
    const shots = framePageRows.value.length ? framePageRows.value : boardShots.value;
    const index = shots.findIndex(item => String(item.id) === String(row?.id));
    if (index <= 0) return null;
    const prev = shots[index - 1];
    const key = boardSceneKey(row);
    if (!key || key !== boardSceneKey(prev)) return null;
    return prev;
  }
  function shownBoardStart(row) {
    if (row?.board_start_mtime) return { src: boardFrameSrc(row, 'start'), label: '本次首帧' };
    if (row?.manual_frame_path) return { src: box.frameSrc(row, 'manual'), label: '指定首帧' };
    const prev = previousBoardShot(row);
    if (prev?.board_end_mtime) return { src: boardFrameSrc(prev, 'end'), label: '上镜本次尾帧' };
    if (prev?.end_frame_mtime) return { src: frameEndSrc(prev), label: '上镜指定尾帧' };
    return { src: '', label: '首帧' };
  }
  function shownBoardEnd(row) {
    if (row?.board_end_mtime) return { src: boardFrameSrc(row, 'end'), label: '本次尾帧' };
    if (row?.end_frame_mtime) return { src: frameEndSrc(row), label: '指定尾帧' };
    return { src: '', label: '尾帧' };
  }
  function boardOwnSrc(row, side) {
    if (side === 'end') return row?.board_end_mtime ? boardFrameSrc(row, 'end') : '';
    return row?.board_start_mtime ? boardFrameSrc(row, 'start') : '';
  }
  const boardPreviewUrl = ref('');
  function previewBoardFrame(src) {
    boardPreviewUrl.value = src || '';
  }
  async function removeBoardFrame(row, side) {
    if (!row?.id || !boardOwnSrc(row, side) || sideBusy(row, side)) return;
    const label = side === 'end' ? '本次尾帧' : '本次首帧';
    const target = side === 'end' ? 'board-end' : 'board-start';
    try {
      await ElMessageBox.confirm(`删除这一镜的${label}？这一格会空出来。`, '删除本次帧', {
        type: 'warning',
        confirmButtonText: '删除',
        cancelButtonText: '取消',
      });
    } catch {
      return;
    }
    try {
      await request(`/projects/${projectKey()}/shots/${row.id}/frame/${target}`, { method: 'delete' });
      ElMessage.success(`已删除${label}`);
      await load();
    } catch (err) {
      ElMessage.error(err.message || '没有删除');
    }
  }
  async function uploadBoardFrame(row, side, uploadFile) {
    const shown = side === 'end' ? shownBoardEnd(row) : shownBoardStart(row);
    if (!row?.id || shown.src || sideBusy(row, side)) return;
    const raw = uploadFile?.raw;
    if (!raw || (raw.type && ![ 'image/png', 'image/jpeg', 'image/webp' ].includes(raw.type))) {
      ElMessage.warning('请上传 png、jpg 或 webp');
      return;
    }
    const target = side === 'end' ? 'board-end' : 'board-start';
    try {
      const data = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('没有读到图片'));
        reader.readAsDataURL(raw);
      });
      await request(`/projects/${projectKey()}/shots/${row.id}/frame`, {
        method: 'post',
        data: { data_base64: data, target },
      });
      ElMessage.success(side === 'end' ? '已上传本次尾帧' : '已上传本次首帧');
      await load();
    } catch (err) {
      ElMessage.error(err.message || '没有上传');
    }
  }
  function hasCarryStart(row) {
    const prev = previousBoardShot(row);
    return Boolean(prev?.board_end_mtime || prev?.end_frame_mtime);
  }
  function sideBusy(row, side) {
    return frameSideBusy[`${row?.id}:${side}`] === true;
  }
  function stopBoardSideWatch() {
    stopFrameWatch();
  }
  function watchBoardShot() {
    startFrameWatch(true);
  }
  async function generateBoardSide(row, side) {
    if (!row?.id || sideBusy(row, side)) return;
    const key = `${row.id}:${side}`;
    frameSideBusy[key] = true;
    try {
      await request(`/projects/${projectKey()}/shots/${row.id}/frame-board`, {
        method: 'post',
        data: { side },
      });
      ElMessage.success(side === 'end' ? '已开始生成尾帧' : '已开始生成首帧');
      watchBoardShot();
    } catch (err) {
      ElMessage.error(err.message || '没有开始');
    } finally {
      frameSideBusy[key] = false;
    }
  }
  async function takeCarryFrame(row) {
    if (!row?.id) return;
    try {
      await request(`/projects/${projectKey()}/shots/${row.id}/frame`, {
        method: 'post',
        data: { source: 'carry', target: 'board-start' },
      });
      ElMessage.success('已取上镜尾帧作为这一镜首帧');
      await load();
    } catch (err) {
      ElMessage.error(err.message || '没有取到上镜尾帧');
    }
  }
  async function confirmFrameBoard() {
    const ids = boardShots.value.filter(row => row && !row.disabled).map(row => row.id);
    if (!ids.length) {
      ElMessage.warning('没有可确认的镜头');
      return;
    }
    frameBoardConfirming.value = true;
    try {
      const saved = await request(`/projects/${projectKey()}/frame-board/confirm`, {
        method: 'post',
        data: { shot_ids: ids },
      });
      ElMessage.success(`已写成指定首帧 ${saved?.start_count || 0} 条，指定尾帧 ${saved?.end_count || 0} 条`);
      await load();
    } catch (err) {
      ElMessage.error(err.message || '没有写成指定帧');
    } finally {
      frameBoardConfirming.value = false;
    }
  }
  function syncFrameBoardSize() {
    const workflow = box.frameBoardWorkflow.value;
    if (!workflow) return;
    const h3 = /minimax/i.test(String(workflow.name || ''));
    if (h3 && !(Number(workflow.width) > 0) && !(Number(workflow.height) > 0)) {
      frameBoardWidth.value = 0;
      frameBoardHeight.value = 0;
      return;
    }
    if (Number(workflow.width) > 0) frameBoardWidth.value = Number(workflow.width);
    if (Number(workflow.height) > 0) frameBoardHeight.value = Number(workflow.height);
  }
  async function openFrameBoard() {
    frameBoardSides.value = [ 'start', 'end' ];
    frameBoardOpen.value = true;
    if (frameBoardWorkflows.value.length) {
      if (!frameBoardWorkflowId.value) {
        frameBoardWorkflowId.value = box.frameBoardEditWorkflows.value[0]?.id || box.frameBoardTextWorkflows.value[0]?.id || null;
      }
      syncFrameBoardSize();
      return;
    }
    frameBoardLoading.value = true;
    try {
      const data = await request('/generate-inputs');
      frameBoardWorkflows.value = (data?.workflows || []).filter(row => row.media === 'image' && !/反推|改图/.test(row.name || ''));
      frameBoardWorkflowId.value = box.frameBoardEditWorkflows.value[0]?.id || box.frameBoardTextWorkflows.value[0]?.id || null;
      syncFrameBoardSize();
    } catch (err) {
      ElMessage.error(err.message || '生图工作流没有读到');
    } finally {
      frameBoardLoading.value = false;
    }
  }
  function stopFrameBoardWatch() {
    stopFrameWatch();
  }
  function watchFrameBoard() {
    startFrameWatch(true);
  }
  function stopFrameWatch() {
    if (typeof box.frameStatusStop === 'function') box.frameStatusStop();
    box.frameStatusStop = null;
    box.frameStatusStamp = '';
    box.frameStatusSeen = false;
    box.frameStatusExpect = false;
    box.frameStatusMisses = 0;
    box.frameStatusKeys = [];
    box.frameStatusDone = 0;
  }
  function applyFrameStatus(running) {
    const mine = frameWorkOf(running, projectKey());
    const keys = mine.map(item => item.key);
    const board = mine.find(item => item.kind === 'frame-board');
    const done = Number(board?.done) || 0;
    if (mine.length) {
      box.frameStatusSeen = true;
      box.frameStatusMisses = 0;
    }
    const prevKeys = Array.isArray(box.frameStatusKeys) ? box.frameStatusKeys : [];
    const disappeared = prevKeys.some(key => !keys.includes(key));
    const doneUp = done > (Number(box.frameStatusDone) || 0);
    let finished = false;
    if (!mine.length && (box.frameStatusSeen || box.frameStatusExpect)) {
      if (!box.frameStatusSeen && box.frameStatusExpect) {
        box.frameStatusMisses = (Number(box.frameStatusMisses) || 0) + 1;
        if (box.frameStatusMisses < 2) return;
      }
      finished = true;
    }
    box.frameStatusKeys = keys;
    box.frameStatusDone = done;
    box.frameStatusStamp = workStamp(mine);
    if ((disappeared || doneUp || finished) && step.value === 4 && shotTab.value === 'frames') {
      loadFramePage(framePage.value, true).catch(() => {});
    }
    if (finished) stopFrameWatch();
  }
  function startFrameWatch(expectLive) {
    box.frameStatusExpect = Boolean(expectLive) || box.frameStatusExpect;
    if (box.frameStatusStop) return;
    box.frameStatusStamp = '';
    box.frameStatusSeen = false;
    box.frameStatusMisses = 0;
    box.frameStatusKeys = [];
    box.frameStatusDone = 0;
    box.frameStatusStop = watchTaskStatus(applyFrameStatus);
  }
  async function resumeFrameWatch() {
    if (!projectKey() || step.value !== 4) return;
    try {
      const running = await peekTaskStatus(projectKey());
      if (frameWorkOf(running, projectKey()).length) startFrameWatch(false);
    } catch {
      // 进页时问不到就等下一次生成再盯
    }
  }
  async function runFrameBoard() {
    if (frameBoardRunning.value) return;
    if (!frameBoardSides.value.length) {
      ElMessage.warning('请选择首帧或尾帧');
      return;
    }
    if (!frameBoardWorkflowId.value) {
      ElMessage.warning('请选择生图工作流');
      return;
    }
    const width = Number(frameBoardWidth.value);
    const height = Number(frameBoardHeight.value);
    const h3Size = box.frameBoardH3.value && box.frameBoardSizeOptions.value.some(item => item.width === width && item.height === height);
    const sizeOk = h3Size || ((!width && !height) || [ width, height ].every(value => Number.isInteger(value) && value > 0));
    if (!sizeOk) {
      ElMessage.warning(box.frameBoardH3.value ? '请选择分辨率' : '请填写宽和高');
      return;
    }
    const shots = boardShots.value.filter(row => row && !row.disabled);
    if (!shots.length) {
      ElMessage.warning('没有可生成的镜头');
      return;
    }
    frameBoardRunning.value = true;
    try {
      await request(`/projects/${projectKey()}/frame-board/generate`, {
        method: 'post',
        data: {
          workflow_id: frameBoardWorkflowId.value,
          width,
          height,
          sides: frameBoardSides.value,
          shot_ids: shots.map(row => row.id),
        },
      });
      frameBoardOpen.value = false;
      ElMessage.success('已开始生成首尾帧');
      watchFrameBoard();
    } catch (err) {
      ElMessage.error(err.message || '没有开始');
    } finally {
      frameBoardRunning.value = false;
    }
  }
  function runnableShots(rows) {
    return (rows || []).filter(row => row && !row.disabled);
  }
  async function toggleShotEnabled(row, enabled) {
    if (!row?.id || shotSwitchingId.value) return;
    shotSwitchingId.value = row.id;
    const disabled = enabled !== true;
    try {
      await request(`/shots/${row.id}/disabled`, {
        method: 'put',
        data: { disabled },
      });
      row.disabled = disabled;
      boardShots.value.forEach(item => {
        if (String(item.id) === String(row.id)) item.disabled = disabled;
      });
      boardPageRows.value.forEach(item => {
        if (String(item.id) === String(row.id)) item.disabled = disabled;
      });
      framePageRows.value.forEach(item => {
        if (String(item.id) === String(row.id)) item.disabled = disabled;
      });
      scriptShotRows.value.forEach(item => {
        if (String(item.id) === String(row.id)) item.disabled = disabled;
      });
    } catch (err) {
      ElMessage.error(err.message || '没有改停用状态');
    } finally {
      shotSwitchingId.value = 0;
    }
  }
  function pinnedSentence(row, chapterBody) {
    const chapter = (detail.value?.imports || []).find(item => String(item.id) === String(row.import_id));
    const body = String(chapterBody || chapter?.body || '');
    const line = String(row.dialogue || '').trim();
    if (!body || !line || !body.includes(line)) return '';
    const parts = body.split(/(?<=[。！？!?；;\n])/);
    return (parts.find(part => part.includes(line)) || line).trim();
  }
  async function removeShotGroup(item) {
    try {
      const extra = item.importId == null ? '' : '左侧这条快照也会一并去掉。';
      await ElMessageBox.confirm(
        `删除「${item.title}」的 ${item.count} 条分镜？分镜上的提示词、资产绑定、配音和产物会一起删除。${extra}`,
        '删除分镜',
        { type: 'warning', confirmButtonText: '删除', cancelButtonText: '取消' },
      );
    } catch {
      return;
    }
    try {
      await request(`/projects/${projectKey()}/shots/purge`, {
        method: 'post',
        data: { import_id: item.importId },
      });
      await load();
      ElMessage.success(item.importId == null ? '已删除未关联的分镜和产物' : '已删除快照、分镜和产物');
    } catch (err) {
      ElMessage.error(err.message);
    }
  }
  function openShotOutputs() {
    const id = generateShotId.value;
    if (!id) return;
    generateOpen.value = false;
    openOutputs({ id });
  }
  function openOutputs(row) {
    if (embedded.value) {
      router.replace({ query: { node: 'preview', shot: String(row.id) } });
      return;
    }
    router.push({ path: `/projects/${projectKey()}/shots/${row.id}/outputs`, query: { from: 'work' } });
  }
  function fillProject() {
    const project = detail.value?.project;
    if (!project) return;
    projectForm.name = project.name || '';
    projectForm.source_novel_id = project.source_novel_id ? String(project.source_novel_id) : '';
    projectForm.visual_style = project.visual_style || '';
    projectForm.style_layers = { ...(project.style_layers || {}) };
    projectForm.topics = topicsOfProject(project);
    projectForm.era_note = project.era_note || '';
  }
  async function loadChapters(novelId) {
    chapters.value = [];
    if (!novelId) return;
    chapters.value = await request(`/novel-catalog/${novelId}/chapters`).catch(() => []);
  }
  async function loadNovelBrief(novelId) {
    novelBrief.value = null;
    if (!novelId) return;
    novelLoading.value = true;
    try {
      novelBrief.value = await request(`/novel-catalog/${novelId}`);
    } catch (err) {
      novelBrief.value = null;
      ElMessage.warning(err.message || '小说基础信息没有加载出来');
    } finally {
      novelLoading.value = false;
    }
  }
  async function loadPackages(novelId) {
    packageDesk.value = null;
    if (!novelId) return;
    try {
      packageDesk.value = await request(`/novel-catalog/${novelId}/packages`);
      if (!packageVersion.value && packageDesk.value?.versions?.length) {
        packageVersion.value = packageDesk.value.versions[0].version;
      }
    } catch {
      packageDesk.value = null;
    }
  }
  function onPackageVersion() {
    chapterId.value = '';
  }
  async function onNovelChange() {
    chapterId.value = '';
    packageVersion.value = null;
    await Promise.all([
      loadChapters(projectForm.source_novel_id),
      loadNovelBrief(projectForm.source_novel_id),
      loadPackages(projectForm.source_novel_id),
    ]);
  }
  async function load() {
    const id = projectKey();
    if (!id) return;
    detail.value = await request(`/projects/${id}/board`);
    Object.keys(shotTotals).forEach(key => delete shotTotals[key]);
    fillProject();
    ensureBoard();
    await loadPackages(projectForm.source_novel_id);
    if (step.value === 3) await ensureScriptSnapshot();
    if (step.value === 4) await loadShotTab();
  }
  async function refreshLiveShots() {
    const id = projectKey();
    if (!id) return;
    if (step.value === 4) await loadShotTab();
    const importId = scriptSnapshot.value?.id;
    if (!importId) return;
    const page = await request(`/projects/${id}/imports/${importId}/shots`, {
      params: { page: scriptPage.value || 1, pageSize: scriptPageSize.value },
    });
    scriptShotRows.value = Array.isArray(page?.list) ? page.list : scriptShotRows.value;
    scriptShotTotal.value = Number(page?.total) || 0;
    shotTotals[String(importId)] = scriptShotTotal.value;
  }
  async function pullSliceLog(noteId) {
    if (!noteId || !projectKey()) return;
    const row = await request(`/projects/${projectKey()}/full-auto/${noteId}`);
    liveSliceLog.value = Array.isArray(row?.log) ? row.log : [];
  }
  function watchLiveShots(noteId) {
    let last = '';
    return watchTaskStatus(running => {
      const mine = projectWork(running, projectKey()).filter(item => (
        (item.kind === 'claim' && (item.work === 'outline' || item.work === 'script'))
        || (item.kind === 'note' && (!noteId || Number(item.run_id) === Number(noteId)))
      ));
      const stamp = workStamp(mine);
      if (stamp === last) return;
      last = stamp;
      refreshLiveShots().catch(() => {});
      if (noteId) pullSliceLog(noteId).catch(() => {});
    });
  }
  const takeRunPulse = createPulseGate();
  const takeJobPulse = createPulseGate();
  async function refreshForPulse(kind) {
    const runImport = props.pipelineRun?.import_id;
    if (kind === 'script') {
      await load();
      const key = runImport || scriptSnapshot.value?.id || selectedImportKey.value;
      if (key) await loadScriptSnapshot(key);
      return;
    }
    if (kind === 'storyboard') {
      await refreshLiveShots();
      if (scriptSnapshot.value?.id) await loadScriptShots(scriptPage.value);
      return;
    }
    if (kind === 'prompt' || kind === 'workflow') {
      await load();
      if (scriptSnapshot.value?.id) await loadScriptShots(scriptPage.value);
      return;
    }
    if (kind === 'profile' || kind === 'asset' || kind === 'video') {
      await load();
    }
  }
  watch(() => props.pipelineRun?.data_seq, (seq) => {
    takeRunPulse(seq, props.pipelineRun?.data_kind, refreshForPulse);
  });
  function openScriptCard(key) {
    const id = String(key || '');
    if (!id) return;
    if (id === String(selectedImportKey.value || '') && String(scriptSnapshot.value?.id || '') === id) return;
    loadScriptSnapshot(id);
  }
  function ensureScriptSnapshot() {
    const items = scriptBoardItems.value;
    if (!items.length) {
      box.scriptFetchSerial += 1;
      box.scriptShotSerial += 1;
      scriptSnapshot.value = null;
      scriptShotRows.value = [];
      scriptShotTotal.value = 0;
      scriptShotCoverage.value = [];
      scriptSnapshotLoading.value = false;
      scriptShotLoading.value = false;
      return;
    }
    const key = items.some(item => item.key === selectedImportKey.value) ? selectedImportKey.value : items[0].key;
    return loadScriptSnapshot(key);
  }
  async function loadScriptSnapshot(key) {
    const id = String(key || '');
    const serial = ++box.scriptFetchSerial;
    if (!id || !projectKey()) {
      scriptSnapshot.value = null;
      scriptSnapshotLoading.value = false;
      return;
    }
    selectedImportKey.value = id;
    scriptSnapshotLoading.value = true;
    try {
      const row = await request(`/projects/${projectKey()}/imports/${id}`);
      if (serial !== box.scriptFetchSerial) return;
      scriptSnapshot.value = row && typeof row === 'object' ? row : null;
      await loadScriptShots(scriptPage.value, id);
    } catch (err) {
      if (serial !== box.scriptFetchSerial) return;
      scriptSnapshot.value = null;
      scriptShotRows.value = [];
      scriptShotTotal.value = 0;
      scriptShotCoverage.value = [];
      ElMessage.error(err.message);
    } finally {
      if (serial === box.scriptFetchSerial) scriptSnapshotLoading.value = false;
    }
  }
  box.snapSize = snapSize;
  box.syncBatchSize = syncBatchSize;
  box.openSnapshotDelete = openSnapshotDelete;
  box.submitSnapshotDelete = submitSnapshotDelete;
  box.openSnapshotBatch = openSnapshotBatch;
  box.submitSnapshotBatch = submitSnapshotBatch;
  box.promptMemoryKey = promptMemoryKey;
  box.restorePromptSummary = restorePromptSummary;
  box.rememberPromptRun = rememberPromptRun;
  box.loadPromptFails = loadPromptFails;
  box.openPromptFails = openPromptFails;
  box.openBoardCard = openBoardCard;
  box.loadScriptShots = loadScriptShots;
  box.changeScriptShotPage = changeScriptShotPage;
  box.changeScriptShotSize = changeScriptShotSize;
  box.ensureBoard = ensureBoard;
  box.hasOverride = hasOverride;
  box.openShotDrawer = openShotDrawer;
  box.frameEndSrc = frameEndSrc;
  box.boardFrameSrc = boardFrameSrc;
  box.boardSceneKey = boardSceneKey;
  box.previousBoardShot = previousBoardShot;
  box.shownBoardStart = shownBoardStart;
  box.shownBoardEnd = shownBoardEnd;
  box.boardOwnSrc = boardOwnSrc;
  box.boardPreviewUrl = boardPreviewUrl;
  box.previewBoardFrame = previewBoardFrame;
  box.removeBoardFrame = removeBoardFrame;
  box.uploadBoardFrame = uploadBoardFrame;
  box.hasCarryStart = hasCarryStart;
  box.sideBusy = sideBusy;
  box.stopBoardSideWatch = stopBoardSideWatch;
  box.watchBoardShot = watchBoardShot;
  box.generateBoardSide = generateBoardSide;
  box.takeCarryFrame = takeCarryFrame;
  box.confirmFrameBoard = confirmFrameBoard;
  box.syncFrameBoardSize = syncFrameBoardSize;
  box.openFrameBoard = openFrameBoard;
  box.stopFrameBoardWatch = stopFrameBoardWatch;
  box.watchFrameBoard = watchFrameBoard;
  box.stopFrameWatch = stopFrameWatch;
  box.resumeFrameWatch = resumeFrameWatch;
  box.runFrameBoard = runFrameBoard;
  box.runnableShots = runnableShots;
  box.toggleShotEnabled = toggleShotEnabled;
  box.pinnedSentence = pinnedSentence;
  box.removeShotGroup = removeShotGroup;
  box.openShotOutputs = openShotOutputs;
  box.openOutputs = openOutputs;
  box.fillProject = fillProject;
  box.loadChapters = loadChapters;
  box.loadNovelBrief = loadNovelBrief;
  box.loadPackages = loadPackages;
  box.onPackageVersion = onPackageVersion;
  box.onNovelChange = onNovelChange;
  box.load = load;
  box.loadShotTab = loadShotTab;
  box.loadBoardIndex = loadBoardIndex;
  box.loadBoardPage = loadBoardPage;
  box.loadFramePage = loadFramePage;
  box.loadRecordPane = loadRecordPane;
  box.changeBoardPage = changeBoardPage;
  box.changeBoardSize = changeBoardSize;
  box.changeFramePage = changeFramePage;
  box.changeFrameSize = changeFrameSize;
  box.refreshLiveShots = refreshLiveShots;
  box.pullSliceLog = pullSliceLog;
  box.watchLiveShots = watchLiveShots;
  box.takeRunPulse = takeRunPulse;
  box.takeJobPulse = takeJobPulse;
  box.refreshForPulse = refreshForPulse;
  box.openScriptCard = openScriptCard;
  box.ensureScriptSnapshot = ensureScriptSnapshot;
  box.loadScriptSnapshot = loadScriptSnapshot;
}
