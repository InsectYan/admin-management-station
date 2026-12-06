<template>
  <section class="cartoon-module director-page">
    <header class="director-page__head">
      <h3 class="cartoon-module__title">导演台</h3>
        <p class="cartoon-module__hint">把多条镜头收成一条时间线。手动组合会提交采样。用模型编排只保存草稿，不提交采样。</p>
        <div class="cartoon-toolbar">
          <el-button :loading="saving" @click="saveCurrent('manual')">保存组合</el-button>
          <el-tooltip content="只把当前镜头顺序和提示词存成草稿，不会向 ComfyUI 提交采样。自动编排尚未接入。" placement="top">
            <el-button @click="saveCurrent('model')">用模型编排</el-button>
          </el-tooltip>
          <el-button type="primary" :loading="generating" :disabled="!form.segments.length" @click="generateCurrent">提交采样</el-button>
          <el-button v-if="directorBusy" type="danger" plain :loading="takeStopping" @click="stopCurrent">停止</el-button>
          <el-button v-if="form.id" type="danger" plain @click="removeCurrent">删除</el-button>
        </div>
      </header>
    <div class="director-page__body">
      <aside class="director-page__takes">
        <div class="cartoon-toolbar">
          <el-button type="primary" plain @click="startNew">新组合</el-button>
        </div>
        <el-empty v-if="!takes.length" description="还没有组合" />
        <button
          v-for="item in takes"
          :key="item.id"
          type="button"
          class="director-take"
          :class="{ 'is-active': form.id === item.id }"
          @click="applyTake(item)"
        >
          <strong>{{ item.title || `组合 ${item.id}` }}</strong>
          <span>{{ taskLabel(item.task_type) }} · {{ statusText(item.status) }}</span>
        </button>
      </aside>
      <div class="director-page__editor">
        <el-form label-width="108px">
          <el-form-item label="名称">
            <el-input v-model="form.title" placeholder="例如 第 3 场" />
          </el-form-item>
          <el-form-item label="工作流">
            <el-select v-model="form.precheck_workflow_id" placeholder="导演台工作流" style="width: 100%">
              <el-option v-for="item in workflows" :key="item.id" :label="`${item.name} #${item.id}`" :value="item.id" />
            </el-select>
            <p v-if="!workflows.length" class="cartoon-module__hint">预检里还没有导演台工作流。重启预检后再打开这一页。</p>
          </el-form-item>
          <el-form-item>
            <template #label>
              <span class="director-label">任务类型 <el-tooltip content="t2v 只靠文字。i2v 用镜头首帧。fl2v 用首尾帧。r2v 用参考图。v2v 按原视频时间线重绘。rv2v 在原视频上再加参考图和声音。mixed 一段一种。" placement="top"><el-icon><QuestionFilled /></el-icon></el-tooltip></span>
            </template>
            <el-select v-model="form.task_type" style="width: 100%">
              <el-option v-for="item in TASKS" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
          <el-form-item v-if="needsSource" label="原视频">
            <el-select v-model="form.sourcePath" placeholder="选一条已有成片" style="width: 100%" filterable>
              <el-option v-for="item in videos" :key="item.path" :label="item.label" :value="item.path" />
            </el-select>
            <p class="cartoon-module__hint">v2v / rv2v 按这条成片的时间往下走。页面上的每段提示词会改对应时间段。</p>
          </el-form-item>
          <el-form-item v-if="needsSource" label="声音">
            <el-select v-model="form.audio_mode" style="width: 220px">
              <el-option label="重新生成" value="generate" />
              <el-option label="沿用原视频" value="source" />
              <el-option label="静音" value="mute" />
            </el-select>
          </el-form-item>
          <el-form-item label="总提示词">
            <el-input v-model="form.shared_prompt" type="textarea" :rows="2" placeholder="整条时间线共用。各段提示词优先。" />
          </el-form-item>
          <el-form-item label="镜头">
            <el-select v-model="pickedIds" multiple filterable placeholder="选择要串在一起的镜头" style="width: 100%" @change="syncSegments">
              <el-option v-for="item in candidates" :key="item.id" :label="shotOption(item)" :value="item.id" />
            </el-select>
          </el-form-item>
        </el-form>

        <div v-if="form.segments.length" class="director-segments">
          <article v-for="(segment, index) in form.segments" :key="segment.shot_id || index" class="director-segment">
            <header>
              <strong>第 {{ index + 1 }} 段 · {{ segment.shot_code || `镜头 ${segment.shot_id}` }}</strong>
              <el-input-number v-model="segment.seconds" :min="1" :max="10" :step="1" />
              <span>秒</span>
            </header>
            <div class="director-frames">
              <div class="director-frame">
                <span>首帧</span>
                <img v-if="frameUrl(segment, 'start')" :src="frameUrl(segment, 'start')" alt="" />
                <el-upload
                  action="#"
                  accept="image/png,image/jpeg,image/webp"
                  :auto-upload="false"
                  :show-file-list="false"
                  :on-change="file => uploadFrame(segment, 'start', file)"
                >
                  <el-button size="small">上传首帧</el-button>
                </el-upload>
              </div>
              <div class="director-frame">
                <span>尾帧</span>
                <img v-if="frameUrl(segment, 'end')" :src="frameUrl(segment, 'end')" alt="" />
                <el-upload
                  action="#"
                  accept="image/png,image/jpeg,image/webp"
                  :auto-upload="false"
                  :show-file-list="false"
                  :on-change="file => uploadFrame(segment, 'end', file)"
                >
                  <el-button size="small">上传尾帧</el-button>
                </el-upload>
              </div>
            </div>
            <p class="cartoon-module__hint">首帧记在这个镜头上。尾帧可以不传，不传就只按首帧生成。</p>
            <el-input v-model="segment.prompt" type="textarea" :rows="3" placeholder="这一段的提示词，不会写回镜头原稿" />
            <p v-if="segment.assets.length" class="cartoon-module__hint">本段素材：{{ segment.assets.map(item => item.name).join('、') }}</p>
            <el-select v-if="segment.assets.length" v-model="segment.assetIds" multiple placeholder="本段 Picture，最多 9 张" style="width: 100%">
              <el-option v-for="asset in segment.assets" :key="asset.id" :label="`${asset.name}`" :value="asset.id" />
            </el-select>
          </article>
        </div>

        <el-form label-width="108px" class="director-params">
          <el-form-item>
            <template #label>
              <span class="director-label">共用图片 <el-tooltip content="整条时间线的 Picture 1 到 9。提示词里用尖括号包住 Picture 1，对应第 1 张。" placement="top"><el-icon><QuestionFilled /></el-icon></el-tooltip></span>
            </template>
            <el-select v-model="form.pictureAssetIds" multiple placeholder="从已选镜头的素材里挑，最多 9 张" style="width: 100%">
              <el-option v-for="asset in sharedAssets" :key="asset.id" :label="asset.name" :value="asset.id" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <template #label>
              <span class="director-label">共用声音 <el-tooltip content="Audio 1 到 3。提示词里用尖括号包住 Audio 1。这里只列出素材库里真正的音频文件。" placement="top"><el-icon><QuestionFilled /></el-icon></el-tooltip></span>
            </template>
            <el-select v-model="form.audioAssetIds" multiple placeholder="最多 3 条" style="width: 100%">
              <el-option v-for="asset in audioAssets" :key="asset.id" :label="asset.name" :value="asset.id" />
            </el-select>
            <p v-if="!audioAssets.length" class="cartoon-module__hint">当前镜头素材里没有音频文件。声音仍可由任务类型的「声音」选项决定。</p>
          </el-form-item>
          <el-form-item label="尺寸">
            <el-input-number v-model="form.width" :min="256" :max="1920" :step="16" />
            <span class="director-times">×</span>
            <el-input-number v-model="form.height" :min="256" :max="1920" :step="16" />
          </el-form-item>
          <el-form-item label="采样">
            <span class="director-inline">步数</span>
            <el-input-number v-model="form.steps" :min="1" :max="50" />
            <span class="director-inline">CFG</span>
            <el-input-number v-model="form.cfg" :min="0" :max="10" :step="0.5" />
            <span class="director-inline">帧率</span>
            <el-input-number v-model="form.fps" :min="8" :max="60" />
          </el-form-item>
          <el-form-item label="偏移">
            <span class="director-inline">画面</span>
            <el-input-number v-model="form.shift_video" :min="0" :max="20" :step="0.5" />
            <span class="director-inline">声音</span>
            <el-input-number v-model="form.shift_audio" :min="0" :max="20" :step="0.5" />
            <span class="director-inline">参考边长</span>
            <el-input-number v-model="form.ref_max_size" :min="256" :max="1920" :step="16" />
          </el-form-item>
          <el-form-item label="种子">
            <el-input v-model="form.seed" placeholder="留空则由节点自定" style="width: 220px" />
          </el-form-item>
          <el-form-item>
            <template #label>
              <span class="director-label">小脸修复 <el-tooltip content="每段跟踪一张脸，裁到约 768 后重绘再贴回。这一段里只能有一张主脸。" placement="top"><el-icon><QuestionFilled /></el-icon></el-tooltip></span>
            </template>
            <el-switch v-model="form.face_refine" />
            <template v-if="form.face_refine">
              <span class="director-inline">置信度</span>
              <el-input-number v-model="form.face_confidence" :min="0.05" :max="0.95" :step="0.05" />
              <span class="director-inline">重绘</span>
              <el-input-number v-model="form.face_denoise" :min="0.05" :max="1" :step="0.05" />
              <span class="director-inline">步数</span>
              <el-input-number v-model="form.face_steps" :min="1" :max="20" />
            </template>
          </el-form-item>
        </el-form>

        <p v-if="activeTake?.task" class="cartoon-module__hint">
          最近一次任务 #{{ activeTake.task.id }} · {{ statusText(activeTake.task.status) }}
          <a v-if="activeOutput" class="cartoon-precheck-link" :href="activeOutput" target="_blank" rel="noreferrer">播放成片</a>
        </p>
        <video v-if="activeOutput" class="director-player" :src="activeOutput" controls></video>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { QuestionFilled } from '@element-plus/icons-vue';
