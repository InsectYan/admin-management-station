import { computed, nextTick, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { request, resolveApiBase } from '../../services/apiConfig.js';
import { claimRunsOf, peekTaskStatus, projectWork, watchTaskStatus } from '../../lib/taskStatus.js';

export function installProjectDetailPart5(box) {
  const { directorPick, selectedBoard, route, router, resetShotForm, shotCreateOpen, shot, projectKey, load, shotDrawerMode, shotDrawerSurface, generateShotId, generateOpen, step, liveRuns, runMark, noteJobSources, applyAutoJob, takeJobPulse, refreshForPulse, allStops, autoRecords, jobRecords, finishedVideoBucket, continuingBatch, autoVideo, autoRunning, promptBatchLive, promptStops, region, novels, meta, loadChapters, projectForm, loadNovelBrief, stopFrameBoardWatch, frameSideWatches, stopBoardSideWatch, props, assetAdjustOpen, assetAdjustLoading, assetAdjustSaving, assetAdjustRows, assetAdjustChoices, assetAdjustPacks, loadShotTab } = box;
  function onDirectorPick(rows) {
    directorPick.value = rows || [];
  }
  function openDirector() {
    if (!selectedBoard.value) return;
    const ids = directorPick.value.map(row => row.id).join(',');
    const taskId = route.params.taskId || 'board';
    router.push({
      path: `/projects/${route.params.id}/tasks/${taskId}`,
      query: {
        node: 'director',
        shots: ids,
        import: String(selectedBoard.value.importId || ''),
      },
    });
  }
  function openShotCreate() {
    if (!selectedBoard.value) return;
    resetShotForm();
    shotCreateOpen.value = true;
  }
  async function addShot() {
    const current = selectedBoard.value;
    if (!current) return;
    const sizes = Array.isArray(shot.shot_sizes) && shot.shot_sizes.length ? shot.shot_sizes : [ '中景' ];
    const moves = Array.isArray(shot.camera_moves) && shot.camera_moves.length ? shot.camera_moves : [ '固定' ];
    try {
      await request(`/projects/${projectKey()}/shots`, {
        method: 'post',
        data: {
          ...shot,
          shot_sizes: sizes,
          shot_size: sizes.join(','),
          camera_moves: moves,
          camera_move: moves.join(','),
          import_id: current.importId,
          after_shot_id: shot.after_shot_id || undefined,
        },
      });
      shotCreateOpen.value = false;
      resetShotForm();
      await load();
      ElMessage.success('已新增镜头');
    } catch (err) {
      ElMessage.error(err.message || '没有新增');
    }
  }
  watch(() => props.launchShotId, (id) => {
    if (!id) return;
    shotDrawerMode.value = 'detail';
    shotDrawerSurface.value = 'all';
    generateShotId.value = id;
    generateOpen.value = true;
  }, { immediate: true });
  watch(step, (value, previous) => {
    if (value === 4 && previous && previous !== 4) load().catch(() => {});
  });
  box.serverRunTimer = null;
  box.serverRunFlying = false;
  box.serverRunAlive = true;
  box.serverRunMisses = 0;
  const serverPollKey = '__cartoonServerRunTimer';
  function stopServerPoll() {
    const previous = window[serverPollKey];
    if (typeof previous === 'function') previous();
    else if (previous) clearInterval(previous);
    window[serverPollKey] = null;
    if (typeof box.serverRunStop === 'function') box.serverRunStop();
    box.serverRunStop = null;
    if (box.serverRunTimer && typeof box.serverRunTimer !== 'function') clearInterval(box.serverRunTimer);
    box.serverRunTimer = null;
  }
  function armServerPoll() {
    if (!box.serverRunAlive || box.serverRunStop) return;
    stopServerPoll();
    box.serverRunStop = watchTaskStatus(running => { syncServerRuns(running); });
    box.serverRunTimer = box.serverRunStop;
    window[serverPollKey] = box.serverRunStop;
  }
  async function syncServerRuns(snapshot) {
    if (!box.serverRunAlive) {
      stopServerPoll();
      return;
    }
    if (box.serverRunFlying) return;
    const id = projectKey();
    if (!id) return;
    box.serverRunFlying = true;
    let busy = false;
    try {
      const running = Array.isArray(snapshot) ? snapshot : await peekTaskStatus(id);
      const mine = projectWork(running, id);
      liveRuns.value = claimRunsOf(running, id);
      const promptRuns = liveRuns.value.filter(item => item.kind === 'prompt');
      const tasks = mine.filter(item => item.kind === 'task').map(item => ({
        id: item.task_id,
        shot_id: item.shot_id,
        status: item.status,
        kind: item.work === 'video' ? 'video' : 'image',
      }));
      const jobRow = mine.find(item => item.kind === 'job');
      const jobRunning = Boolean(jobRow);
      let job = box.serverJobCache || null;
      if (jobRunning) {
        const stamp = `${jobRow.job_id}:${jobRow.done}:${jobRow.total}:${jobRow.data_seq}`;
        if (box.serverJobStamp !== stamp) {
          job = await request(`/projects/${id}/auto-jobs/current`).catch(() => null);
          box.serverJobCache = job;
          box.serverJobStamp = stamp;
        }
        if (jobRow.data_seq) takeJobPulse(jobRow.data_seq, jobRow.data_kind, refreshForPulse);
      } else if (box.serverJobWasRunning) {
        job = await request(`/projects/${id}/auto-jobs/current`).catch(() => null);
        box.serverJobCache = job;
        box.serverJobStamp = '';
      }
      box.serverJobWasRunning = jobRunning;
      const tasksLive = tasks.length > 0;
      runMark.promptLive = promptRuns.length > 0;
      runMark.prompt.active = promptRuns.length;
      noteJobSources(job, jobRunning);
      if (jobRunning) {
        if (job?.status === 'running') applyAutoJob(job);
        else {
          autoVideo.done = Number(jobRow.done) || 0;
          autoVideo.total = Number(jobRow.total) || 0;
          autoVideo.active = 1;
          runMark.videoLive = true;
        }
      } else if (!allStops.size) {
        if (job && (!autoRecords.value.length || String(autoRecords.value[0]?.id || '').startsWith('job-'))) {
          autoRecords.value = jobRecords(job);
        }
        if (!tasksLive || finishedVideoBucket()) {
          const resumed = tasksLive ? continuingBatch(tasks) : null;
          autoVideo.done = resumed?.done || 0;
          autoVideo.total = resumed?.total || 0;
          autoVideo.active = 0;
        }
        if (!allStops.size) autoRunning.value = false;
        runMark.videoLive = tasksLive;
        runMark.video.active = tasksLive ? tasks.length : 0;
        if (runMark.videoLive && !autoVideo.total) {
          autoVideo.total = tasks.length;
          autoVideo.done = 0;
        }
      }
      if (!jobRunning && !tasksLive) runMark.videoLive = false;
      if (tasksLive && !(Number(autoVideo.total) > 0)) {
        autoVideo.total = tasks.length;
        autoVideo.done = 0;
        autoVideo.active = tasks.length;
        runMark.videoLive = true;
      }
      if (!runMark.running && !promptBatchLive.value) {
        if (runMark.promptLive && !runMark.prompt.total) {
          runMark.prompt.total = promptRuns.length;
          runMark.prompt.done = 0;
        }
      }
      const textLive = liveRuns.value.some(item => [ 'script', 'outline', 'prompt', 'prompt-form' ].includes(item.kind));
      busy = Boolean(runMark.running || runMark.promptLive || runMark.videoLive || textLive || jobRunning || tasksLive);
      box.serverRunMisses = 0;
    } catch {
      box.serverRunMisses += 1;
      if (box.serverRunMisses >= 3) {
        liveRuns.value = [];
        runMark.promptLive = false;
        runMark.prompt.active = 0;
        if (!allStops.size && !promptStops.size) {
          runMark.videoLive = false;
          runMark.video.active = 0;
        }
      }
      busy = box.serverRunMisses < 3 || promptBatchLive.value || autoRunning.value || Boolean(runMark.controller);
    } finally {
      box.serverRunFlying = false;
      if (!box.serverRunAlive || !busy) stopServerPoll();
      else armServerPoll();
    }
  }
  onMounted(async () => {
    box.serverRunAlive = true;
    await region.run(async () => {
    const [catalog, metaRes] = await Promise.all([
      request('/novel-catalog').catch(() => []),
      request('/meta').catch(() => null),
    ]);
    novels.value = catalog || [];
    if (metaRes) {
      meta.visual_styles = metaRes.visual_styles || [];
      meta.style_classes = metaRes.style_classes || [];
      meta.shot_sizes = metaRes.shot_sizes || meta.shot_sizes;
      meta.camera_moves = metaRes.camera_moves || meta.camera_moves;
      if (metaRes.topic_options?.length) meta.topic_options = metaRes.topic_options;
    }
    await load();
    await Promise.all([
      loadChapters(projectForm.source_novel_id),
      loadNovelBrief(projectForm.source_novel_id),
    ]);
    await syncServerRuns();
    box.resumeFrameWatch?.();
    });
  });
  onUnmounted(() => {
    box.serverRunAlive = false;
    stopServerPoll();
    stopFrameBoardWatch();
    for (const shotId of frameSideWatches.keys()) stopBoardSideWatch(shotId);
  });
  function kindLabel(kind) {
    return { character: '人物', scene: '场景', prop: '道具' }[kind] || '资产';
  }
  function defaultAdjustFiles(kind, pack) {
    const names = (pack?.images || []).map(item => item.name);
    if (kind !== 'scene') return names.slice();
    const notes = pack?.notes || {};
    const masters = names.filter(name => String(notes[name] || '').includes('场景参考图'));
    if (masters.length) return masters;
    return names.length ? [ names[0] ] : [];
  }
  function adjustPack(assetId) {
    return assetAdjustPacks.value[assetId] || assetAdjustPacks.value[String(assetId)] || { pack_id: 0, images: [], notes: {} };
  }
  function adjustFileUrl(assetId, name) {
    const pack = adjustPack(assetId);
    if (!pack.pack_id) return '';
    return `${resolveApiBase()}/projects/${projectKey()}/refmods/${pack.pack_id}/files/${encodeURIComponent(name)}`;
  }
  function adjustImages(row) {
    const pack = adjustPack(row.to_id);
    const picked = new Set(row.files || []);
    return (pack.images || []).map(image => ({
      ...image,
      url: adjustFileUrl(row.to_id, image.name),
      checked: picked.has(image.name),
    }));
  }
  function changeAdjustTarget(row, toId) {
    const nextId = Number(toId) || row.from_id;
    const choice = assetAdjustChoices.value.find(item => Number(item.id) === nextId);
    row.to_id = nextId;
    row.to_kind = choice?.kind || row.kind;
    row.to_name = choice?.name || row.name;
    row.files = defaultAdjustFiles(row.to_kind, adjustPack(nextId));
  }
  function toggleAdjustFile(row, name, checked) {
    const next = new Set(row.files || []);
    if (checked) next.add(name);
    else next.delete(name);
    const pack = adjustPack(row.to_id);
    row.files = (pack.images || []).map(item => item.name).filter(item => next.has(item));
  }
  function adjustImportId() {
    const current = selectedBoard.value;
    if (!current) return '';
    return current.importId == null ? '0' : String(current.importId);
  }
  async function openAssetAdjust() {
    const importId = adjustImportId();
    if (!importId) {
      ElMessage.warning('先选择一条章节快照');
      return;
    }
    assetAdjustOpen.value = true;
    assetAdjustLoading.value = true;
    try {
      const data = await request(`/projects/${projectKey()}/imports/${importId}/asset-adjust`);
      assetAdjustChoices.value = Array.isArray(data?.choices) ? data.choices : [];
      assetAdjustPacks.value = data?.packs && typeof data.packs === 'object' ? data.packs : {};
      assetAdjustRows.value = (Array.isArray(data?.assets) ? data.assets : []).map(item => ({
        from_id: item.id,
        to_id: item.id,
        name: item.name,
        kind: item.kind,
        to_name: item.name,
        to_kind: item.kind,
        files: Array.isArray(item.files) ? item.files.slice() : [],
      }));
    } catch (err) {
      assetAdjustOpen.value = false;
      ElMessage.error(err.message || '关联资产没有读到');
    } finally {
      assetAdjustLoading.value = false;
    }
  }
  async function confirmAssetAdjust() {
    const importId = adjustImportId();
    if (!importId) return;
    if (!assetAdjustRows.value.length) {
      ElMessage.warning('这一章还没有关联资产');
      return;
    }
    assetAdjustSaving.value = true;
    try {
      const saved = await request(`/projects/${projectKey()}/imports/${importId}/asset-adjust`, {
        method: 'post',
        data: {
          items: assetAdjustRows.value.map(row => ({
            from_id: row.from_id,
            to_id: row.to_id,
            files: row.files || [],
          })),
        },
      });
      assetAdjustOpen.value = false;
      ElMessage.success(`已调整 ${saved?.shot_count || 0} 条镜头的关联资产`);
      await load();
      if (typeof loadShotTab === 'function') await loadShotTab();
    } catch (err) {
      ElMessage.error(err.message || '没有调整关联资产');
    } finally {
      assetAdjustSaving.value = false;
    }
  }
  box.kindLabel = box.kindLabel || kindLabel;
  box.adjustImages = adjustImages;
  box.changeAdjustTarget = changeAdjustTarget;
  box.toggleAdjustFile = toggleAdjustFile;
  box.openAssetAdjust = openAssetAdjust;
  box.confirmAssetAdjust = confirmAssetAdjust;
  box.onDirectorPick = onDirectorPick;
  box.openDirector = openDirector;
  box.openShotCreate = openShotCreate;
  box.addShot = addShot;
  box.serverPollKey = serverPollKey;
  box.stopServerPoll = stopServerPoll;
  box.armServerPoll = armServerPoll;
  box.syncServerRuns = syncServerRuns;
}
