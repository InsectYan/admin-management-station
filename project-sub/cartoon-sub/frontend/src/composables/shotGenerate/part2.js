import { computed, nextTick, onUnmounted, reactive, ref, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { request, resolveApiBase } from '../../services/apiConfig.js';
import { durationLimitsOf, fitDurationSec, promptCoveredMs } from '../../lib/promptDuration.js';
import { composedProjectStyle } from '../../utils/visualStyles.js';
import { sceneSubmitText, assetSubmitText } from '../../lib/sceneSpace.js';
import { watchTaskStatus } from '../../lib/taskStatus.js';

export function installShotGeneratePart2(box) {
  const { pickedNames, kindLabel, cardFact, pictureLock, shot, choices, imageFrame, inWorkbench, router, route, projectId, shotId, files, imageLists, slots, frameSrc, IMAGE_TYPES, runRegionLoad, sizeOptions, moveOptions, projectStyle, projectAssets, assetKey, assetIds, assetMarks, refmodPicks, promptText, frameStartText, frameEndText, frameAssetTouched, syncFrameAssets, negativeText, shotSizes, cameraMoves, durationSec, chapterTitle, fillStage, contracts, packs, videoWorkflowId, imageWorkflowId, media, workflowId, frameWorkflowId, frameWidth, frameHeight, projectKey, generating, readOnly, refmodFilesPayload, savingAssets, stagePayload, props, emit } = box;
  function composeCondition(assets, shotPrompt, pictures, packRows, lock) {
    const rows = lock ? assets.filter(asset => asset.kind === 'character' || asset.kind === 'scene') : assets;
    const lines = [];
    const entries = [];
    rows.forEach(asset => {
      const pack = packRows.find(item => item.asset_id === asset.id);
      const names = pictures && pack ? pickedNames(asset.id, pack) : [];
      const scene = asset.kind === 'scene';
      const who = lock
        ? `${scene ? '场景' : '角色'}「${asset.name}」`
        : `${kindLabel(asset.kind)}「${asset.name}」`;
      const fallback = names.length ? '' : (scene ? sceneSubmitText(asset) : assetSubmitText(asset));
      if (names.length) {
        names.forEach(name => {
          const note = String(pack?.notes?.[name] || '').trim();
          const fact = scene ? '' : cardFact(asset);
          entries.push({
            name: asset.name,
            scene,
            note: note || `${scene ? '场景' : '人物'}「${asset.name}」设定总图`,
            fact,
          });
        });
        return;
      }
      if (lock) {
        lines.push(scene
          ? `${who}。锁定这个场景的空间、陈设和结构，本段画面保持一致`
          : `${who}。锁定这张脸、体态和服装，本段画面保持一致`);
        const fact = scene ? '' : cardFact(asset);
        if (fact) lines.push(fact);
        if (scene && fallback) lines.push(fallback);
        return;
      }
      lines.push(who);
      if (fallback) lines.push(fallback);
    });
    const locked = pictureLock(entries);
    if (locked) lines.unshift(locked);
    const shot = String(shotPrompt || '').trim();
    if (!lines.length) return shot;
    if (lock) return [ lines.join('\n'), shot ].filter(Boolean).join('\n');
    return [ lines.join('\n'), shot ? `镜头：${shot}` : '' ].filter(Boolean).join('\n');
  }
  function workflowLabel(item) {
    const duplicated = choices.value.filter(row => row.name === item.name).length > 1;
    return duplicated ? `${item.name} #${item.id}` : item.name;
  }
  const jobLive = ref(false);
  const jobPercent = ref(0);
  const frameResults = reactive({ start: null, end: null });
  const replacingFrame = ref(false);
  const frameJobTarget = ref('');
  const jobMax = ref(0);
  const jobNote = ref('');
  const jobKind = ref('');
  const jobWaiting = computed(() => jobLive.value && jobPercent.value === 0 && jobMax.value === 0);
  const frameJobLive = computed(() => jobLive.value && (frameJobTarget.value === 'start' || frameJobTarget.value === 'end'));
  const jobHeading = computed(() => {
    if (frameJobTarget.value === 'start') return '首帧';
    if (frameJobTarget.value === 'end') return '尾帧';
    if (jobKind.value === 'video') return '生视频';
    if (jobKind.value === 'image') return '生图';
    return '';
  });
  const shownFrameResult = computed(() => frameResults[imageFrame.value] || null);
  function progressText(task) {
    if (task.status === 'saving') return '正在保存产物';
    if (task.phase === 'queued') {
      return task.queue_ahead > 0 ? `排队，前面还有 ${task.queue_ahead} 个` : '排队中';
    }
    if (task.progress_max > 0) {
      const node = task.node ? `节点 ${task.node} ` : '';
      return `${node}${task.progress_value}/${task.progress_max}`;
    }
    if (task.node) return `节点 ${task.node}，等待这一步的步数`;
    return '正在生成，等待 ComfyUI 回报步数';
  }
  function statusLabel(status) {
    return { queued: '排队', running: '生成中', saving: '生成中', success: '成功', failed: '失败', cancelled: '已停止' }[status] || status;
  }
  box.activeTaskId = '';
  box.generateAbort = null;
  box.haltQuiet = false;
  function publishRunning(live, taskId) {
    emit('running', { live: Boolean(live), taskId: taskId || box.activeTaskId || '' });
  }
  function isStop(err) {
    return err?.code === 'ERR_CANCELED'
      || err?.name === 'CanceledError'
      || err?.name === 'AbortError'
      || [ 'canceled', '已停止' ].includes(err?.message);
  }
  function back() {
    if (inWorkbench.value) {
      router.replace({ query: { node: 'storyboard' } });
      return;
    }
    if (route.query.from === 'work') {
      router.push({ path: `/projects/${projectId.value}/work`, query: { step: '4' } });
      return;
    }
    router.push({ path: `/projects/${projectId.value}`, query: { tab: route.query.tab || '3' } });
  }
  function rollSeed() {
    const digits = 8 + Math.floor(Math.random() * 3);
    const min = 10 ** (digits - 1);
    return min + Math.floor(Math.random() * (10 ** digits - min));
  }
  function openAssets() {
    if (inWorkbench.value) {
      router.replace({ query: { node: 'assets' } });
      return;
    }
    router.push({ path: `/projects/${projectId.value}`, query: { tab: 'assets' } });
  }
  function openOutputs() {
    if (inWorkbench.value) {
      router.replace({ query: { node: 'preview', shot: String(shotId.value) } });
      return;
    }
    router.push({
      path: `/projects/${projectId.value}/shots/${shotId.value}/outputs`,
      query: { from: route.query.from || 'detail', tab: route.query.tab || '3' },
    });
  }
  function stopPoll() {
    box.pollToken += 1;
    if (typeof box.pollTimer === 'function') box.pollTimer();
    else if (box.pollTimer) clearInterval(box.pollTimer);
    box.pollTimer = null;
  }
  function resetFiles() {
    Object.keys(files).forEach(key => { delete files[key]; });
    Object.keys(imageLists).forEach(key => { delete imageLists[key]; });
    primeStoredFrames();
  }
  function primeStoredFrames() {
    const start = slots.value.find(slot => slot.role === 'start');
    if (start) {
      const which = shot.value?.manual_frame_path ? 'manual' : (shot.value?.first_frame_path ? 'auto' : '');
      if (which) {
        imageLists[start.id] = [{
          name: which === 'manual' ? '指定首帧' : '上镜尾帧',
          url: frameSrc(which),
          status: 'success',
          uid: which,
        }];
      }
    }
    const end = slots.value.find(slot => slot.role === 'end');
    if (end && frameSrc('end')) {
      imageLists[end.id] = [{
        name: '指定尾帧',
        url: frameSrc('end'),
        status: 'success',
        uid: 'end',
      }];
    }
  }
  function ensureList(slotId) {
    if (!imageLists[slotId]) imageLists[slotId] = [];
  }
  function readImage(slot, file) {
    if (!file) return;
    if (file.type && !IMAGE_TYPES.has(file.type)) {
      ElMessage.warning('请上传 png、jpg 或 webp');
      imageLists[slot.id] = [];
      delete files[slot.id];
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const data = String(reader.result || '');
      files[slot.id] = { filename: file.name, data_base64: data };
      if (slot.role === 'start') storeManual(data, 'start');
      if (slot.role === 'end') storeManual(data, 'end');
    };
    reader.readAsDataURL(file);
  }
  function onImage(slot, uploadFile) {
    ensureList(slot.id);
    readImage(slot, uploadFile?.raw);
  }
  function clearImage(slot) {
    delete files[slot.id];
  }
  async function storeManual(dataUrl, target = 'start') {
    try {
      const saved = await request(`/projects/${projectId.value}/shots/${shotId.value}/frame`, {
        method: 'post',
        data: { data_base64: dataUrl, target },
      });
      if (shot.value && target === 'end') shot.value.end_frame_mtime = Date.now();
      else if (shot.value) {
        shot.value.manual_frame_path = saved?.manual_frame_path || 'frames/manual.png';
        shot.value.manual_frame_mtime = Date.now();
      }
      emit('saved');
    } catch (err) {
      ElMessage.error(err.message || (target === 'end' ? '尾帧没有记下' : '首帧没有记下'));
    }
  }
  function replaceImage(slot, picked) {
    const file = picked?.[0];
    if (!file) return;
    imageLists[slot.id] = [{
      name: file.name,
      url: URL.createObjectURL(file),
      status: 'ready',
      uid: Date.now(),
      raw: file,
    }];
    readImage(slot, file);
  }
  async function load() {
    await runRegionLoad(async () => {
    const [board, found, meta] = await Promise.all([
      request(`/projects/${projectId.value}/board`),
      request(`/projects/${projectId.value}/shots/${shotId.value}`),
      request('/meta').catch(() => null),
    ]);
    const detail = {
      project: board?.project,
      assets: board?.assets || [],
      imports: board?.imports || [],
      bindings: found?.bindings || [],
      tasks: found?.tasks || [],
    };
    if (meta?.shot_sizes?.length) sizeOptions.value = meta.shot_sizes;
    if (meta?.camera_moves?.length) moveOptions.value = meta.camera_moves;
    projectStyle.value = composedProjectStyle(
      meta?.visual_styles,
      meta?.style_classes,
      detail.project?.visual_style,
      detail.project?.style_layers,
    );
    if (!found?.id) {
      ElMessage.error('分镜不存在');
      if (!props.plain) back();
      return;
    }
    shot.value = found;
    projectAssets.value = detail.assets || [];
    const bound = (detail.bindings || [])
      .filter(item => String(item.shot_id) === String(found.id))
      .map(item => item.asset_id);
    const nextAssetIds = bound.filter(id => projectAssets.value.some(asset => asset.id === id && [ 'character', 'scene', 'prop' ].includes(asset.kind) && !asset.disabled));
    box.savedAssetKey = assetKey(nextAssetIds);
    assetIds.value = nextAssetIds;
    assetMarks.value = (Array.isArray(found.asset_marks) ? found.asset_marks : []).filter(item => item.state === 'have');
    const picks = {};
    (detail.bindings || []).filter(item => String(item.shot_id) === String(found.id)).forEach(item => {
      if (item.refmod_files == null || item.refmod_files === '') return;
      try {
        const names = JSON.parse(item.refmod_files);
        if (Array.isArray(names)) picks[String(item.asset_id)] = names;
      } catch {
        // 旧绑定没有图集选择时，默认用全部参考图。
      }
    });
    refmodPicks.value = picks;
    promptText.value = found.prompt?.positive_zh || '';
    frameStartText.value = found.prompt?.frame_start_zh || '';
    frameEndText.value = found.prompt?.frame_end_zh || '';
    frameAssetTouched.start = false;
    frameAssetTouched.end = false;
    syncFrameAssets('start');
    syncFrameAssets('end');
    box.applyFrameForm(found.frame_form);
    negativeText.value = found.prompt?.negative_zh || '';
    shotSizes.value = Array.isArray(found.shot_sizes) && found.shot_sizes.length ? found.shot_sizes.slice() : [ '中景' ];
    cameraMoves.value = Array.isArray(found.camera_moves) && found.camera_moves.length
      ? found.camera_moves.slice()
      : String(found.camera_move || '固定').split(/[,，、|/]+/).map(item => item.trim()).filter(Boolean);
    const covered = promptCoveredMs(found.prompt?.positive_zh);
    const proposed = covered
      ? covered / 1000
      : (Number(found.duration_ms) > 0 ? Number(found.duration_ms) / 1000 : 10);
    durationSec.value = fitDurationSec(proposed, found.dialogue, proposed, durationLimitsOf(found));
    const chapter = found.import || (detail.imports || []).find(item => String(item.id) === String(found.import_id));
    chapterTitle.value = chapter?.chapter_title || '未关联快照';
    fillStage(chapter?.script_data || {}, found.stage_notes);
    try {
      contracts.value = await request('/generate-inputs');
      packs.value = await request(`/projects/${projectId.value}/refmods`) || [];
      const savedVideo = (contracts.value.workflows || []).find(item => item.id === Number(found.workflow_id) && item.media === 'video');
      const savedImage = (contracts.value.workflows || []).find(item => item.id === Number(found.image_workflow_id) && item.media === 'image')
        || (contracts.value.workflows || []).find(item => item.id === Number(found.workflow_id) && item.media === 'image');
      videoWorkflowId.value = savedVideo?.id || null;
      imageWorkflowId.value = savedImage?.id || null;
      box.keepFrameSize = Boolean(box.restoreFrameSize);
      box.echoing = true;
      media.value = 'video';
      workflowId.value = videoWorkflowId.value;
      if (imageWorkflowId.value) frameWorkflowId.value = imageWorkflowId.value;
      box.echoing = false;
      if (!workflowId.value) pickDefault('video');
      const live = (detail.tasks || [])
        .filter(item => String(item.shot_id) === String(found.id) && [ 'queued', 'running', 'saving' ].includes(item.status))
        .sort((a, b) => Number(b.id) - Number(a.id))[0];
      if (live) {
        const part = live.generation?.part;
        if (part === 'start' || part === 'end') frameJobTarget.value = part;
        jobKind.value = [ 'video', 'i2v', 't2v', 'refmod' ].includes(live.kind) ? 'video' : 'image';
        const workflow = (contracts.value.workflows || []).find(item => item.id === live.precheck_workflow_id);
        if (workflow) {
          box.echoing = true;
          media.value = workflow.media || 'video';
          workflowId.value = workflow.id;
          box.echoing = false;
        }
        beginPoll(live);
      }
    } catch (err) {
      ElMessage.error(err.message);
    }
    primeStoredFrames();
    box.ensureFrameWorkflow();
    if (box.restoreFrameSize) {
      frameWidth.value = box.restoreFrameSize.width;
      frameHeight.value = box.restoreFrameSize.height;
    }
    nextTick(() => { box.keepFrameSize = false; });
    });
  }
  box.echoing = false;
  box.rememberWorkflow = true;
  function pickDefault(nextMedia) {
    const remembered = nextMedia === 'video' ? videoWorkflowId.value : imageWorkflowId.value;
    const list = (contracts.value.workflows || []).filter(item => item.media === nextMedia);
    if (remembered && list.some(item => item.id === remembered)) {
      box.rememberWorkflow = false;
      workflowId.value = remembered;
      box.rememberWorkflow = true;
      return;
    }
    const nameOf = item => String(item?.name || '');
    const flf = nextMedia === 'video'
      ? (list.find(item => nameOf(item) === '满血-h3-8步-首尾帧[RefMod]')
        || list.find(item => /满血-h3-8步/.test(nameOf(item)) && nameOf(item).includes('首尾帧') && /\[refmod\]/i.test(nameOf(item)))
        || list.find(item => nameOf(item).includes('首尾帧') && /\[refmod\]/i.test(nameOf(item))))
      : null;
    const preferred = nextMedia === 'image' ? contracts.value.image?.workflow_id : null;
    const found = flf || list.find(item => item.id === preferred) || list[0];
    box.rememberWorkflow = false;
    workflowId.value = found ? found.id : null;
    box.rememberWorkflow = true;
  }
  function jobPercentOf(task) {
    if (!task) return 0;
    if (task.status === 'success') return 100;
    if (task.status === 'saving') return 99;
    const max = Number(task.progress_max) || 0;
    const value = Number(task.progress_value) || 0;
    if (max > 0) return Math.min(99, Math.round((value / max) * 100));
    const percent = Number(task.progress_percent);
    return Number.isFinite(percent) ? Math.min(99, Math.max(0, Math.round(percent))) : 0;
  }
  function beginPoll(task) {
    stopPoll();
    const id = projectKey();
    const taskId = task.id;
    box.activeTaskId = taskId;
    jobLive.value = true;
    if ([ 'video', 'i2v', 't2v', 'refmod' ].includes(task?.kind)) jobKind.value = 'video';
    else if (task?.kind === 'image') jobKind.value = 'image';
    if (task?.generation?.part === 'start' || task?.generation?.part === 'end') frameJobTarget.value = task.generation.part;
    publishRunning(true, taskId);
    jobPercent.value = jobPercentOf(task);
    jobMax.value = Number(task?.progress_max) || 0;
    jobNote.value = progressText(task);
    if (!id) return;
    const ticket = box.pollToken;
    let seen = false;
    let misses = 0;
    box.pollTimer = watchTaskStatus(async running => {
      if (ticket !== box.pollToken) return;
      const live = (running || []).find(item => item.kind === 'task' && Number(item.task_id) === Number(taskId));
      if (live) {
        seen = true;
        misses = 0;
        jobPercent.value = jobPercentOf(live);
        jobMax.value = Number(live.progress_max) || 0;
        jobNote.value = progressText(live);
        return;
      }
      if (!seen) {
        misses += 1;
        if (misses < 2) return;
      }
      try {
        const latest = await request(`/tasks/${taskId}`);
        if (ticket !== box.pollToken) return;
        if (!latest || [ 'queued', 'running', 'saving' ].includes(latest.status)) {
          if (!latest) return;
          jobPercent.value = jobPercentOf(latest);
          jobMax.value = Number(latest.progress_max) || 0;
          jobNote.value = progressText(latest);
          return;
        }
        stopPoll();
        jobPercent.value = latest.status === 'success' ? 100 : 0;
        jobLive.value = false;
        publishRunning(false, taskId);
        const frameTarget = frameJobTarget.value;
        frameJobTarget.value = '';
        if (latest.status === 'success') {
          if (frameTarget) await adoptFrameOutput(latest, frameTarget);
          ElMessage.success('生成成功');
          emit('saved');
        }
        else if (latest.status === 'cancelled') {
          jobNote.value = '已停止';
          if (!box.haltQuiet) ElMessage.info(latest.error_message || '已停止');
        } else if (!box.haltQuiet) ElMessage.error(latest.error_message || statusLabel(latest.status));
      } catch (err) {
        if (ticket !== box.pollToken) return;
        stopPoll();
        jobLive.value = false;
        frameJobTarget.value = '';
        publishRunning(false, taskId);
        if (!box.haltQuiet && !isStop(err)) ElMessage.error(err.message);
      }
    });
  }
  function frameOutputOf(task) {
    const output = (task?.outputs || []).find(item => item?.id && item.media_kind !== 'video');
    if (!output) return null;
    return {
      url: `${resolveApiBase()}/outputs/${output.id}/file?v=${output.id}`,
      outputId: output.id,
    };
  }
  async function adoptFrameOutput(task, target) {
    if (target !== 'start' && target !== 'end') return;
    let found = frameOutputOf(task);
    if (!found) {
      const latest = await request(`/tasks/${task.id}`);
      found = frameOutputOf(latest);
    }
    if (found) frameResults[target] = found;
  }
  async function refreshShotFrames() {
    const found = await request(`/projects/${projectId.value}/shots/${shotId.value}`);
    if (!found || !shot.value) return;
    shot.value.manual_frame_path = found.manual_frame_path;
    shot.value.manual_frame_mtime = found.manual_frame_mtime;
    shot.value.manual_frame_width = found.manual_frame_width;
    shot.value.manual_frame_height = found.manual_frame_height;
    shot.value.end_frame_mtime = found.end_frame_mtime;
    shot.value.end_frame_width = found.end_frame_width;
    shot.value.end_frame_height = found.end_frame_height;
    shot.value.board_start_mtime = found.board_start_mtime;
    shot.value.board_end_mtime = found.board_end_mtime;
    primeStoredFrames();
  }
  async function replaceDesignatedFrame() {
    const target = imageFrame.value === 'end' ? 'end' : 'start';
    const result = frameResults[target];
    if (!result?.outputId) return;
    replacingFrame.value = true;
    try {
      await request(`/projects/${projectId.value}/shots/${shotId.value}/frame`, {
        method: 'post',
        data: { output_id: result.outputId, target, also_board: true },
      });
      await refreshShotFrames();
      emit('saved');
      ElMessage.success(target === 'end' ? '已替换指定尾帧和本次尾帧' : '已替换指定首帧和本次首帧');
    } catch (err) {
      ElMessage.error(err.message || '没有替换');
    } finally {
      replacingFrame.value = false;
    }
  }
  async function haltJob() {
    box.haltQuiet = true;
    box.generateAbort?.abort();
    stopPoll();
    generating.value = false;
    frameJobTarget.value = '';
    jobLive.value = false;
    jobNote.value = '已停止';
    const taskId = box.activeTaskId;
    publishRunning(false, taskId);
    const id = projectKey();
    const sid = shotId.value;
    if (!id || !sid) return;
    try {
      await request(`/projects/${id}/shots/${sid}/generate/stop`, {
        method: 'post',
        data: taskId ? { task_id: taskId } : {},
      });
    } catch (err) {
      if (!isStop(err)) ElMessage.error(err.message || '没有停止');
    }
  }
  async function persistAssetLinks() {
    if (readOnly.value || !shotId.value || !projectId.value) return;
    const key = assetKey(assetIds.value);
    if (key === box.savedAssetKey) return;
    try {
      const saved = await request(`/projects/${projectId.value}/shots/${shotId.value}/assets`, {
        method: 'put',
        data: {
          asset_ids: assetIds.value,
          refmod_files: refmodFilesPayload(),
        },
      });
      box.savedAssetKey = key;
      assetMarks.value = (saved?.marks || []).filter(item => item.state === 'have');
      const fields = new Set(Array.isArray(shot.value?.overridden_fields) ? shot.value.overridden_fields : []);
      fields.add('assets');
      if (shot.value) shot.value.overridden_fields = [ ...fields ];
      emit('saved');
    } catch (err) {
      ElMessage.error(err.message || '关联资产没有保存');
    }
  }
  function scheduleAssetSave() {
    clearTimeout(box.assetSaveTimer);
    box.assetSaveTimer = setTimeout(() => { persistAssetLinks(); }, 350);
  }
  async function saveAssets() {
    savingAssets.value = true;
    try {
      await request(`/shots/${shotId.value}`, {
        method: 'put',
        data: {
          shot_sizes: shotSizes.value,
          camera_moves: cameraMoves.value,
          duration_sec: Number(durationSec.value) || undefined,
          ...(videoWorkflowId.value ? { workflow_id: videoWorkflowId.value } : {}),
          ...(imageWorkflowId.value ? { image_workflow_id: imageWorkflowId.value } : {}),
          stage_notes: stagePayload(),
          positive_zh: promptText.value,
          frame_start_zh: frameStartText.value,
          frame_end_zh: frameEndText.value,
          negative_zh: negativeText.value,
        },
      });
      const saved = await request(`/projects/${projectId.value}/shots/${shotId.value}/assets`, {
        method: 'put',
        data: {
          asset_ids: assetIds.value,
          positive_zh: promptText.value,
          frame_start_zh: frameStartText.value,
          frame_end_zh: frameEndText.value,
          negative_zh: negativeText.value,
          description: shot.value?.description || '',
          dialogue: shot.value?.dialogue || '',
          refmod_files: refmodFilesPayload(),
        },
      });
      assetMarks.value = (saved?.marks || []).filter(item => item.state === 'have');
      box.savedAssetKey = assetKey(assetIds.value);
      ElMessage.success('已保存');
      emit('saved');
    } catch (err) {
      ElMessage.error(err.message);
    } finally {
      savingAssets.value = false;
    }
  }
  box.composeCondition = composeCondition;
  box.workflowLabel = workflowLabel;
  box.jobLive = jobLive;
  box.jobPercent = jobPercent;
  box.frameResults = frameResults;
  box.replacingFrame = replacingFrame;
  box.frameJobTarget = frameJobTarget;
  box.jobMax = jobMax;
  box.jobNote = jobNote;
  box.jobKind = jobKind;
  box.jobWaiting = jobWaiting;
  box.frameJobLive = frameJobLive;
  box.jobHeading = jobHeading;
  box.shownFrameResult = shownFrameResult;
  box.progressText = progressText;
  box.statusLabel = statusLabel;
  box.publishRunning = publishRunning;
  box.isStop = isStop;
  box.back = back;
  box.rollSeed = rollSeed;
  box.openAssets = openAssets;
  box.openOutputs = openOutputs;
  box.stopPoll = stopPoll;
  box.resetFiles = resetFiles;
  box.primeStoredFrames = primeStoredFrames;
  box.ensureList = ensureList;
  box.readImage = readImage;
  box.onImage = onImage;
  box.clearImage = clearImage;
  box.storeManual = storeManual;
  box.replaceImage = replaceImage;
  box.load = load;
  box.pickDefault = pickDefault;
  box.jobPercentOf = jobPercentOf;
  box.beginPoll = beginPoll;
  box.frameOutputOf = frameOutputOf;
  box.adoptFrameOutput = adoptFrameOutput;
  box.refreshShotFrames = refreshShotFrames;
  box.replaceDesignatedFrame = replaceDesignatedFrame;
  box.haltJob = haltJob;
  box.persistAssetLinks = persistAssetLinks;
  box.scheduleAssetSave = scheduleAssetSave;
  box.saveAssets = saveAssets;
}