import { request, resolveApiBase } from '../services/apiConfig.js';

const TASKS = [
  { value: 't2v', label: '文生视频' },
  { value: 'i2v', label: '图生视频' },
  { value: 'fl2v', label: '首尾帧' },
  { value: 'r2v', label: '参考主体' },
  { value: 'v2v', label: '原视频改写' },
  { value: 'rv2v', label: '参考素材改视频' },
  { value: 'mixed', label: '混合' },
];

const props = defineProps({
  stopAllToken: { type: Number, default: 0 },
});
const route = useRoute();
const takes = ref([]);
const candidates = ref([]);
const workflows = ref([]);
const videos = ref([]);
const pickedIds = ref([]);
const saving = ref(false);
const generating = ref(false);
const takeStopping = ref(false);
const directorBusy = computed(() => {
  const status = activeTake.value?.task?.status || activeTake.value?.status;
  return generating.value || [ 'running', 'queued', 'saving' ].includes(status);
});
let pollTimer = 0;

const form = reactive(blankForm());

const needsSource = computed(() => form.task_type === 'v2v' || form.task_type === 'rv2v');
const sharedAssets = computed(() => {
  const map = new Map();
  form.segments.forEach(segment => {
    (segment.assets || []).forEach(asset => {
      if (asset?.id && !isAudioName(asset)) map.set(asset.id, asset);
    });
  });
  return [ ...map.values() ];
});
const audioAssets = computed(() => {
  const map = new Map();
  form.segments.forEach(segment => {
    (segment.assets || []).forEach(asset => {
      if (asset?.id && isAudioName(asset)) map.set(asset.id, asset);
    });
  });
  return [ ...map.values() ];
});
const activeTake = computed(() => takes.value.find(item => item.id === form.id) || null);
const activeOutput = computed(() => {
  const output = (activeTake.value?.outputs || []).find(item => item.media_kind === 'video' && item.id);
  return output ? `${resolveApiBase()}/outputs/${output.id}/file` : '';
});

