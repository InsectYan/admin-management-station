import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { request, resolveApiBase } from '../../services/apiConfig.js';
import { watchTaskStatus, workStamp } from '../../lib/taskStatus.js';
import { isLocalType } from '../../lib/contentTypes.js';
import { DEFAULT_PAGE_SIZE } from '../../lib/pager.js';

export function installWorkbenchPart1(box) {
  const nodes = [
    { id: 'input', title: '输入与绑定' },
    { id: 'script', title: '剧本' },
    { id: 'storyboard', title: '镜头' },
    { id: 'director', title: '导演台' },
    { id: 'pipeline', title: '全自动' },
    { id: 'assets', title: '资产' },
    { id: 'voice', title: '配音 | 收音' },
    { id: 'subtitle', title: '字幕' },
    { id: 'review', title: '初审' },
    { id: 'compose', title: '合成' },
    { id: 'preview', title: '预览' },
    { id: 'export', title: '导出' },
  ];
  const stepByNode = { input: 1, script: 2, storyboard: 4 };
  const route = useRoute();
  const router = useRouter();
  const project = ref(null);
  const entryLoading = ref(true);
  const voiceLoading = ref(false);
  box.entryToken = 0;
  const bundle = ref(null);
  const episode = ref(null);
  const shots = ref([]);
  const error = ref('');
  const sceneTypes = [ '室内', '室外', '城市', '自然', '古风', '品牌' ];
  const propCategories = [ '服饰', '器物', '食物', '文书', '交通', '其他' ];
  const editingAssetId = ref(null);
  const assetDrawerOpen = ref(false);
  const describing = ref(false);
  const assetTab = ref('list');
  const voiceRows = ref([]);
  const voiceSkipped = ref([]);
  const voiceMode = ref('dub');
  const audioRows = ref([]);
  const audioLoading = ref(false);
  const audioBusy = ref(0);
  const voiceFolders = ref([]);
  const voiceQuery = ref('');
  const voiceFolder = ref('');
  const voicePage = ref(1);
  const voicePageSize = ref(DEFAULT_PAGE_SIZE);
  const selectedVoice = ref(null);
  const voicePreviewUrl = ref('');
  const voiceAudio = ref(null);
  const voicePicks = ref([]);
  const lineDialog = ref(false);
  const lineMode = ref('add');
  const lineShotId = ref(null);
  const lineIndex = ref(0);
  const lineText = ref('');
  const refmodEditor = ref(null);
  const launchShotId = ref('');
  const navTarget = ref('');
  const assetForm = reactive({
    name: '', kind: 'character', description: '', reference_path: '', character_id: '', voice_key: '', speech_rate: '', emotion: '',
    consistency_note: '', scene_type: '', front_path: '', side_path: '', back_path: '', expression_note: '', costume_note: '', lora_ref: '',
    angle_paths: '', prop_category: '', voice_lang: '', speaker_name: '',
    parent_asset_id: null, overhead_note: '', overhead_path: '', grid_camera_note: '',
  });
  const assets = computed(() => bundle.value?.assets || []);
  function importHasScript(item) {
    if (item?.has_script) return true;
    const script = item?.script_data || {};
    return (Array.isArray(script.scenes) && script.scenes.length > 0)
      || (Array.isArray(script.characters) && script.characters.length > 0);
  }
  const scriptImport = computed(() => {
    const imports = (bundle.value?.imports || []).filter(item => !item.deleted_at && importHasScript(item));
    if (!imports.length) return null;
    const wanted = String(route.query.import || '');
    if (wanted) {
      const picked = imports.find(item => String(item.id) === wanted);
      if (picked) return picked;
    }
    const used = new Set(shots.value.map(item => String(item.import_id || '')));
    return imports.find(item => used.has(String(item.id)) || Number(item.shot_count) > 0) || imports[imports.length - 1];
  });
  const bindings = computed(() => bundle.value?.bindings || []);
  const bindingRows = computed(() => bindings.value.map(item => {
    const asset = assets.value.find(row => String(row.id) === String(item.asset_id));
    const shot = shots.value.find(row => String(row.id) === String(item.shot_id));
    return {
      ...item,
      asset_name: asset?.name || '未找到资产',
      asset_kind: assetKind(asset?.kind),
      shot_code: shot?.shot_code || item.shot_id,
      reason: item.reason || '',
    };
  }));
  const suggestionRows = computed(() => assetSuggestions.value.map(item => {
    const asset = assets.value.find(row => String(row.id) === String(item.asset_id));
    const shot = shots.value.find(row => String(row.id) === String(item.shot_id));
    return {
      ...item,
      asset_name: asset?.name || item.asset_id,
      shot_code: shot?.shot_code || item.shot_id,
    };
  }));
  const voiceFiltered = computed(() => voiceRows.value.filter(item => {
    if (voiceFolder.value && item.folder !== voiceFolder.value) return false;
    const keyword = voiceQuery.value.trim();
    return !keyword || item.name.includes(keyword);
  }));
  const voicePageRows = computed(() => {
    const size = voicePageSize.value;
    return voiceFiltered.value.slice((voicePage.value - 1) * size, voicePage.value * size);
  });
  const voiceLineRows = ref([]);
  const voiceLinesLoading = ref(false);
  const voiceImportId = ref('');
  const voiceSpeakerDraft = ref('');
  const voiceSpeakerQuery = ref('');
  box.voiceLineSeq = 0;
  function splitSpeaker(text) {
    const raw = String(text || '').trim();
    const matched = raw.match(/^([^：:\n]{1,16})[：:](.*)$/);
    if (!matched) return { speaker: '', text: raw };
    const name = matched[1].trim();
    if (!name || /[。！？，,、]/.test(name)) return { speaker: '', text: raw };
    return { speaker: name, text: matched[2].trim() };
  }
  function lineList(shot) {
    const stored = shot?.dialogue_lines;
    if (Array.isArray(stored) && stored.length) {
      return stored.map(item => {
        const speaker = String(item?.speaker || '').trim();
        const parsed = speaker ? { speaker, text: String(item?.text || '').trim() } : splitSpeaker(item?.text);
        return {
          speaker: parsed.speaker,
          text: parsed.text,
          voice_key: String(item?.voice_key || '').trim(),
        };
      }).filter(item => item.text);
    }
    const cue = (bundle.value?.voice_cues || []).find(item => String(item.shot_id) === String(shot?.id));
    return String(shot?.dialogue || '').split(/\n+/).map(text => text.trim()).filter(Boolean)
      .map(text => ({ ...splitSpeaker(text), voice_key: cue?.voice_key || '' }));
  }
  const voiceShotOptions = computed(() => (
    voiceImportId.value
      ? shots.value.filter(item => String(item.import_id) === voiceImportId.value)
      : shots.value
  ));
  const voiceVisibleLines = computed(() => {
    const keyword = voiceSpeakerQuery.value;
    if (!keyword) return voiceLineRows.value;
    return voiceLineRows.value.filter(row => String(row.speaker || '').includes(keyword));
  });
  async function loadVoiceLines() {
    const id = projectKey();
    if (!id) return;
    const seq = ++box.voiceLineSeq;
    voiceLinesLoading.value = true;
    try {
      const params = {};
      if (voiceImportId.value) params.import_id = voiceImportId.value;
      const data = await request(`/projects/${id}/voice-lines`, { params });
      if (seq !== box.voiceLineSeq) return;
      voiceLineRows.value = data?.list || [];
    } catch (err) {
      if (seq === box.voiceLineSeq) ElMessage.error(err.message || '对白没有加载出来');
    } finally {
      if (seq === box.voiceLineSeq) voiceLinesLoading.value = false;
    }
  }
  function setVoiceImport(value) {
    voiceImportId.value = value ? String(value) : '';
    loadVoiceLines();
  }
  function applySpeakerFilter() {
    voiceSpeakerQuery.value = voiceSpeakerDraft.value.trim();
  }
  function voiceLabel(key) {
    if (!key) return '—';
    const library = voiceRows.value.find(item => item.voice_key === key);
    if (library) return library.folder ? `${library.folder} / ${library.name}` : library.name;
    const asset = assets.value.find(item => item.kind === 'voice' && item.voice_key === key);
    return asset?.name || '已选音色';
  }
  function shotById(id) {
    return shots.value.find(item => String(item.id) === String(id));
  }
  async function writeLines(shot, lines) {
    await request(`/shots/${shot.id}`, {
      method: 'put',
      data: { dialogue_lines: lines },
    });
  }
  async function saveLineText(row, value) {
    const shot = shotById(row.shot_id);
    if (!shot) return;
    const text = String(value || '').trim();
    if (!text) {
      ElMessage.warning('对白不能是空的，不用这句就点删除');
      return;
    }
    const lines = lineList(shot);
    lines[row.index] = { ...lines[row.index], text };
    await box.runAction(async () => {
      await writeLines(shot, lines);
      ElMessage.success('对白已保存');
    });
  }
  async function saveLineSpeaker(row, value) {
    const shot = shotById(row.shot_id);
    if (!shot) return;
    const lines = lineList(shot);
    lines[row.index] = { ...lines[row.index], speaker: String(value || '').trim() };
    await box.runAction(async () => {
      await writeLines(shot, lines);
      ElMessage.success('人物已保存');
    });
  }
  function openAddLine() {
    lineMode.value = 'add';
    lineShotId.value = voiceShotOptions.value[0]?.id || null;
    lineText.value = '';
    lineDialog.value = true;
  }
  function openSplitLine(row) {
    lineMode.value = 'split';
    lineShotId.value = row.shot_id;
    lineIndex.value = row.index;
    lineText.value = row.text;
    lineDialog.value = true;
  }
  async function removeLine(row) {
    const shot = shotById(row.shot_id);
    if (!shot) return;
    const lines = lineList(shot).filter((_, index) => index !== row.index);
    await box.runAction(async () => {
      await writeLines(shot, lines);
      ElMessage.success('已删除这条对白');
    });
  }
  async function submitLineDialog() {
    const shot = shotById(lineShotId.value);
    if (!shot) {
      ElMessage.warning('请选择镜头');
      return;
    }
    const parts = String(lineText.value || '').split(/\n+/).map(text => text.trim()).filter(Boolean);
    if (!parts.length) {
      ElMessage.warning('请填写对白');
      return;
    }
    const lines = lineList(shot);
    if (lineMode.value === 'split') {
      const current = lines[lineIndex.value] || { voice_key: '', speaker: '' };
      lines.splice(lineIndex.value, 1, ...parts.map(text => {
        const parsed = splitSpeaker(text);
        return {
          speaker: parsed.speaker || current.speaker || '',
          text: parsed.text,
          voice_key: current.voice_key || '',
        };
      }));
    } else {
      parts.forEach(text => lines.push({ ...splitSpeaker(text), voice_key: '' }));
    }
    await box.runAction(async () => {
      await writeLines(shot, lines);
      lineDialog.value = false;
      ElMessage.success(lineMode.value === 'split' ? '已拆开' : '已新增对白');
    });
  }
  const staleShots = computed(() => (bundle.value?.shots || []).filter(item => item.asset_stale));
  const findings = computed(() => bundle.value?.review_findings || []);
  const assetSuggestions = ref([]);
  const voiceSuggestions = ref([]);
  const reviewSuggestions = ref([]);
  const customNodes = ref([]);
  const sharedAssetId = ref('');
  const requestAudio = ref(false);
  const projectId = computed(() => route.params.id);
  box.heldProjectId = '';
  function projectKey() {
    const live = String(route.params.id || '');
    if (live) box.heldProjectId = live;
    return box.heldProjectId;
  }
  const node = computed(() => {
    const raw = String(route.query.node || episode.value?.current_node || 'input');
    const value = raw === 'generate' ? 'storyboard' : (raw === 'refmods' ? 'assets' : raw);
    return nodes.some(item => item.id === value) ? value : 'input';
  });
  const scriptStep = computed(() => stepByNode[node.value] || 0);
  const pipeline = ref(null);
  const pipelineRunning = computed(() => pipeline.value?.status === 'running');
  const stopAllToken = ref(0);
  const localQueue = ref({ items: [] });
  const localQueueOpen = ref(false);
  const runningKinds = computed(() => {
    const kinds = pipeline.value?.running_kinds;
    if (Array.isArray(kinds) && kinds.length) return kinds;
    return pipeline.value?.status === 'running' && pipeline.value?.run_kind ? [ pipeline.value.run_kind ] : [];
  });
  const profilesLive = computed(() => runningKinds.value.includes('profiles'));
  const assetsLive = computed(() => runningKinds.value.includes('assets'));
  const localQueueText = computed(() => {
    const items = localQueue.value?.items || [];
    if (!items.length) return '本地任务空闲';
    const waiting = items.filter(item => item.status !== 'running').length;
    return `本地排队 ${waiting}`;
  });
  const nowTick = ref(Date.now());
  const liveItems = ref([]);
  const liveWide = ref(false);
  const liveDetailOpen = ref(false);
  const liveDetailLoading = ref(false);
  const liveDetail = ref(null);
  const liveStop = ref({ seq: 0, projectId: 0, category: '' });
  const stoppingKey = ref('');
  const stoppingAll = ref(false);
  box.pipelineTimer = 0;
  box.pipelineClock = 0;
  function formatSpan(ms) {
    if (!Number.isFinite(ms) || ms < 0) return '';
    const sec = Math.max(0, Math.floor(ms / 1000));
    const hour = Math.floor(sec / 3600);
    const minute = Math.floor((sec % 3600) / 60);
    const second = sec % 60;
    if (hour) return `${hour}小时${minute}分${second}秒`;
    if (minute) return `${minute}分${second}秒`;
    return `${second}秒`;
  }
  function liveProgress(item) {
    if (item?.waiting) return '待开始';
    const total = Number(item?.total) || 0;
    const done = Number(item?.done) || 0;
    if (total > 0) return `进度 ${Math.min(done, total)}/${total}`;
    if (done > 1) return `进行中 ${done}`;
    return '进行中';
  }
  function liveElapsed(item) {
    if (item?.waiting) return '';
    const start = Date.parse(item?.started_at || '');
    if (!Number.isFinite(start)) return '';
    return formatSpan(nowTick.value - start);
  }
  function liveClock(item) {
    if (item?.waiting) return '';
    const start = Date.parse(item?.flow_started_at || item?.started_at || '');
    if (!Number.isFinite(start)) return '';
    const date = new Date(start);
    const pad = value => String(value).padStart(2, '0');
    const clock = `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
    return `开始 ${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${clock}`;
  }
  async function loadLive() {
    try {
      const data = await request('/live-work');
      liveItems.value = data?.items || [];
    } catch {
      liveItems.value = [];
    }
  }
  let liveDetailTimer = 0;
  function stopLiveDetailPoll() {
    if (typeof liveDetailTimer === 'function') liveDetailTimer();
    else if (liveDetailTimer) clearInterval(liveDetailTimer);
    liveDetailTimer = 0;
  }
  function applyLiveDetail(item, data) {
    liveDetail.value = {
      project_name: data?.project_name || item.project_name,
      task_label: data?.task_label || item.category_label,
      category_label: data?.category_label || item.category_label,
      flow_started_at: data?.waiting ? '' : (data?.flow_started_at || item.flow_started_at),
      waiting: Boolean(data?.waiting || item.waiting),
      done: data?.done ?? item.done,
      total: data?.total ?? item.total,
      chapters: Array.isArray(data?.chapters) ? data.chapters : [],
      shots: Array.isArray(data?.shots) ? data.shots : [],
      functions: Array.isArray(data?.functions) ? data.functions : [],
      workflows: Array.isArray(data?.workflows) ? data.workflows : [],
      current_stage: data?.current_stage || '',
      stages: Array.isArray(data?.stages) ? data.stages : [],
    };
  }
  async function openLiveDetail(item) {
    liveDetailOpen.value = true;
    liveDetail.value = null;
    liveDetailLoading.value = true;
    stopLiveDetailPoll();
    try {
      const data = await request('/live-work/detail', { params: { key: item.key } });
      applyLiveDetail(item, data);
      if (String(item.key || '').startsWith('director:')) {
        const takeId = String(item.key).slice('director:'.length);
        let last = '';
        liveDetailTimer = watchTaskStatus(running => {
          if (!liveDetailOpen.value) {
            stopLiveDetailPoll();
            return;
          }
          const mine = (running || []).filter(row => (
            (row.kind === 'director' && String(row.take_id) === takeId)
            || (row.kind === 'task' && String(row.take_id) === takeId)
          ));
          const stamp = workStamp(mine);
          if (stamp === last) return;
          last = stamp;
          request('/live-work/detail', { params: { key: item.key } })
            .then(next => { if (liveDetailOpen.value) applyLiveDetail(item, next); })
            .catch(() => {});
        });
      }
    } catch (err) {
      liveDetailOpen.value = false;
      ElMessage.error(err.message || '没有读到这条任务');
    } finally {
      liveDetailLoading.value = false;
    }
  }
  watch(liveDetailOpen, open => { if (!open) stopLiveDetailPoll(); });
  onUnmounted(stopLiveDetailPoll);
  async function stopLive(item) {
    if (!item?.stop || stoppingKey.value) return;
    stoppingKey.value = item.key;
    try {
      await request('/live-work/stop', { method: 'post', data: item.stop });
      if (item.stop.type === 'claims' && item.category === 'prompts' && String(item.project_id) === String(projectKey())) {
        liveStop.value = { seq: liveStop.value.seq + 1, projectId: item.project_id, category: 'prompts' };
      }
      await loadLive();
      await loadPipeline();
      ElMessage.info('已停止这条任务');
    } catch (err) {
      ElMessage.error(err.message || '没有停止');
    } finally {
      if (stoppingKey.value === item.key) stoppingKey.value = '';
    }
  }
  async function loadLocalQueue() {
    try {
      localQueue.value = await request('/local-queue') || { items: [] };
    } catch {
      localQueue.value = { items: [] };
    }
  }
  function openLocalQueue() {
    localQueueOpen.value = true;
    loadLocalQueue();
  }
  async function stopAllWork() {
    if (!liveItems.value.length || stoppingAll.value) return;
    stoppingAll.value = true;
    stopAllToken.value += 1;
    try {
      const data = await request('/live-work/stop-all', { method: 'post' });
      await loadPipeline();
      const memory = data?.memory || {};
      const skipped = memory.comfy === 'skipped' || memory.ollama === 'skipped';
      const failed = memory.comfy === 'failed' || memory.ollama === 'failed';
      if (skipped) ElMessage.info('已停止能停下的任务，仍有任务在执行，没有释放显存');
      else if (failed) ElMessage.info('已停止全部任务，本地显存没有完全释放');
      else ElMessage.info('已停止全部任务，并释放本地模型显存');
    } catch (err) {
      ElMessage.error(err.message || '没有停止');
    } finally {
      stoppingAll.value = false;
    }
  }
  async function stopMatched(scopes, doneText) {
    try {
      await request(`/projects/${projectKey()}/full-auto/stop-match`, { method: 'post', data: { scopes } });
      await loadPipeline();
      ElMessage.info(doneText);
    } catch (err) {
      ElMessage.error(err.message || '没有停止');
    }
  }
  function stopAssetProfiles() {
    return stopMatched([ 'profiles' ], '已停止生成资产描述');
  }
  function stopAssetPictures() {
    return stopMatched([ 'assets', 'assets-reset' ], '已停止设定图');
  }
  async function loadPipeline() {
    const id = projectKey();
    if (!id) return;
    loadLocalQueue();
    loadLive();
    try {
      pipeline.value = await request(`/projects/${id}/full-auto/active`);
    } catch {
      pipeline.value = null;
    }
  }
  const shotQuery = computed(() => String(route.query.shot || ''));
  const takeQuery = computed(() => String(route.query.take || ''));
  const finalQuery = computed(() => String(route.query.final || ''));
  const finalDetail = ref(null);
  const finalMissing = ref(false);
  const finalFileUrl = computed(() => (finalQuery.value ? `${resolveApiBase()}/outputs/${finalQuery.value}/file` : ''));
  const previewShots = computed(() => {
    const imports = bundle.value?.imports || [];
    const importId = previewImportId.value;
    return shots.value.filter(item => !importId || String(item.import_id) === importId).map(item => {
      const chapter = imports.find(row => String(row.id) === String(item.import_id));
      return {
        ...item,
        chapter_title: chapter?.chapter_title || (item.import_id ? '未命名章节' : '未关联快照'),
      };
    });
  });
  const previewImportId = ref(String(route.query.import || ''));
  const previewImports = computed(() => (bundle.value?.imports || []).filter(item => !item.deleted_at));
  function previewImportLabel(item) {
    const title = String(item.chapter_title || '').trim();
    return title || `快照 #${item.id}`;
  }
  function setPreviewImport(value) {
    previewImportId.value = value ? String(value) : '';
    previewPage.value = 1;
    const query = { ...route.query, node: 'preview' };
    delete query.shot;
    delete query.take;
    if (previewImportId.value) query.import = previewImportId.value;
    else delete query.import;
    router.replace({ query });
  }
  const previewPage = ref(1);
  const previewPageSize = ref(DEFAULT_PAGE_SIZE);
  const previewPageRows = computed(() => {
    const size = previewPageSize.value;
    return previewShots.value.slice((previewPage.value - 1) * size, previewPage.value * size);
  });
  watch(previewShots, (rows) => {
    const max = Math.max(1, Math.ceil(rows.length / previewPageSize.value));
    if (previewPage.value > max) previewPage.value = max;
  });
  function assetKind(kind) {
    return { character: '角色', scene: '场景', prop: '道具', voice: '配音', bgm: '背景音乐', sfx: '音效', subtitle_style: '字幕样式', transition: '转场' }[kind] || kind;
  }
  async function runCustom(item) {
    try {
      const data = await request(`/projects/${projectKey()}/nodes/${item.node_key}/run`, { method: 'post', data: {} });
      const count = data?.findings?.length || 0;
      const text = data?.warning || data?.note || (count ? `记下 ${count} 条问题` : '这项检查没有发现问题');
      if (data?.warning) {
        ElMessage.warning(text);
        await box.load();
      } else {
        ElMessage.success(text);
      }
    } catch (err) {
      ElMessage.error(err.message);
    }
  }
  async function linkShared() {
    await box.runAction(async () => {
      await request(`/projects/${projectKey()}/assets/link`, {
        method: 'post',
        data: { library_asset_id: Number(sharedAssetId.value) },
      });
      sharedAssetId.value = '';
      ElMessage.success('已引用共享资产');
    });
  }
  function nodeMark(id) {
    const tasks = bundle.value?.tasks || [];
    const imports = (bundle.value?.imports || []).filter(item => !item.deleted_at);
    if (id === 'input') {
      if (project.value?.package_version) return 'ok';
      if (project.value?.pin_mode === 'local' || project.value?.pin_mode === 'optional') return 'ok';
      if (project.value?.pin_mode === 'legacy') return 'warn';
      return 'idle';
    }
    if (id === 'script') {
      if (isLocalType(project.value?.content_type)) return (bundle.value?.copy_blocks || []).length ? 'ok' : 'idle';
      return imports.length ? 'ok' : 'idle';
    }
    if (id === 'storyboard') return (shots.value.length || Number(bundle.value?.shot_total) || 0) ? 'ok' : 'idle';
    if (id === 'pipeline') return pipeline.value?.status === 'running' ? 'warn' : 'idle';
    if (id === 'assets') return assets.value.length ? 'ok' : 'idle';
    if (id === 'generate' || id === 'preview') {
      const latest = tasks[0];
      if (!latest) return 'idle';
      if ([ 'pending', 'queued', 'running', 'saving' ].includes(latest.status)) return 'run';
      if (latest.status === 'failed') return 'bad';
      if (latest.status === 'success') return 'ok';
    }
    return 'idle';
  }
  function assetPayload(includeCharacterId) {
    return {
      name: assetForm.name.trim(),
      kind: assetForm.kind,
      description: assetForm.description,
      reference_path: assetForm.reference_path,
      character_id: includeCharacterId ? assetForm.character_id : '',
      voice_key: assetForm.voice_key,
      speech_rate: assetForm.speech_rate,
      emotion: assetForm.emotion,
      consistency_note: assetForm.consistency_note,
      scene_type: assetForm.scene_type,
      front_path: assetForm.front_path,
      side_path: assetForm.side_path,
      back_path: assetForm.back_path,
      expression_note: assetForm.expression_note,
      costume_note: assetForm.costume_note,
      lora_ref: assetForm.lora_ref,
      angle_paths: assetForm.angle_paths,
      prop_category: assetForm.prop_category,
      voice_lang: assetForm.voice_lang,
      speaker_name: assetForm.speaker_name,
      parent_asset_id: assetForm.parent_asset_id || null,
      overhead_note: assetForm.overhead_note,
      overhead_path: assetForm.overhead_path,
      grid_camera_note: assetForm.grid_camera_note,
    };
  }
  function openAssetCreate() {
    resetAssetForm();
    assetDrawerOpen.value = true;
  }
  function openAssetEdit(row) {
    resetAssetForm();
    fillAsset(row);
    assetDrawerOpen.value = true;
  }
  function resetAssetForm() {
    editingAssetId.value = null;
    assetForm.name = '';
    assetForm.kind = 'character';
    assetForm.description = '';
    assetForm.reference_path = '';
    assetForm.character_id = '';
    assetForm.voice_key = '';
    assetForm.speech_rate = '';
    assetForm.emotion = '';
    assetForm.consistency_note = '';
    assetForm.scene_type = '';
    assetForm.front_path = '';
    assetForm.side_path = '';
    assetForm.back_path = '';
    assetForm.expression_note = '';
    assetForm.costume_note = '';
    assetForm.lora_ref = '';
    assetForm.angle_paths = '';
    assetForm.prop_category = '';
    assetForm.voice_lang = '';
    assetForm.speaker_name = '';
    assetForm.parent_asset_id = null;
    assetForm.overhead_note = '';
    assetForm.overhead_path = '';
    assetForm.grid_camera_note = '';
  }
  function fillAsset(row) {
    editingAssetId.value = row.id;
    assetForm.name = row.name || '';
    assetForm.kind = row.kind || 'character';
    assetForm.description = row.description || '';
    assetForm.reference_path = row.reference_path || '';
    assetForm.character_id = row.character_id || '';
    assetForm.voice_key = row.voice_key || '';
    assetForm.speech_rate = row.speech_rate || '';
    assetForm.emotion = row.emotion || '';
    assetForm.consistency_note = row.consistency_note || '';
    assetForm.scene_type = row.scene_type || '';
    assetForm.front_path = row.front_path || '';
    assetForm.side_path = row.side_path || '';
    assetForm.back_path = row.back_path || '';
    assetForm.expression_note = row.expression_note || '';
    assetForm.costume_note = row.costume_note || '';
    assetForm.lora_ref = row.lora_ref || '';
    assetForm.angle_paths = row.angle_paths || '';
    assetForm.prop_category = row.prop_category || '';
    assetForm.voice_lang = row.voice_lang || '';
    assetForm.speaker_name = row.speaker_name || '';
    assetForm.parent_asset_id = row.parent_asset_id || null;
    assetForm.overhead_note = row.overhead_note || '';
    assetForm.overhead_path = row.overhead_path || '';
    assetForm.grid_camera_note = row.grid_camera_note || '';
  }
  async function createAsset() {
    if (!assetForm.name.trim()) return;
    try {
      const created = await request(`/projects/${projectKey()}/assets`, { method: 'post', data: assetPayload(false) });
      if (created?.id) await refmodEditor.value?.flush?.(created.id);
      assetDrawerOpen.value = false;
      resetAssetForm();
      await box.load();
      ElMessage.success(created?.character_id ? `已新增，人物编号 ${created.character_id}` : '已新增');
    } catch (err) {
      ElMessage.error(err.message || '没有新增');
    }
  }
  async function describeAsset() {
    if (![ 'character', 'scene', 'prop' ].includes(assetForm.kind)) return;
    if (!assetForm.name.trim()) {
      ElMessage.warning('先写名称');
      return;
    }
    describing.value = true;
    try {
      const data = await request(`/projects/${projectKey()}/assets/describe`, {
        method: 'post',
        data: {
          kind: assetForm.kind,
          name: assetForm.name.trim(),
          notes: [
            assetForm.description,
            assetForm.consistency_note,
            assetForm.costume_note,
            assetForm.grid_camera_note,
            assetForm.overhead_note,
          ].filter(Boolean).join('\n'),
          costume_note: assetForm.costume_note,
        },
      });
      assetForm.description = data?.description || '';
      if (assetForm.kind === 'character') assetForm.consistency_note = data?.consistency_note || assetForm.consistency_note;
      if (assetForm.kind === 'scene') {
        assetForm.grid_camera_note = data?.grid_camera_note || assetForm.grid_camera_note;
        assetForm.overhead_note = data?.overhead_note || assetForm.overhead_note;
      }
      ElMessage.success(assetForm.kind === 'scene' ? '已写入母镜头提示词、九宫格提示词和俯视图说明' : '已写入描述和视角图提示词');
    } catch (err) {
      ElMessage.error(err.message || '没有生成描述');
    } finally {
      describing.value = false;
    }
  }
  box.nodes = nodes;
  box.stepByNode = stepByNode;
  box.route = route;
  box.router = router;
  box.project = project;
  box.entryLoading = entryLoading;
  box.voiceLoading = voiceLoading;
  box.bundle = bundle;
  box.episode = episode;
  box.shots = shots;
  box.error = error;
  box.sceneTypes = sceneTypes;
  box.propCategories = propCategories;
  box.editingAssetId = editingAssetId;
  box.assetDrawerOpen = assetDrawerOpen;
  box.describing = describing;
  box.assetTab = assetTab;
  box.voiceRows = voiceRows;
  box.voiceSkipped = voiceSkipped;
  box.voiceMode = voiceMode;
  box.audioRows = audioRows;
  box.audioLoading = audioLoading;
  box.audioBusy = audioBusy;
  box.voiceFolders = voiceFolders;
  box.voiceQuery = voiceQuery;
  box.voiceFolder = voiceFolder;
  box.voicePage = voicePage;
  box.voicePageSize = voicePageSize;
  box.selectedVoice = selectedVoice;
  box.voicePreviewUrl = voicePreviewUrl;
  box.voiceAudio = voiceAudio;
  box.voicePicks = voicePicks;
  box.lineDialog = lineDialog;
  box.lineMode = lineMode;
  box.lineShotId = lineShotId;
  box.lineIndex = lineIndex;
  box.lineText = lineText;
  box.refmodEditor = refmodEditor;
  box.launchShotId = launchShotId;
  box.navTarget = navTarget;
  box.assetForm = assetForm;
  box.assets = assets;
  box.importHasScript = importHasScript;
  box.scriptImport = scriptImport;
  box.bindings = bindings;
  box.bindingRows = bindingRows;
  box.suggestionRows = suggestionRows;
  box.voiceFiltered = voiceFiltered;
  box.voicePageRows = voicePageRows;
  box.voiceLineRows = voiceLineRows;
  box.voiceLinesLoading = voiceLinesLoading;
  box.voiceImportId = voiceImportId;
  box.voiceSpeakerDraft = voiceSpeakerDraft;
  box.voiceSpeakerQuery = voiceSpeakerQuery;
  box.splitSpeaker = splitSpeaker;
  box.lineList = lineList;
  box.voiceShotOptions = voiceShotOptions;
  box.voiceVisibleLines = voiceVisibleLines;
  box.loadVoiceLines = loadVoiceLines;
  box.setVoiceImport = setVoiceImport;
  box.applySpeakerFilter = applySpeakerFilter;
  box.voiceLabel = voiceLabel;
  box.shotById = shotById;
  box.writeLines = writeLines;
  box.saveLineText = saveLineText;
  box.saveLineSpeaker = saveLineSpeaker;
  box.openAddLine = openAddLine;
  box.openSplitLine = openSplitLine;
  box.removeLine = removeLine;
  box.submitLineDialog = submitLineDialog;
  box.staleShots = staleShots;
  box.findings = findings;
  box.assetSuggestions = assetSuggestions;
  box.voiceSuggestions = voiceSuggestions;
  box.reviewSuggestions = reviewSuggestions;
  box.customNodes = customNodes;
  box.sharedAssetId = sharedAssetId;
  box.requestAudio = requestAudio;
  box.projectId = projectId;
  box.projectKey = projectKey;
  box.node = node;
  box.scriptStep = scriptStep;
  box.pipeline = pipeline;
  box.pipelineRunning = pipelineRunning;
  box.stopAllToken = stopAllToken;
  box.localQueue = localQueue;
  box.localQueueOpen = localQueueOpen;
  box.runningKinds = runningKinds;
  box.profilesLive = profilesLive;
  box.assetsLive = assetsLive;
  box.localQueueText = localQueueText;
  box.nowTick = nowTick;
  box.liveItems = liveItems;
  box.liveWide = liveWide;
  box.liveDetailOpen = liveDetailOpen;
  box.liveDetailLoading = liveDetailLoading;
  box.liveDetail = liveDetail;
  box.liveStop = liveStop;
  box.stoppingKey = stoppingKey;
  box.stoppingAll = stoppingAll;
  box.formatSpan = formatSpan;
  box.liveProgress = liveProgress;
  box.liveElapsed = liveElapsed;
  box.liveClock = liveClock;
  box.loadLive = loadLive;
  box.openLiveDetail = openLiveDetail;
  box.stopLive = stopLive;
  box.loadLocalQueue = loadLocalQueue;
  box.openLocalQueue = openLocalQueue;
  box.stopAllWork = stopAllWork;
  box.stopMatched = stopMatched;
  box.stopAssetProfiles = stopAssetProfiles;
  box.stopAssetPictures = stopAssetPictures;
  box.loadPipeline = loadPipeline;
  box.shotQuery = shotQuery;
  box.takeQuery = takeQuery;
  box.finalQuery = finalQuery;
  box.finalDetail = finalDetail;
  box.finalMissing = finalMissing;
  box.finalFileUrl = finalFileUrl;
  box.previewShots = previewShots;
  box.previewImportId = previewImportId;
  box.previewImports = previewImports;
  box.previewImportLabel = previewImportLabel;
  box.setPreviewImport = setPreviewImport;
  box.previewPage = previewPage;
  box.previewPageSize = previewPageSize;
  box.previewPageRows = previewPageRows;
  box.assetKind = assetKind;
  box.runCustom = runCustom;
  box.linkShared = linkShared;
  box.nodeMark = nodeMark;
  box.assetPayload = assetPayload;
  box.openAssetCreate = openAssetCreate;
  box.openAssetEdit = openAssetEdit;
  box.resetAssetForm = resetAssetForm;
  box.fillAsset = fillAsset;
  box.createAsset = createAsset;
  box.describeAsset = describeAsset;
}
