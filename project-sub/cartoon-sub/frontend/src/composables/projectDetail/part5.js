import { computed, nextTick, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { request, resolveApiBase } from '../../services/apiConfig.js';

export function installProjectDetailPart5(box) {
  const { directorPick, selectedBoard, route, router, resetShotForm, shotCreateOpen, shot, projectKey, load, shotDrawerMode, shotDrawerSurface, generateShotId, generateOpen, step, liveRuns, runMark, noteJobSources, applyAutoJob, takeJobPulse, refreshForPulse, allStops, autoRecords, jobRecords, finishedVideoBucket, continuingBatch, autoVideo, autoRunning, promptBatchLive, promptStops, region, novels, meta, loadChapters, projectForm, loadNovelBrief, stopFrameBoardWatch, frameSideWatches, stopBoardSideWatch, props } = box;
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
    if (previous) clearInterval(previous);
    window[serverPollKey] = null;
    if (box.serverRunTimer) clearInterval(box.serverRunTimer);
    box.serverRunTimer = null;
  }
  function armServerPoll() {
    if (!box.serverRunAlive || box.serverRunTimer) return;
    stopServerPoll();
    box.serverRunTimer = setInterval(() => { syncServerRuns(); }, 1000);
    window[serverPollKey] = box.serverRunTimer;
  }
  async function syncServerRuns() {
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
      const [ data, job ] = await Promise.all([
        request(`/projects/${id}/runs`),
        request(`/projects/${id}/auto-jobs/current`).catch(() => null),
      ]);
      liveRuns.value = data?.runs || [];
      const promptRuns = liveRuns.value.filter(item => item.kind === 'prompt');
      const tasks = data?.tasks || [];
      const jobRunning = job?.status === 'running';
      const tasksLive = tasks.length > 0;
      runMark.promptLive = promptRuns.length > 0;
      runMark.prompt.active = promptRuns.length;
      noteJobSources(job, jobRunning);
      if (jobRunning) {
        applyAutoJob(job);
        takeJobPulse(job?.data_seq, job?.data_kind, refreshForPulse);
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
    });
  });
  onUnmounted(() => {
    box.serverRunAlive = false;
    stopServerPoll();
    stopFrameBoardWatch();
    for (const shotId of frameSideWatches.keys()) stopBoardSideWatch(shotId);
  });
  box.onDirectorPick = onDirectorPick;
  box.openDirector = openDirector;
  box.openShotCreate = openShotCreate;
  box.addShot = addShot;
  box.serverPollKey = serverPollKey;
  box.stopServerPoll = stopServerPoll;
  box.armServerPoll = armServerPoll;
  box.syncServerRuns = syncServerRuns;
}
