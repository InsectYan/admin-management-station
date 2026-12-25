import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { request, resolveApiBase } from '../../services/apiConfig.js';
import { createPulseGate } from '../../lib/dataPulse.js';
import { watchTaskStatus, workStamp } from '../../lib/taskStatus.js';

export function installWorkbenchPart2(box) {
  const { editingAssetId, assetForm, projectKey, assetPayload, refmodEditor, assetDrawerOpen, assetSuggestions, voiceLoading, voiceRows, voiceFolders, voiceSkipped, audioLoading, audioRows, voiceMode, audioBusy, selectedVoice, voiceAudio, voicePicks, voiceSuggestions, requestAudio, reviewSuggestions, scriptImport, loadPipeline, assets, resetAssetForm, navTarget, node, route, router, previewImportId, previewPage, previewPageSize, previewRows, previewTotal, previewLoading, finalDetail, finalMissing, bundle, episode, entryLoading, error, project, shots, loadVoiceLines, customNodes, finalQuery, launchShotId, pipeline, voiceQuery, voiceFolder, voicePage, nowTick } = box;
  async function saveAssetRow(row) {
    const name = String(row?.name || '').trim();
    if (!row?.id || !name) {
      ElMessage.warning('名称不能空着');
      return;
    }
    try {
      await request(`/projects/${projectKey()}/assets/${row.id}`, {
        method: 'put',
        data: { ...row, name },
      });
    } catch (err) {
      ElMessage.error(err.message || '没有保存');
    }
  }
  async function saveAsset() {
    if (!editingAssetId.value) {
      ElMessage.warning('先点一条资产，再保存修改');
      return;
    }
    if (!assetForm.name.trim()) return;
    try {
      const saved = await request(`/projects/${projectKey()}/assets/${editingAssetId.value}`, {
        method: 'put',
        data: assetPayload(true),
      });
      if (saved?.character_id) assetForm.character_id = saved.character_id;
      await refmodEditor.value?.flush?.(editingAssetId.value);
      assetDrawerOpen.value = false;
      await load();
      ElMessage.success('资产已保存');
    } catch (err) {
      ElMessage.error(err.message || '没有保存');
    }
  }
  async function runAction(work) {
    try {
      await work();
      await load();
    } catch (err) {
      ElMessage.error(err.message || '没有完成');
    }
  }
  async function matchAssets() {
    await runAction(async () => {
      await request(`/projects/${projectKey()}/assets/match`, { method: 'post' });
      ElMessage.success('已按名称写入绑定');
    });
  }
  async function suggestAssets() {
    await runAction(async () => {
      const data = await request(`/projects/${projectKey()}/assets/suggest`, { method: 'post' });
      assetSuggestions.value = data?.suggestions || [];
      if (assetSuggestions.value.length) ElMessage.info('建议还没有写入');
      else ElMessage.warning('没有可绑定的资产');
    });
  }
  async function applyAssets() {
    await runAction(async () => {
      await request(`/projects/${projectKey()}/assets/apply`, { method: 'post', data: { suggestions: assetSuggestions.value } });
      assetSuggestions.value = [];
      ElMessage.success('绑定已写入');
    });
  }
  async function loadVoiceLibrary(quiet = false) {
    if (!quiet) voiceLoading.value = true;
    try {
      const data = await request('/voice-library');
      voiceRows.value = data?.rows || [];
      voiceFolders.value = data?.folders || [];
      voiceSkipped.value = data?.skipped || [];
    } catch (err) {
      voiceRows.value = [];
      voiceFolders.value = [];
      voiceSkipped.value = [];
      ElMessage.error(err.message || '音色库没有打开');
    } finally {
      if (!quiet) voiceLoading.value = false;
    }
  }
  async function loadAudioBoard() {
    audioLoading.value = true;
    try {
      const data = await request(`/projects/${projectKey()}/audio`);
      audioRows.value = data?.rows || [];
    } catch (err) {
      audioRows.value = [];
      ElMessage.error(err.message || '收音列表没有打开');
    } finally {
      audioLoading.value = false;
    }
  }
  function openCapture() {
    voiceMode.value = 'capture';
    loadAudioBoard();
  }
  function audioSrc(row) {
    if (!row?.audio_ready) return '';
    return `${resolveApiBase()}/projects/${projectKey()}/shots/${row.shot_id}/audio?v=${row.audio_mtime || 1}`;
  }
  async function extractAudio(row) {
    audioBusy.value = row.shot_id;
    try {
      const saved = await request(`/projects/${projectKey()}/shots/${row.shot_id}/audio`, { method: 'post' });
      row.audio_ready = true;
      row.audio_mtime = saved?.audio_mtime || Date.now();
      ElMessage.success(`${row.shot_code || '这条镜头'} 已抽出音轨`);
    } catch (err) {
      ElMessage.error(err.message || '没有抽出音轨');
    } finally {
      audioBusy.value = 0;
    }
  }
  function selectLibraryVoice(row) {
    selectedVoice.value = row;
  }
  function previewLibraryVoice(row) {
    selectedVoice.value = row;
    const audio = voiceAudio.value;
    if (!audio) return;
    audio.src = `${resolveApiBase()}/voice-library/file?id=${encodeURIComponent(row.id)}`;
    audio.play().catch(() => {});
  }
  async function assignLibraryVoice() {
    if (!selectedVoice.value || !voicePicks.value.length) return;
    const count = voicePicks.value.length;
    await runAction(async () => {
      await request(`/projects/${projectKey()}/voice/library-assign`, {
        method: 'post',
        data: {
          voice_id: selectedVoice.value.id,
          lines: voicePicks.value.map(item => ({ shot_id: item.shot_id, index: item.index })),
        },
      });
      ElMessage.success(`已用「${selectedVoice.value.name}」给 ${count} 条对白配音`);
    });
  }
  async function suggestVoice() {
    await runAction(async () => {
      const data = await request(`/projects/${projectKey()}/voice/suggest`, { method: 'post' });
      voiceSuggestions.value = data?.cues || [];
      ElMessage.info('时间轴还没有写入');
    });
  }
  async function applyVoice() {
    await runAction(async () => {
      const data = await request(`/projects/${projectKey()}/voice/apply`, {
        method: 'post',
        data: { cues: voiceSuggestions.value, request_audio: requestAudio.value },
      });
      voiceSuggestions.value = [];
      ElMessage.success(data?.audio_note || '时间轴已写入');
    });
  }
  async function buildSubtitles() {
    await runAction(async () => {
      const data = await request(`/projects/${projectKey()}/subtitles/build`, { method: 'post' });
      ElMessage.success(data?.style ? `已按「${data.style}」排好字幕` : '已按台词排好字幕');
    });
  }
  async function suggestReview() {
    await runAction(async () => {
      const data = await request(`/projects/${projectKey()}/review-findings/suggest`, { method: 'post' });
      reviewSuggestions.value = data?.issues || [];
      ElMessage.info('问题还没有记下');
    });
  }
  async function applyReview() {
    await runAction(async () => {
      await request(`/projects/${projectKey()}/review-findings/apply`, { method: 'post', data: { issues: reviewSuggestions.value } });
      reviewSuggestions.value = [];
      ElMessage.success('问题已记下');
    });
  }
  async function disableAsset(row) {
    try {
      await request(`/projects/${projectKey()}/assets/${row.id}/disable`, { method: 'post' });
      await load();
      ElMessage.success('已停用');
    } catch (err) {
      ElMessage.error(err.message || '没有停用');
    }
  }
  const assetGenerateOpen = ref(false);
  const assetGenerateReset = ref(false);
  const assetGenerateLoading = ref(false);
  const assetGenerateStarting = ref(false);
  const assetGenerateWorkflows = ref([]);
  const assetGenerateWorkflowId = ref(null);
  const assetGenerateWidth = ref(1024);
  const assetGenerateHeight = ref(1024);
  function assetSizeReady(width, height) {
    return Number.isInteger(width) && Number.isInteger(height)
      && width >= 64 && height >= 64 && width <= 2048 && height <= 2048
      && width % 32 === 0 && height % 32 === 0;
  }
  const assetGenerateReady = computed(() => Boolean(scriptImport.value && assetGenerateWorkflowId.value)
    && assetSizeReady(assetGenerateWidth.value, assetGenerateHeight.value));
  function syncAssetGenerateSize() {
    const row = assetGenerateWorkflows.value.find(item => item.id === assetGenerateWorkflowId.value);
    assetGenerateWidth.value = Number(row?.width) > 0 ? Number(row.width) : 1024;
    assetGenerateHeight.value = Number(row?.height) > 0 ? Number(row.height) : 1024;
  }
  async function startAssetProfiles() {
    try {
      await ElMessageBox.confirm(
        '从第一章读到最后一章，写出人物和场景的基础描述。不生图。已经有设定图的描述保持不动。',
        '生成资产描述',
        { confirmButtonText: '开始', cancelButtonText: '取消' },
      );
    } catch {
      return;
    }
    try {
      await request(`/projects/${projectKey()}/assets/profiles`, { method: 'post', timeout: 120000 });
      await loadPipeline();
      ElMessage.success('正在按章节生成资产描述');
    } catch (err) {
      ElMessage.error(err.message || '没有开始');
    }
  }
  async function openAssetGenerate(reset = false) {
    if (!scriptImport.value) return;
    assetGenerateReset.value = Boolean(reset);
    assetGenerateOpen.value = true;
    if (assetGenerateWorkflows.value.length) return;
    assetGenerateLoading.value = true;
    try {
      const data = await request('/generate-inputs');
      assetGenerateWorkflows.value = (data?.workflows || []).filter(row => row.media === 'image' && !/反推|改图|图生图/.test(row.name || ''));
      if (!assetGenerateWorkflows.value.length) ElMessage.warning('没有可选的文生图工作流');
    } catch (err) {
      ElMessage.error(err.message || '没有读到生图工作流');
    } finally {
      assetGenerateLoading.value = false;
    }
  }
  async function submitAssetGenerate() {
    if (!assetGenerateReady.value || !scriptImport.value) return;
    assetGenerateStarting.value = true;
    try {
      await request(`/projects/${projectKey()}/assets/generate`, {
        method: 'post',
        timeout: 120000,
        data: {
          import_id: scriptImport.value.id,
          asset_workflow_id: assetGenerateWorkflowId.value,
          asset_width: assetGenerateWidth.value,
          asset_height: assetGenerateHeight.value,
          reset: assetGenerateReset.value,
        },
      });
      assetGenerateOpen.value = false;
      await loadPipeline();
      ElMessage.success(assetGenerateReset.value ? '正在重绘设定图' : '正在按剧本生成资产');
    } catch (err) {
      ElMessage.error(err.message || '没有开始');
    } finally {
      assetGenerateStarting.value = false;
    }
  }
  async function clearAssets() {
    if (!assets.value.length) return;
    try {
      await ElMessageBox.confirm(
        `清除这个项目的 ${assets.value.length} 条资产？公共资产只解除本项目的引用。其余资产的设定图、RefMod 和镜头绑定会一起去掉。已经生成的画面会留着。`,
        '一键清除',
        { type: 'warning', confirmButtonText: '清除', cancelButtonText: '取消' },
      );
    } catch {
      return;
    }
    try {
      await request(`/projects/${projectKey()}/assets`, { method: 'delete' });
      await load();
      ElMessage.success('资产已清除');
    } catch (err) {
      ElMessage.error(err.message || '没有清除');
    }
  }
  async function removeAsset(row) {
    try {
      await ElMessageBox.confirm(
        row.library_public
          ? `「${row.name}」是公共资产。删除只会解除本项目的引用，公共资产仍保留，资产页的项目列里不再显示这个项目。`
          : `删除「${row.name}」会同时去掉它的 RefMod、上传图片和镜头绑定。已经生成的分镜画面会留着。`,
        row.library_public ? '解除引用' : '删除资产',
        { type: 'warning', confirmButtonText: row.library_public ? '解除引用' : '删除', cancelButtonText: '取消' },
      );
    } catch {
      return;
    }
    try {
      await request(`/projects/${projectKey()}/assets/${row.id}`, { method: 'delete' });
      if (editingAssetId.value === row.id) {
        resetAssetForm();
      }
      ElMessage.success(row.library_public ? '已解除本项目的引用' : '已删除资产和对应的 RefMod、图片');
      await load();
    } catch (err) {
      ElMessage.error(err.message || '没有删除');
    }
  }
  async function selectNode(id) {
    const query = { node: id };
    if (id === 'preview' && route.query.shot) query.shot = String(route.query.shot);
    if (id === 'preview' && route.query.take) query.take = String(route.query.take);
    if (id === 'preview') previewPage.value = 1;
    await router.replace({ query });
    navTarget.value = `${id}:${Date.now()}`;
  }
  function pickShot(row) {
    const query = { node: node.value, shot: String(row.id) };
    if (previewImportId.value) query.import = previewImportId.value;
    router.replace({ query });
  }
  function pickTake(row) {
    const query = { node: 'preview', take: String(row.id) };
    if (previewImportId.value) query.import = previewImportId.value;
    router.replace({ query });
  }
  function backToReel() {
    router.push({ path: `/projects/${projectKey()}`, query: { tab: '5' } });
  }
  async function loadFinal(id) {
    finalDetail.value = null;
    finalMissing.value = false;
    if (!id) return;
    try {
      const data = await request(`/projects/${projectKey()}/reel`);
      const found = (data?.finals || []).find(item => String(item.id) === String(id));
      if (!found) finalMissing.value = true;
      else finalDetail.value = found;
    } catch (err) {
      finalMissing.value = true;
      ElMessage.error(err.message || '没有读到成片');
    }
  }
  const workflowOpen = ref(false);
  const workflowLoading = ref(false);
  const workflowTaskId = ref(null);
  const workflowChoices = ref([]);
  const workflowText = ref('');
  const workflowTitle = computed(() => (workflowTaskId.value ? `提交给 ComfyUI 的工作流 · 记录 #${workflowTaskId.value}` : '提交给 ComfyUI 的工作流'));
  function workflowTasks(row) {
    if (Array.isArray(row?.workflow_tasks) && row.workflow_tasks.length) return row.workflow_tasks;
    return (bundle.value?.tasks || []).filter(item => String(item.shot_id) === String(row?.id) && item.has_workflow);
  }
  async function openWorkflow(row) {
    const tasks = workflowTasks(row);
    if (!tasks.length) {
      ElMessage.warning('这条镜头还没有留下提交给 ComfyUI 的工作流');
      return;
    }
    workflowChoices.value = tasks;
    workflowTaskId.value = tasks[0].id;
    workflowOpen.value = true;
    await loadWorkflow();
  }
  async function loadWorkflow() {
    workflowLoading.value = true;
    workflowText.value = '';
    try {
      const data = await request(`/tasks/${workflowTaskId.value}/workflow`);
      workflowText.value = data?.submitted
        ? JSON.stringify(data.submitted, null, 2)
        : '这次生成没有留下提交给 ComfyUI 的工作流';
    } catch (err) {
      workflowText.value = '';
      ElMessage.error(err.message || '没有读到工作流');
    } finally {
      workflowLoading.value = false;
    }
  }
  async function persistNode(value) {
    if (!episode.value || !value || episode.value.current_node === value) return;
    try {
      const saved = await request(`/projects/${projectKey()}/tasks/${episode.value.id}`, {
        method: 'PUT',
        data: { current_node: value },
      });
      episode.value = { ...episode.value, current_node: saved?.current_node || value };
    } catch {
      // 地址栏仍是当前节点，记不住时下次打开回到上次成功写入的节点
    }
  }
  box.loadSeq = 0;
  async function load(mask = false) {
    const id = projectKey();
    const seq = ++box.loadSeq;
    const token = mask ? ++box.entryToken : 0;
    if (mask) entryLoading.value = true;
    error.value = '';
    try {
    if (!id) {
      error.value = '项目编号丢了';
      return;
    }
    const currentNode = node.value;
    const fullDetail = [ 'voice', 'generate' ].includes(currentNode);
    const detail = await request(fullDetail ? `/projects/${id}` : `/projects/${id}/board`);
    if (seq !== box.loadSeq) return;
    if (String(route.params.id || '') !== id) return;
    const episodes = detail.episodes || [];
    if (!episodes.length) {
      error.value = '还没有这一集';
      return;
    }
    const current = episodes.find(item => String(item.id) === String(route.params.taskId));
    if (!current) {
      await router.replace({ path: `/projects/${projectKey()}/tasks/${episodes[0].id}`, query: route.query });
      return;
    }
    project.value = detail.project;
    bundle.value = detail;
    episode.value = current || null;
    if (currentNode === 'preview') await loadPreviewShots();
    else shots.value = (detail.shots || []).filter(item => !item.deleted_at);
    if (node.value === 'voice') await loadVoiceLines();
    try {
      const pipe = await request('/pipelines', { params: { content_type: detail.project.content_type } });
      customNodes.value = (pipe.nodes || []).filter(item => item.kind === 'custom' && item.enabled);
    } catch {
      customNodes.value = [];
    }
    if (episode.value && !route.query.node && episode.value.current_node) {
      await router.replace({ query: { ...route.query, node: episode.value.current_node } });
    }
    await persistNode(node.value);
    } finally {
      if (mask && token === box.entryToken) entryLoading.value = false;
    }
  }
  watch(finalQuery, id => {
    if (node.value === 'preview' && id) loadFinal(id);
  }, { immediate: true });
  watch(() => route.query.node, (value) => {
    if (value === 'generate') {
      launchShotId.value = String(route.query.shot || '');
      const query = { node: 'storyboard' };
      if (launchShotId.value) query.shot = launchShotId.value;
      router.replace({ query });
    } else if (value === 'refmods') {
      router.replace({ query: { node: 'assets' } });
    }
  }, { immediate: true });
  box.previewFetchSerial = 0;
  async function loadPreviewShots() {
    const id = projectKey();
    if (!id || node.value !== 'preview') return;
    const serial = ++box.previewFetchSerial;
    previewLoading.value = true;
    try {
      const params = {
        page: previewPage.value || 1,
        pageSize: previewPageSize.value || 20,
      };
      if (previewImportId.value) params.import_id = previewImportId.value;
      const data = await request(`/projects/${id}/shots`, { params });
      if (serial !== box.previewFetchSerial) return;
      if (node.value !== 'preview') return;
      const list = Array.isArray(data?.list) ? data.list : [];
      previewRows.value = list;
      previewTotal.value = Number(data?.total) || 0;
      shots.value = list;
      if (data?.page && Number(data.page) !== previewPage.value) previewPage.value = Number(data.page) || 1;
    } catch (err) {
      if (serial !== box.previewFetchSerial) return;
      previewRows.value = [];
      previewTotal.value = 0;
      shots.value = [];
      ElMessage.error(err.message || '预览镜头没有读到');
    } finally {
      if (serial === box.previewFetchSerial) previewLoading.value = false;
    }
  }
  box.refreshFlight = null;
  box.refreshQueued = false;
  function refreshWorkbench() {
    if (!project.value) return Promise.resolve();
    if (box.refreshFlight) {
      box.refreshQueued = true;
      return box.refreshFlight;
    }
    box.refreshFlight = load(false).finally(() => {
      box.refreshFlight = null;
      if (!box.refreshQueued) return;
      box.refreshQueued = false;
      refreshWorkbench();
    });
    return box.refreshFlight;
  }
  watch(node, (value) => {
    persistNode(value);
    if (value === 'preview') previewPage.value = 1;
    if (value === 'voice' && !voiceRows.value.length) loadVoiceLibrary();
    if (value === 'assets' && !voiceRows.value.length) loadVoiceLibrary(true);
    refreshWorkbench();
  });
  watch(navTarget, (value) => {
    if (value) refreshWorkbench();
  });
  const takeWorkbenchPulse = createPulseGate();
  watch(() => pipeline.value?.data_seq, (seq) => {
    const kind = pipeline.value?.data_kind;
    const assetsOpen = node.value === 'assets' && (kind === 'profile' || kind === 'asset');
    const previewOpen = (node.value === 'preview' || node.value === 'generate') && kind === 'video';
    if (!assetsOpen && !previewOpen) return;
    takeWorkbenchPulse(seq, kind, () => refreshWorkbench());
  });
  watch(() => pipeline.value?.updated_at, () => {
    if (pipeline.value?.status !== 'running') return;
    if (node.value === 'voice') refreshWorkbench();
  });
  watch(() => pipeline.value?.status, (status, prev) => {
    if (prev === 'running' && status && status !== 'running' && node.value === 'assets') refreshWorkbench();
  });
  watch([ voiceQuery, voiceFolder ], () => {
    voicePage.value = 1;
  });
  watch(() => route.params.taskId, () => {
    load(true).catch((err) => {
      error.value = err.message || '打不开工作台';
      ElMessage.error(error.value);
    });
  });
  onMounted(() => {
    if (node.value === 'voice') loadVoiceLibrary();
    if (node.value === 'assets') loadVoiceLibrary(true);
    load(true).catch((err) => {
      error.value = err.message || '打不开工作台';
      ElMessage.error(error.value);
    });
    loadPipeline();
    let lastPipeStamp = null;
    box.pipelineTimer = watchTaskStatus(running => {
      const stamp = workStamp(running);
      if (lastPipeStamp === stamp) return;
      lastPipeStamp = stamp;
      loadPipeline();
    });
    box.pipelineClock = setInterval(() => { nowTick.value = Date.now(); }, 1000);
  });
  onUnmounted(() => {
    if (typeof box.pipelineTimer === 'function') box.pipelineTimer();
    else if (box.pipelineTimer) clearInterval(box.pipelineTimer);
    clearInterval(box.pipelineClock);
  });
  box.saveAsset = saveAsset;
  box.saveAssetRow = saveAssetRow;
  box.runAction = runAction;
  box.matchAssets = matchAssets;
  box.suggestAssets = suggestAssets;
  box.applyAssets = applyAssets;
  box.loadVoiceLibrary = loadVoiceLibrary;
  box.loadAudioBoard = loadAudioBoard;
  box.openCapture = openCapture;
  box.audioSrc = audioSrc;
  box.extractAudio = extractAudio;
  box.selectLibraryVoice = selectLibraryVoice;
  box.previewLibraryVoice = previewLibraryVoice;
  box.assignLibraryVoice = assignLibraryVoice;
  box.suggestVoice = suggestVoice;
  box.applyVoice = applyVoice;
  box.buildSubtitles = buildSubtitles;
  box.suggestReview = suggestReview;
  box.applyReview = applyReview;
  box.disableAsset = disableAsset;
  box.assetGenerateOpen = assetGenerateOpen;
  box.assetGenerateReset = assetGenerateReset;
  box.assetGenerateLoading = assetGenerateLoading;
  box.assetGenerateStarting = assetGenerateStarting;
  box.assetGenerateWorkflows = assetGenerateWorkflows;
  box.assetGenerateWorkflowId = assetGenerateWorkflowId;
  box.assetGenerateWidth = assetGenerateWidth;
  box.assetGenerateHeight = assetGenerateHeight;
  box.assetSizeReady = assetSizeReady;
  box.assetGenerateReady = assetGenerateReady;
  box.syncAssetGenerateSize = syncAssetGenerateSize;
  box.startAssetProfiles = startAssetProfiles;
  box.openAssetGenerate = openAssetGenerate;
  box.submitAssetGenerate = submitAssetGenerate;
  box.clearAssets = clearAssets;
  box.removeAsset = removeAsset;
  box.selectNode = selectNode;
  box.pickShot = pickShot;
  box.pickTake = pickTake;
  box.backToReel = backToReel;
  box.loadFinal = loadFinal;
  box.workflowOpen = workflowOpen;
  box.workflowLoading = workflowLoading;
  box.workflowTaskId = workflowTaskId;
  box.workflowChoices = workflowChoices;
  box.workflowText = workflowText;
  box.workflowTitle = workflowTitle;
  box.workflowTasks = workflowTasks;
  box.openWorkflow = openWorkflow;
  box.loadWorkflow = loadWorkflow;
  box.persistNode = persistNode;
  box.load = load;
  box.loadPreviewShots = loadPreviewShots;
  box.refreshWorkbench = refreshWorkbench;
  box.takeWorkbenchPulse = takeWorkbenchPulse;
}