function blankForm() {
  return {
    id: null,
    title: '',
    precheck_workflow_id: null,
    task_type: 'fl2v',
    width: 864,
    height: 480,
    fps: 24,
    steps: 25,
    cfg: 1,
    sampler: 'res_multistep',
    scheduler: 'simple',
    shift_video: 12,
    shift_audio: 3,
    seed: '',
    ref_max_size: 864,
    shared_prompt: '',
    face_refine: true,
    face_confidence: 0.35,
    face_denoise: 0.4,
    face_steps: 8,
    audio_mode: 'generate',
    sourcePath: '',
    pictureAssetIds: [],
    audioAssetIds: [],
    segments: [],
  };
}
function taskLabel(value) {
  return TASKS.find(item => item.value === value)?.label || value || '';
}
function statusText(status) {
  return { draft: '草稿', running: '生成中', queued: '排队', saving: '保存中', success: '完成', failed: '失败', cancelled: '已取消', stopped: '已停止' }[status] || status || '草稿';
}
function shotOption(item) {
  const code = item.shot_code || `#${item.id}`;
  const text = String(item.description || item.prompt || '').slice(0, 24);
  return text ? `${code} ${text}` : code;
}
function isAudioName(asset) {
  return /\.(mp3|wav|flac|m4a|ogg|aac)$/i.test(String(asset.name || ''));
}
function projectId() {
  return route.params.id;
}
function candidateById(id) {
  return candidates.value.find(item => String(item.id) === String(id));
}
function frameUrl(segment, which) {
  const stored = which === 'end' ? segment.end_path : segment.start_path;
  if (!stored || !segment.shot_id) return '';
  const kind = which === 'end' ? 'end' : (String(stored).includes('/manual.') ? 'manual' : 'auto');
  return `${resolveApiBase()}/projects/${projectId()}/shots/${segment.shot_id}/frame/${kind}?v=${encodeURIComponent(stored)}`;
}
function uploadFrame(segment, target, uploadFile) {
  const raw = uploadFile?.raw;
  if (!raw || !segment.shot_id) return;
  if (raw.type && !/^image\/(png|jpeg|webp)$/.test(raw.type)) {
    ElMessage.warning('请上传 png、jpg 或 webp');
    return;
  }
  const reader = new FileReader();
  reader.onload = async () => {
    try {
      const saved = await request(`/projects/${projectId()}/shots/${segment.shot_id}/frame`, {
        method: 'post',
        data: { data_base64: String(reader.result || ''), target },
      });
      const next = target === 'end' ? saved.end_frame_path : saved.manual_frame_path;
      if (target === 'end') segment.end_path = next || segment.end_path;
      else segment.start_path = next || segment.start_path;
      const shot = candidateById(segment.shot_id);
      if (shot) {
        if (target === 'end') shot.end_path = segment.end_path;
        else shot.start_path = segment.start_path;
      }
    } catch (err) {
      ElMessage.error(err.message || '没有上传');
    }
  };
  reader.readAsDataURL(raw);
}
function syncSegments() {
  const previous = new Map(form.segments.map(item => [ String(item.shot_id), item ]));
  form.segments = pickedIds.value.map(id => {
    const kept = previous.get(String(id));
    if (kept) return kept;
    const shot = candidateById(id) || {};
    return {
      shot_id: id,
      shot_code: shot.shot_code || '',
      prompt: shot.prompt || '',
      seconds: Math.max(1, Math.round(Number(shot.duration_ms || 5000) / 1000)),
      start_path: shot.start_path || '',
      end_path: shot.end_path || '',
      assets: shot.assets || [],
      assetIds: [],
    };
  });
}
function slotsOf(kind, ids, limit) {
  return ids.slice(0, limit).map((id, index) => ({
    kind,
    slot_index: index + 1,
    asset_id: id,
    label: sharedAssets.value.find(item => item.id === id)?.name
      || audioAssets.value.find(item => item.id === id)?.name
      || '',
  }));
}
function bodyOf(draftSource) {
  const slots = [
    ...slotsOf('picture', form.pictureAssetIds, 9),
    ...slotsOf('audio', form.audioAssetIds, 3),
  ];
  if (form.sourcePath) {
    slots.push({ kind: 'video', slot_index: 1, file_path: form.sourcePath, label: '原视频' });
  }
  return {
    import_id: Number(route.query.import) > 0 ? Number(route.query.import) : null,
    precheck_workflow_id: form.precheck_workflow_id,
    title: form.title,
    task_type: form.task_type,
    width: form.width,
    height: form.height,
    fps: form.fps,
    steps: form.steps,
    cfg: form.cfg,
    sampler: form.sampler,
    scheduler: form.scheduler,
    shift_video: form.shift_video,
    shift_audio: form.shift_audio,
    seed: form.seed,
    ref_max_size: form.ref_max_size,
    shared_prompt: form.shared_prompt,
    face_refine: form.face_refine,
    face_confidence: form.face_confidence,
    face_denoise: form.face_denoise,
    face_steps: form.face_steps,
    audio_mode: form.audio_mode,
    draft_source: draftSource,
    segments: form.segments.map(item => ({
      shot_id: item.shot_id,
      shot_code: item.shot_code,
      prompt: item.prompt,
      duration_ms: Math.round(Number(item.seconds || 5) * 1000),
      start_path: item.start_path || '',
      end_path: item.end_path || '',
      slots: (item.assetIds || []).slice(0, 9).map((id, index) => ({
        kind: 'picture',
        slot_index: index + 1,
        asset_id: id,
        label: (item.assets || []).find(asset => asset.id === id)?.name || '',
      })),
    })),
    slots,
  };
}
function applyTake(take) {
  const shared = (take.slots || []).filter(item => !item.segment_id);
  form.id = take.id;
  form.title = take.title || '';
  form.precheck_workflow_id = take.precheck_workflow_id || null;
  form.task_type = take.task_type || 't2v';
  form.width = take.width;
  form.height = take.height;
  form.fps = take.fps;
  form.steps = take.steps;
  form.cfg = take.cfg;
  form.sampler = take.sampler || 'res_multistep';
  form.scheduler = take.scheduler || 'simple';
  form.shift_video = take.shift_video;
  form.shift_audio = take.shift_audio;
  form.seed = take.seed || '';
  form.ref_max_size = take.ref_max_size;
  form.shared_prompt = take.shared_prompt || '';
  form.face_refine = take.face_refine !== false;
  form.face_confidence = take.face_confidence;
  form.face_denoise = take.face_denoise;
  form.face_steps = take.face_steps;
  form.audio_mode = take.audio_mode || 'generate';
  form.sourcePath = shared.find(item => item.kind === 'video')?.file_path || '';
  form.pictureAssetIds = shared.filter(item => item.kind === 'picture' && item.asset_id).map(item => item.asset_id);
  form.audioAssetIds = shared.filter(item => item.kind === 'audio' && item.asset_id).map(item => item.asset_id);
  pickedIds.value = (take.segments || []).map(item => item.shot_id).filter(Boolean);
  form.segments = (take.segments || []).map(item => {
    const shot = candidateById(item.shot_id) || {};
    const mine = (take.slots || []).filter(slot => slot.segment_id === item.id && slot.kind === 'picture');
    return {
      shot_id: item.shot_id,
      shot_code: item.shot_code || shot.shot_code || '',
      prompt: item.prompt || '',
      seconds: Math.max(1, Math.round(Number(item.duration_ms || 5000) / 1000)),
      start_path: item.start_path || '',
      end_path: item.end_path || '',
      assets: shot.assets || [],
      assetIds: mine.map(slot => slot.asset_id).filter(Boolean),
    };
  });
}
function preferredWorkflowId() {
  const full = workflows.value.find(item => String(item.name || '').includes('满血'));
  return (full || workflows.value[0] || {}).id || null;
}
function startNew() {
  const next = blankForm();
  Object.assign(form, next);
  form.segments = [];
  pickedIds.value = [];
  form.precheck_workflow_id = preferredWorkflowId();
  const ids = String(route.query.shots || '').split(',').map(item => Number(item)).filter(item => item > 0);
  if (ids.length) {
    pickedIds.value = ids;
    syncSegments();
  }
}
async function loadAll() {
  const id = projectId();
  const importId = Number(route.query.import) > 0 ? `?import_id=${Number(route.query.import)}` : '';
  const [takeRows, shotRows, contracts, detail] = await Promise.all([
    request(`/projects/${id}/director-takes`),
    request(`/projects/${id}/director-candidates${importId}`),
    request('/generate-inputs').catch(() => ({ workflows: [] })),
    request(`/projects/${id}`).catch(() => ({ tasks: [] })),
  ]);
  takes.value = Array.isArray(takeRows) ? takeRows : [];
  candidates.value = Array.isArray(shotRows) ? shotRows : [];
  workflows.value = (contracts?.workflows || []).filter(item => item.media === 'director' || item.line === 'director');
  videos.value = [];
  (detail?.tasks || []).forEach(task => {
    (task.outputs || []).forEach(output => {
      if (output.media_kind === 'video' && output.file_path) {
        videos.value.push({
          path: output.file_path,
          label: `成片 #${output.id}${task.shot_id ? ` · 镜头 ${task.shot_id}` : ''}`,
        });
      }
    });
  });
  if (!form.id) form.precheck_workflow_id = form.precheck_workflow_id || preferredWorkflowId();
}
async function saveCurrent(draftSource) {
  if (!form.segments.length) {
    ElMessage.warning('先选择镜头');
    return null;
  }
  saving.value = true;
  try {
    const payload = bodyOf(draftSource);
    const saved = form.id
      ? await request(`/director-takes/${form.id}`, { method: 'put', data: payload })
      : await request(`/projects/${projectId()}/director-takes`, { method: 'post', data: payload });
    await loadAll();
    applyTake(saved);
    if (draftSource === 'model') {
      ElMessage.info('已存成草稿。这一步没有提交采样，自动编排尚未接入。');
    } else {
      ElMessage.success('组合已保存');
    }
    return saved;
  } catch (err) {
    ElMessage.error(err.message || '没有保存');
    return null;
  } finally {
    saving.value = false;
  }
}
async function generateCurrent() {
  const saved = await saveCurrent('manual');
  if (!saved?.id) return;
  if (needsSource.value && !form.sourcePath) {
    ElMessage.warning('原视频改写需要选择一条已有成片');
    return;
  }
  generating.value = true;
  try {
    const take = await request(`/director-takes/${saved.id}/generate`, { method: 'post', timeout: 130000 });
    await loadAll();
    applyTake(take);
    ElMessage.success('已提交采样');
    watchTake();
  } catch (err) {
    ElMessage.error(err.message || '没有提交');
  } finally {
    generating.value = false;
  }
}
async function stopCurrent() {
  if (!form.id) return;
  takeStopping.value = true;
  try {
    const take = await request(`/director-takes/${form.id}/stop`, { method: 'post' });
    await loadAll();
    if (take?.id) applyTake(take);
    ElMessage.info('已停止这一次采样');
  } catch (err) {
    ElMessage.error(err.message || '没有停止');
  } finally {
    takeStopping.value = false;
  }
}
watch(() => props.stopAllToken, (value, prev) => {
  if (!value || value === prev) return;
  loadAll().catch(() => {});
});
async function removeCurrent() {
  if (!form.id) return;
  try {
    await ElMessageBox.confirm('删除这个组合？已生成的成片仍留在预览里。', '删除组合');
  } catch {
    return;
  }
  try {
    await request(`/director-takes/${form.id}`, { method: 'delete' });
    startNew();
    await loadAll();
  } catch (err) {
    ElMessage.error(err.message || '没有删除');
  }
}
function watchTake() {
  if (pollTimer) clearInterval(pollTimer);
  pollTimer = setInterval(async () => {
    if (!form.id) return;
    try {
      await loadAll();
      const current = takes.value.find(item => item.id === form.id);
      if (!current) return;
      const status = current.task?.status || current.status;
      if (![ 'queued', 'running', 'saving' ].includes(status)) {
        clearInterval(pollTimer);
        pollTimer = 0;
      }
    } catch {
      clearInterval(pollTimer);
      pollTimer = 0;
    }
  }, 4000);
}
onMounted(async () => {
  try {
    await loadAll();
    const ids = String(route.query.shots || '').split(',').map(item => Number(item)).filter(item => item > 0);
    if (ids.length) {
      pickedIds.value = ids;
      syncSegments();
      if (!form.title) form.title = `镜头 ${form.segments.map(item => item.shot_code || item.shot_id).join(' + ')}`;
    }
  } catch (err) {
    ElMessage.error(err.message || '导演台没有打开');
  }
});
onUnmounted(() => {
  if (pollTimer) clearInterval(pollTimer);
});
</script>

<style scoped>
.director-page,
.director-page__editor {
  min-width: 0;
}
.director-page__body {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}
.director-page__takes {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: flex-start;
}
.director-take {
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 180px;
  padding: 8px 10px;
  text-align: left;
  border: 1px solid var(--el-border-color);
  border-radius: 6px;
  background: transparent;
  color: inherit;
  cursor: pointer;
}
.director-take.is-active {
  border-color: var(--el-color-primary);
}
.director-segment {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 12px;
  padding: 10px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 6px;
}
.director-segment header {
  display: flex;
  align-items: center;
  gap: 8px;
}
.director-frames {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
.director-frame {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 160px;
}
.director-frame img {
  width: 160px;
  height: 90px;
  object-fit: contain;
  background: #111;
}
.director-label {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.director-inline {
  margin: 0 6px 0 12px;
}
.director-times {
  margin: 0 8px;
}
.director-player {
  display: block;
  width: min(100%, 720px);
  margin-top: 12px;
  background: #000;
}
</style>
