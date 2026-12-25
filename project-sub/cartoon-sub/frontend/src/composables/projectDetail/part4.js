import { computed, nextTick, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { request, resolveApiBase } from '../../services/apiConfig.js';
import { clearLlmPin, pinLlmSession } from '../../utils/llmProfileSession.js';
import { framePromptText, hasPromptSet } from '../../lib/framePrompt.js';

export function installProjectDetailPart4(box) {
  const { lockJob, projectKey, draftingId, selectedImportKey, load, isStop, unlockJob, detail, outliningId, openFlowNote, finishFlowNote, watchLiveShots, fillProject, pullSliceLog, selectedScriptImport, promptFormShot, promptFormImportId, promptFormPart, promptFormOpen, stopError, ensureBoard, writeNote, pause, isMissingPositive, selectedBoard, ensureShotSizes, cameraMovesOf, shotDurationSeed, videoAutoSome, videoAutoIds, runnableShots, boardShots, videoAutoGenerateEnd, videoAutoFace, videoAutoAll, videoAutoOpen, autoVideo, runMark, autoRecords, shot, videoResetCount, videoResetGenerateEnd, videoResetFace, videoResetFrameId, videoResetOpen, videoResetWorkflows, videoResetLoading, allResetCount, allResetGenerateEnd, allResetFace, allResetDenseVideo, allResetDenseFrame, allResetVideoMax, allResetDialogueExtra, allResetOpen, promptStops, allStops, bumpStops, recordPage, autoPrompt, openRecord, rememberPromptRun, promptFailOpen, shotMoveImport, shotMoveId, shotMoveAfter, shotMoveOpen } = box;
  const promptAutoOpen = ref(false);
  const promptAutoMode = ref('prompt');
  const promptAutoFresh = ref(false);
  const promptAutoDenseVideo = ref(false);
  const promptAutoDenseFrame = ref(false);
  async function generateScript(item) {
    const token = lockJob();
    if (!projectKey()) {
      ElMessage.error('项目编号丢了');
      return;
    }
    draftingId.value = item.id;
    ElMessage.info('正在把小说改成剧本，再拆场次…');
    try {
      const data = await request(`/projects/${projectKey()}/imports/${item.id}/draft/script`, {
        method: 'post',
        timeout: 7200000,
      });
      await request(`/projects/${projectKey()}/imports/${item.id}/draft/script/apply`, {
        method: 'post',
        data: { script_data: data.script_data },
      });
      selectedImportKey.value = String(item.id);
      await load();
      ElMessage.success('剧本已生成，可点「查看剧本」');
    } catch (err) {
      if (!isStop(err)) ElMessage.error(err.message);
    } finally {
      draftingId.value = null;
      unlockJob(token);
    }
  }
  async function generateShotOutline(item) {
    const existingCount = Number(item?.shot_count) || (detail.value?.shots || []).filter(shotRow => String(shotRow.import_id) === String(item.id)).length;
    let replace = false;
    if (existingCount) {
      try {
        await ElMessageBox.confirm(
          `该快照已有 ${existingCount} 条分镜。重新拆分会删除旧分镜后写入新列表，镜头页也会同步。`,
          '重新拆分分镜',
          { type: 'warning', confirmButtonText: '替换并拆分', cancelButtonText: '取消' },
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
    outliningId.value = item.id;
    const note = await openFlowNote('storyboard', item.id, '正在拆分分镜');
    if (note) pinLlmSession(note);
    await finishFlowNote(note?.id, 'running', '正在拆分分镜', [ 'script' ], 'storyboard');
    const stopWatch = watchLiveShots(note?.id);
    ElMessage.info('正在按剧本拆分分镜并落库（5—15 秒/段）…');
    try {
      const data = await request(`/projects/${projectKey()}/imports/${item.id}/draft/shot-outline`, {
        method: 'post',
        timeout: 7200000,
        data: { replace },
      });
      selectedImportKey.value = String(item.id);
      await load();
      selectedImportKey.value = String(item.id);
      const importId = String(item.id);
      const summary = (detail.value?.imports || []).find(shotRow => String(shotRow.id) === importId);
      const count = Number(summary?.shot_count) || 0;
      if (!count) {
        const total = Number(detail.value?.shot_total) || 0;
        const created = Number(data?.created) || 0;
        const message = created > 0
          ? `后端称已创建 ${created} 条，但当前快照 ${importId} 下仍看不到（项目共 ${total} 条）。请刷新页面。`
          : '拆分未写入镜头。请确认已重启后端；若刚升级，刷新后再点一次「拆分分镜」。';
        await finishFlowNote(note?.id, 'failed', message);
        ElMessage.error(message);
        return;
      }
      await finishFlowNote(note?.id, 'success', `已落库 ${count} 段分镜`);
      ElMessage.success(`已落库 ${count} 段分镜（镜头ID 已生成），刷新后仍会保留；请逐行点「生成分镜提示词」`);
      await nextTick();
      document.getElementById('script-shot-table')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
      if (isStop(err)) {
        await finishFlowNote(note?.id, 'stopped', '已停止');
        return;
      }
      await finishFlowNote(note?.id, 'failed', err.message || '拆分分镜失败');
      ElMessage.error(err.message);
    } finally {
      stopWatch();
      clearLlmPin();
      outliningId.value = null;
      unlockJob(token);
      if (note?.id) await pullSliceLog(note.id).catch(() => {});
    }
  }
  async function clearScriptShots(item) {
    try {
      await ElMessageBox.confirm(
        '一键清除将清空该剧本下全部分镜（镜头页同步清空），提示词与产物一并删除。',
        '一键清除分镜',
        { type: 'warning', confirmButtonText: '删除全部', cancelButtonText: '取消' },
      );
    } catch {
      return;
    }
    try {
      await request(`/projects/${projectKey()}/imports/${item.id}/shots/clear`, { method: 'post' });
      await load();
      ElMessage.success('已清空分镜');
    } catch (err) {
      ElMessage.error(err.message);
    }
  }
  function expandOutlineRow(row) {
    const item = selectedScriptImport.value;
    if (!item || !row?.description?.trim()) {
      ElMessage.warning('请先填写本段涵盖的剧本内容');
      return;
    }
    if (!projectKey()) {
      ElMessage.error('项目编号丢了');
      return;
    }
    promptFormShot.value = row;
    promptFormImportId.value = item.id;
    promptFormPart.value = 'positive';
    promptFormOpen.value = true;
  }
  function switchPromptFormPart(part) {
    promptFormPart.value = part;
  }
  function rollSeed() {
    const digits = 8 + Math.floor(Math.random() * 3);
    const min = 10 ** (digits - 1);
    return min + Math.floor(Math.random() * (10 ** digits - min));
  }
  function taskNote(task) {
    if (!task) return '';
    if (task.status === 'saving') return '正在保存产物';
    if (task.phase === 'queued') return task.queue_ahead > 0 ? `排队，前面还有 ${task.queue_ahead} 个` : '排队中';
    if (task.progress_max > 0) return `${task.progress_value || 0}/${task.progress_max}`;
    return { queued: '排队中', running: '生成中', success: '完成', failed: task.error_message || '失败' }[task.status] || '';
  }
  async function waitTask(taskId, item, signal) {
    for (;;) {
      if (signal?.aborted) throw stopError();
      const fresh = await request(`/projects/${projectKey()}`, { signal });
      detail.value = fresh;
      ensureBoard();
      const latest = (fresh.tasks || []).find(row => String(row.id) === String(taskId));
      if (!latest) throw new Error('任务记录消失');
      writeNote(item, taskNote(latest));
      if (latest.status === 'cancelled') throw stopError();
      if ([ 'queued', 'running', 'saving' ].includes(latest.status)) {
        await pause(3000, signal);
        continue;
      }
      if (latest.status !== 'success') {
        const err = new Error(latest.error_message || '视频生成失败');
        if (isMissingPositive(err)) err.skip = true;
        throw err;
      }
      return latest;
    }
  }
  function hasBothPrompts(row) {
    return hasPromptSet(row?.prompt);
  }
  function promptDurationPayload(row, options = {}) {
    if (options.videoMax != null || options.dialogueExtra != null) {
      return {
        video_max_sec: options.videoMax,
        dialogue_extra_sec: options.dialogueExtra,
      };
    }
    return {
      video_max_sec: row?.video_max_sec,
      dialogue_extra_sec: row?.dialogue_extra_sec,
    };
  }
  async function runPromptShot(row, item, signal, fresh = false, options = {}) {
    if (!fresh && hasBothPrompts(row)) {
      const err = new Error(`${row.shot_code || row.id} 已有视频提示词、首尾帧提示词和负向提示词`);
      err.skip = true;
      throw err;
    }
    const current = selectedBoard.value;
    if (!current?.importId) throw new Error('未关联快照不能生成提示词');
    item.status = '进行中';
    const sizes = ensureShotSizes(row);
    const moves = cameraMovesOf(row);
    if (signal?.aborted) throw stopError();
    writeNote(item, '等待服务端写回提示词');
    try {
      await request(`/projects/${projectKey()}/imports/${current.importId}/draft/shot-expand`, {
        method: 'post',
        timeout: 7200000,
        signal,
        data: {
          shot_id: row.id,
          coverage: row.description,
          description: row.description,
          dialogue: row.dialogue,
          duration_sec: shotDurationSeed(row),
          shot_sizes: sizes,
          shot_size: sizes.join(','),
          camera_moves: moves,
          camera_move: moves.join(','),
          dense_video_prompt: options.denseVideoPrompt === true,
          dense_frame_prompt: options.denseFramePrompt === true,
          dense_prompt: options.denseVideoPrompt === true || options.denseFramePrompt === true,
          ...promptDurationPayload(row, options),
        },
      });
      await load();
      const saved = await request(`/projects/${projectKey()}/shots/${row.id}`);
      if (!saved?.prompt?.positive_zh || !saved?.prompt?.frame_start_zh || !saved?.prompt?.frame_end_zh) {
        throw new Error(`${row.shot_code || row.id} 没有写回视频提示词或首尾帧提示词`);
      }
      item.status = '完成';
      writeNote(item, saved.prompt.negative_zh ? '已写回提示词' : '负向提示词未写回');
    } catch (err) {
      if (isStop(err) || signal?.aborted) throw stopError();
      try { await load(); } catch { /* 失败后仍刷新已写入的提示词 */ }
      throw err;
    }
  }
  async function runVideoShot(row, item, signal) {
    item.status = '进行中';
    await load();
    const saved = await request(`/projects/${projectKey()}/shots/${row.id}`);
    if (!String(saved?.prompt?.positive_zh || '').trim()) {
      const err = new Error(`${row.shot_code || row.id} 没有视频提示词`);
      err.skip = true;
      throw err;
    }
    const live = (saved.tasks || [])
      .filter(task => String(task.shot_id) === String(row.id) && [ 'queued', 'running', 'saving' ].includes(task.status))
      .sort((a, b) => Number(b.id) - Number(a.id))[0];
    if (live) {
      writeNote(item, '已有生成任务，等待完成');
      await waitTask(live.id, item, signal);
      item.status = '完成';
      writeNote(item, '视频已生成');
      return;
    }
    const inputs = await request('/generate-inputs', { signal });
    const workflows = inputs.workflows || [];
    const workflow = workflows.find(entry => entry.id === Number(saved?.workflow_id) && entry.media === 'video');
    if (!workflow) throw new Error(`${row.shot_code || row.id} 还没有生视频工作流`);
    const bound = (saved.bindings || []).map(entry => Number(entry.asset_id));
    const kind = /\[refmod\]/i.test(workflow.name) ? 'refmod' : 't2v';
    const seed = rollSeed();
    writeNote(item, `种子 ${seed}`);
    const task = await request(`/projects/${projectKey()}/shots/${row.id}/generate?kind=${kind}`, {
      method: 'post',
      signal,
      data: {
        positive_zh: saved.prompt.positive_zh,
        negative_zh: saved.prompt.negative_zh || '',
        workflow_id: workflow.id,
        asset_ids: bound,
        duration_sec: shotDurationSeed(saved) || 10,
        seed,
      },
    });
    if (task?.status === 'cancelled') throw stopError();
    if (!task?.id) throw new Error('没有拿到生成任务');
    if (task.status === 'failed') {
      const err = new Error(task.error_message || '视频生成失败');
      if (isMissingPositive(err)) err.skip = true;
      throw err;
    }
    if (task.status !== 'success') await waitTask(task.id, item, signal);
    await load();
    item.status = '完成';
    writeNote(item, '视频已生成');
  }
  function toggleVideoAutoAll(checked) {
    videoAutoSome.value = false;
    videoAutoIds.value = checked ? runnableShots(boardShots.value).map(row => row.id) : [];
  }
  async function openVideoAuto() {
    const shots = runnableShots(boardShots.value);
    if (!shots.length) {
      ElMessage.error(boardShots.value.length ? '这些镜头都已停用' : '当前快照没有镜头');
      return;
    }
    videoAutoIds.value = shots.map(row => row.id);
    videoAutoGenerateEnd.value = true;
    videoAutoFace.value = true;
    videoAutoAll.value = true;
    videoAutoSome.value = false;
    videoAutoOpen.value = true;
  }
  function jobClock(value) {
    const date = value ? new Date(value) : new Date();
    if (Number.isNaN(date.getTime())) return '';
    const pad = part => String(part).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  }
  function jobRecords(job) {
    const label = { success: '成功', failed: '失败', skipped: '跳过', stopped: '已停止', running: '进行中' };
    return (job?.items || []).filter(item => item.status !== 'pending').slice().reverse().map(item => ({
      id: `job-${item.id}`,
      at: jobClock(item.updated_at),
      shotCode: item.shot_code,
      action: '生成视频',
      result: label[item.status] || item.status,
      reason: item.reason || '',
    }));
  }
  function videoCursor(job) {
    const items = Array.isArray(job?.items) ? job.items : [];
    const runningAt = items.findIndex(item => item.status === 'running');
    if (runningAt >= 0) return runningAt;
    return items.filter(item => item.status !== 'pending' && item.status !== 'running').length;
  }
  function applyAutoJob(job) {
    if (!job || job.status !== 'running') return;
    const items = Array.isArray(job.items) ? job.items : [];
    const running = items.find(item => item.status === 'running');
    const round = String(running?.reason || '').match(/第\s*(\d+)\s*\/\s*(\d+)/);
    autoVideo.done = videoCursor(job);
    autoVideo.total = Number(job.total) || items.length || 0;
    autoVideo.active = 1;
    autoVideo.rounds = Math.max(1, Number(job.video_count) || (round ? Number(round[2]) : 1));
    autoVideo.round = round ? Number(round[1]) : 1;
    runMark.videoLive = true;
    runMark.serverJobId = job.id;
    autoRecords.value = jobRecords(job);
  }
  function finishedVideoBucket() {
    const done = Number(autoVideo.done) || 0;
    const total = Number(autoVideo.total) || 0;
    return total > 0 && done >= total;
  }
  function continuingBatch(liveTasks) {
    if (liveTasks.length !== 1) return null;
    const live = liveTasks[0];
    const shots = boardShots.value || [];
    const current = shots.find(item => String(item.id) === String(live.shot_id));
    if (!current) return null;
    const board = shots
      .filter(item => String(item.import_id || '') === String(current.import_id || ''))
      .slice()
      .sort((a, b) => (Number(a.list_order) - Number(b.list_order)) || (Number(a.id) - Number(b.id)));
    const latest = new Map();
    (detail.value?.tasks || []).forEach(task => {
      const key = String(task.shot_id);
      const prev = latest.get(key);
      if (!prev || Number(task.id) > Number(prev.id)) latest.set(key, task);
    });
    const liveAt = new Date(latest.get(String(current.id))?.created_at || 0).getTime();
    const runnable = board.filter(shot => !shot.disabled);
    let done = 0;
    for (const shot of runnable) {
      if (String(shot.id) === String(current.id)) return { done, total: runnable.length };
      const task = latest.get(String(shot.id));
      const at = new Date(task?.created_at || 0).getTime();
      if (!task || task.status !== 'success' || !liveAt || !at || at > liveAt || liveAt - at > 2 * 60 * 60 * 1000) return null;
      done += 1;
    }
    return null;
  }
  async function startServerVideo(shotIds, videoCount = 1, generateEnd = true, fresh = false, source = 'video', faceRefine = true, frameWorkflowId = null) {
    const count = Math.min(8, Math.max(1, Math.round(Number(videoCount) || 1)));
    const frameId = Number(frameWorkflowId);
    try {
      const job = await request(`/projects/${projectKey()}/auto-jobs`, {
        method: 'post',
        data: {
          shot_ids: shotIds,
          video_count: count,
          generate_end: generateEnd !== false,
          fresh: fresh === true,
          source: source === 'all' ? 'all' : 'video',
          face_refine: faceRefine !== false,
          ...(Number.isInteger(frameId) && frameId > 0 ? { frame_workflow_id: frameId } : {}),
        },
      });
      applyAutoJob(job);
      box.armServerPoll();
      ElMessage.success(count > 1
        ? `已提交 ${job?.total || shotIds.length} 个镜头，每个镜头 ${count} 条，按轮次生成。各用镜头上挂的生视频工作流`
        : `已提交 ${job?.total || shotIds.length} 条。各用镜头上挂的生视频工作流`);
      return job;
    } catch (err) {
      ElMessage.error(err.message || '没有提交');
      return null;
    }
  }
  function confirmVideoAuto() {
    const picked = new Set(videoAutoIds.value.map(id => String(id)));
    const chosen = boardShots.value.filter(row => picked.has(String(row.id)));
    if (!chosen.length) {
      ElMessage.error('请选择镜头');
      return;
    }
    videoAutoOpen.value = false;
    runAuto('video', chosen.map(row => row.id), false, {
      generateEnd: videoAutoGenerateEnd.value,
      faceRefine: videoAutoFace.value,
    });
  }
  async function openVideoReset() {
    if (!boardShots.value.length) {
      ElMessage.error('当前快照没有镜头');
      return;
    }
    videoResetCount.value = 1;
    videoResetGenerateEnd.value = true;
    videoResetFace.value = true;
    videoResetFrameId.value = null;
    videoResetOpen.value = true;
    if (videoResetWorkflows.value.length) return;
    videoResetLoading.value = true;
    try {
      const data = await request('/generate-inputs');
      videoResetWorkflows.value = (data?.workflows || []).filter(row => row.media === 'image' && !/反推|改图/.test(row.name || ''));
    } catch (err) {
      ElMessage.error(err.message || '没有读到生图工作流');
    } finally {
      videoResetLoading.value = false;
    }
  }
  function openAllReset() {
    if (!boardShots.value.length) {
      ElMessage.error('当前快照没有镜头');
      return;
    }
    allResetCount.value = 1;
    allResetGenerateEnd.value = true;
    allResetFace.value = true;
    allResetDenseVideo.value = false;
    allResetDenseFrame.value = false;
    allResetVideoMax.value = 15;
    allResetDialogueExtra.value = 5;
    allResetOpen.value = true;
  }
  async function confirmAllReset() {
    const shots = runnableShots(boardShots.value);
    const skipped = boardShots.value.length - shots.length;
    const count = Math.round(Number(allResetCount.value));
    if (!shots.length) {
      ElMessage.error(skipped ? '这些镜头都已停用' : '当前快照没有镜头');
      return;
    }
    if (!Number.isInteger(count) || count < 1 || count > 8) {
      ElMessage.error('生成次数需要是 1 到 8');
      return;
    }
    allResetOpen.value = false;
    if (skipped) ElMessage.info(`已跳过 ${skipped} 条停用镜头`);
    await runAuto('all', null, true, {
      videoCount: count,
      generateEnd: allResetGenerateEnd.value,
      faceRefine: allResetFace.value,
      denseVideoPrompt: allResetDenseVideo.value,
      denseFramePrompt: allResetDenseFrame.value,
      videoMax: allResetVideoMax.value,
      dialogueExtra: allResetDialogueExtra.value,
      quiet: true,
    });
  }
  async function confirmVideoReset() {
    const shots = runnableShots(boardShots.value);
    const skipped = boardShots.value.length - shots.length;
    const count = Math.round(Number(videoResetCount.value));
    if (!shots.length) {
      ElMessage.error(skipped ? '这些镜头都已停用' : '当前快照没有镜头');
      return;
    }
    if (!Number.isInteger(count) || count < 1 || count > 8) {
      ElMessage.error('生成次数需要是 1 到 8');
      return;
    }
    videoResetOpen.value = false;
    if (skipped) ElMessage.info(`已跳过 ${skipped} 条停用镜头`);
    await startServerVideo(shots.map(row => row.id), count, videoResetGenerateEnd.value, true, 'video', videoResetFace.value, videoResetFrameId.value);
  }
  function openPromptAuto(mode, fresh = false) {
    if (!boardShots.value.length) {
      ElMessage.error('当前快照没有镜头');
      return;
    }
    promptAutoMode.value = mode === 'all' ? 'all' : 'prompt';
    promptAutoFresh.value = fresh === true;
    promptAutoDenseVideo.value = false;
    promptAutoDenseFrame.value = false;
    promptAutoOpen.value = true;
  }
  async function confirmPromptAuto() {
    const mode = promptAutoMode.value === 'all' ? 'all' : 'prompt';
    const fresh = promptAutoFresh.value === true;
    promptAutoOpen.value = false;
    await runAuto(mode, null, fresh, {
      denseVideoPrompt: promptAutoDenseVideo.value === true,
      denseFramePrompt: promptAutoDenseFrame.value === true,
    });
  }
  async function resetAuto(mode) {
    const shots = boardShots.value;
    if (!shots.length) {
      ElMessage.error('当前快照没有镜头');
      return;
    }
    if (mode === 'prompt') {
      openPromptAuto('prompt', true);
      return;
    }
    const text = mode === 'video'
      ? '重置会重新生成当前快照里每一条镜头的视频。'
      : '重置会重写当前快照的全部提示词，并重新生成全部视频。';
    try {
      await ElMessageBox.confirm(text, '重置', { type: 'warning', confirmButtonText: '重新生成', cancelButtonText: '取消' });
    } catch {
      return;
    }
    if (mode === 'video') {
      runAuto('video', shots.map(row => row.id), true);
      return;
    }
    runAuto(mode, null, true);
  }
  async function runAuto(mode, selectedIds, fresh = false, options = {}) {
    if (!projectKey()) {
      ElMessage.error('项目编号丢了');
      return { stopped: true, failed: 0, skipped: 0, succeeded: 0 };
    }
    let shots = boardShots.value.slice();
    if (!shots.length) {
      ElMessage.error('当前快照没有镜头');
      return { stopped: true, failed: 0, skipped: 0, succeeded: 0 };
    }
    if (mode === 'video' && Array.isArray(selectedIds)) {
      const picked = new Set(selectedIds.map(id => String(id)));
      shots = shots.filter(row => picked.has(String(row.id)));
      if (!shots.length) {
        ElMessage.error('请选择镜头');
        return { stopped: true, failed: 0, skipped: 0, succeeded: 0 };
      }
    }
    const held = shots.filter(row => row.disabled).length;
    shots = runnableShots(shots);
    if (!shots.length) {
      ElMessage.error(held ? '这些镜头都已停用' : '当前快照没有镜头');
      return { stopped: true, failed: 0, skipped: 0, succeeded: 0 };
    }
    if (held && !options.quiet) ElMessage.info(`已跳过 ${held} 条停用镜头`);
    if (mode === 'video') {
      await startServerVideo(shots.map(row => row.id), 1, options.generateEnd !== false, fresh, 'video', options.faceRefine !== false);
      return;
    }
    const jobToken = lockJob();
    const token = ++runMark.token;
    const controller = new AbortController();
    const signal = controller.signal;
    if (mode === 'prompt') promptStops.add(controller);
    else {
      allStops.add(controller);
      runMark.running = true;
    }
    bumpStops();
    recordPage.value = 1;
    autoPrompt.done = 0;
    autoPrompt.total = mode === 'video' ? 0 : shots.length;
    autoVideo.done = 0;
    autoVideo.total = mode === 'prompt' || mode === 'all' ? 0 : shots.length;
    const queue = [];
    if (mode !== 'video') {
      shots.forEach(row => queue.push({
        key: `p-${row.id}-${token}`,
        shotId: row.id,
        shotCode: row.shot_code || String(row.id),
        kind: 'prompt',
        note: '',
      }));
    }
    if (mode !== 'prompt' && mode !== 'all') {
      shots.forEach(row => queue.push({
        key: `v-${row.id}-${token}`,
        shotId: row.id,
        shotCode: row.shot_code || String(row.id),
        kind: 'video',
        note: '',
      }));
    }
    let succeeded = 0;
    let failed = 0;
    let skipped = 0;
    let stopped = false;
    let noteId = 0;
    let handedOff = false;
    try {
      if (selectedBoard.value?.importId && (mode === 'prompt' || mode === 'all')) {
        const note = await openFlowNote(
          mode === 'prompt' ? 'prompt' : 'prompt_video',
          selectedBoard.value.importId,
          mode === 'prompt' ? '正在生成提示词' : '正在生成提示词和视频',
        );
        noteId = note?.id || 0;
        if (note) pinLlmSession(note);
      }
      for (const item of queue) {
        if (signal.aborted) break;
        const record = openRecord(item);
        item.record = record;
        try {
          const row = (boardShots.value || []).find(shotRow => String(shotRow.id) === String(item.shotId));
          if (!row) throw new Error('镜头已不在表格里');
          if (item.kind === 'prompt') await runPromptShot(row, item, signal, fresh, options);
          else await runVideoShot(row, item, signal);
          record.result = '成功';
          if (!record.reason) record.reason = item.kind === 'prompt' ? '已写回提示词' : '视频已生成';
          succeeded += 1;
        } catch (err) {
          if (isStop(err) || signal.aborted) {
            record.result = '已停止';
            record.reason = '已停止';
            stopped = true;
          } else if (err?.skip || (item.kind === 'video' && isMissingPositive(err))) {
            record.result = '跳过';
            record.reason = err?.message || (item.kind === 'prompt' ? '已有视频提示词、首尾帧提示词和负向提示词' : '没有视频提示词');
            skipped += 1;
          } else {
            record.result = '失败';
            record.reason = err?.message || '失败';
            failed += 1;
          }
        } finally {
          if (item.kind === 'prompt') autoPrompt.done += 1;
          else autoVideo.done += 1;
        }
        if (stopped) break;
      }
      if (mode === 'all' && !stopped && !signal.aborted) {
        if (failed && !options.quiet) ElMessage.warning(`有 ${failed} 条提示词没写成，视频仍会按指定首帧、指定尾帧或上镜尾帧提交`);
        const count = Math.min(8, Math.max(1, Math.round(Number(options.videoCount) || 1)));
        handedOff = Boolean(await startServerVideo(shots.map(row => row.id), count, options.generateEnd !== false, fresh, 'all', options.faceRefine !== false));
      } else if (!options.quiet && !stopped && !signal.aborted) {
        const parts = [ `成功 ${succeeded}` ];
        if (failed) parts.push(`失败 ${failed}`);
        if (skipped) parts.push(`跳过 ${skipped}`);
        if (mode === 'prompt' || mode === 'all') {
          const rows = queue
            .map(item => item.record)
            .filter(row => row?.result === '失败')
            .map(row => ({ shot_code: row.shotCode, title: row.action, reason: row.reason }));
          rememberPromptRun(succeeded, failed, skipped, rows);
          if (failed) promptFailOpen.value = true;
        }
        if (failed) ElMessage.warning(`执行结束，${parts.join('，')}`);
        else if (skipped) ElMessage.success(`执行结束，${parts.join('，')}`);
        else ElMessage.success('执行结束');
      }
    } finally {
      clearLlmPin();
      if (mode === 'prompt') promptStops.delete(controller);
      else {
        allStops.delete(controller);
        runMark.running = allStops.size > 0;
      }
      bumpStops();
      unlockJob(jobToken);
      if (noteId) {
        const status = stopped || signal.aborted ? 'stopped' : (failed ? 'failed' : 'success');
        const message = handedOff
          ? `提示词成功 ${succeeded}，失败 ${failed}，跳过 ${skipped}。视频已转入后台`
          : `成功 ${succeeded}，失败 ${failed}，跳过 ${skipped}`;
        await finishFlowNote(noteId, status, message);
      }
    }
    return { stopped: stopped || signal.aborted, failed, skipped, succeeded };
  }
  function resetShotForm() {
    shot.description = '';
    shot.positive_zh = '';
    shot.frame_start_zh = '';
    shot.frame_end_zh = '';
    shot.shot_sizes = [ '中景' ];
    shot.camera_moves = [ '固定' ];
    shot.after_shot_id = null;
  }
  function shotPickLabel(row) {
    const code = row?.shot_code || row?.id || '';
    const text = String(row?.description || '').replace(/\s+/g, ' ').trim();
    const clip = text.length > 24 ? `${text.slice(0, 24)}…` : text;
    return clip ? `${code} ${clip}` : String(code);
  }
  const shotMoveTargets = computed(() => (boardShots.value || []).filter(row => (
    String(row.import_id || '') === String(shotMoveImport.value || '') && String(row.id) !== String(shotMoveId.value || '')
  )));
  const shotMoveCode = computed(() => {
    const row = (boardShots.value || []).find(item => String(item.id) === String(shotMoveId.value || ''));
    return row?.shot_code || shotMoveId.value || '';
  });
  function openShotMove(row) {
    shotMoveId.value = row.id;
    shotMoveImport.value = row.import_id;
    shotMoveAfter.value = null;
    shotMoveOpen.value = true;
  }
  async function confirmShotMove() {
    if (!shotMoveAfter.value) {
      ElMessage.warning('请选择镜头');
      return;
    }
    try {
      await request(`/projects/${projectKey()}/shots/${shotMoveId.value}/move`, {
        method: 'post',
        data: { after_shot_id: shotMoveAfter.value },
      });
      shotMoveOpen.value = false;
      await load();
      ElMessage.success('顺序已调整');
    } catch (err) {
      ElMessage.error(err.message || '没有调整顺序');
    }
  }
  const directorPick = ref([]);
  box.generateScript = generateScript;
  box.generateShotOutline = generateShotOutline;
  box.clearScriptShots = clearScriptShots;
  box.expandOutlineRow = expandOutlineRow;
  box.switchPromptFormPart = switchPromptFormPart;
  box.rollSeed = rollSeed;
  box.taskNote = taskNote;
  box.waitTask = waitTask;
  box.hasBothPrompts = hasBothPrompts;
  box.runPromptShot = runPromptShot;
  box.runVideoShot = runVideoShot;
  box.toggleVideoAutoAll = toggleVideoAutoAll;
  box.openVideoAuto = openVideoAuto;
  box.jobClock = jobClock;
  box.jobRecords = jobRecords;
  box.videoCursor = videoCursor;
  box.applyAutoJob = applyAutoJob;
  box.finishedVideoBucket = finishedVideoBucket;
  box.continuingBatch = continuingBatch;
  box.startServerVideo = startServerVideo;
  box.confirmVideoAuto = confirmVideoAuto;
  box.openVideoReset = openVideoReset;
  box.openAllReset = openAllReset;
  box.confirmAllReset = confirmAllReset;
  box.confirmVideoReset = confirmVideoReset;
  box.promptAutoOpen = promptAutoOpen;
  box.promptAutoMode = promptAutoMode;
  box.promptAutoFresh = promptAutoFresh;
  box.promptAutoDenseVideo = promptAutoDenseVideo;
  box.promptAutoDenseFrame = promptAutoDenseFrame;
  box.openPromptAuto = openPromptAuto;
  box.confirmPromptAuto = confirmPromptAuto;
  box.resetAuto = resetAuto;
  box.runAuto = runAuto;
  box.resetShotForm = resetShotForm;
  box.shotPickLabel = shotPickLabel;
  box.shotMoveTargets = shotMoveTargets;
  box.shotMoveCode = shotMoveCode;
  box.openShotMove = openShotMove;
  box.confirmShotMove = confirmShotMove;
  box.directorPick = directorPick;
}
