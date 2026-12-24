<template>
  <section class="cartoon-module director-page">
    <header class="director-page__head">
      <h3 class="cartoon-module__title">导演台</h3>
        <p class="form-callout">把多条镜头收成一条时间线。手动组合会提交采样。用模型编排只保存草稿，不提交采样。</p>
        <div class="cartoon-toolbar">
          <el-select
            v-model="chapterId"
            class="director-chapter"
            placeholder="选快照章节"
            filterable
            :disabled="!chapters.length"
            @change="onChapter"
          >
            <el-option v-for="item in chapters" :key="item.id" :label="item.title || '未命名章节'" :value="item.id" />
          </el-select>
          <el-button :loading="saving" :disabled="!chapterId" @click="saveCurrent('manual')">保存组合</el-button>
          <el-tooltip content="只把当前镜头顺序和提示词存成草稿，不会向 ComfyUI 提交采样。自动编排尚未接入。" placement="top">
            <el-button :disabled="!chapterId" @click="saveCurrent('model')">用模型编排</el-button>
          </el-tooltip>
          <el-button type="primary" :loading="generating" :disabled="!form.segments.length" @click="generateCurrent">提交采样</el-button>
          <el-button v-if="directorBusy" type="danger" plain :loading="takeStopping" @click="stopCurrent">停止</el-button>
          <el-button v-if="form.id" type="danger" plain @click="removeCurrent">删除</el-button>
        </div>
      </header>
    <div class="director-page__split">
    <div class="director-page__main">
    <div class="director-page__body">
      <aside class="director-page__takes">
        <div class="cartoon-toolbar">
          <el-button type="primary" plain :disabled="!chapterId" @click="startNew">新组合</el-button>
        </div>
        <el-empty v-if="!shownTakes.length" :description="chapterId ? '还没有组合' : '还没有快照章节'" />
        <button
          v-for="item in shownTakes"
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
          <div class="director-form-row">
            <el-form-item label="名称" class="director-form-row__item">
              <el-input v-model="form.title" placeholder="例如 第 3 场" />
            </el-form-item>
            <el-form-item class="director-form-row__item">
              <template #label>
                <span class="director-label">任务类型 <el-tooltip content="t2v 以文字为主。i2v 用镜头首帧。fl2v 用首尾帧，有参考图时补首帧没露出的部分。这三种如果整段都没有首尾帧、但勾了参考图，提交时会改成参考主体来锁脸。r2v 用参考图。v2v 按原视频时间线重绘。rv2v 在原视频上再加参考图和声音。mixed 一段一种。" placement="top"><el-icon><QuestionFilled /></el-icon></el-tooltip></span>
              </template>
              <el-select v-model="form.task_type" style="width: 100%">
                <el-option v-for="item in TASKS" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </div>
          <div class="director-form-row">
            <el-form-item label="工作流" class="director-form-row__item director-workflow-item">
              <el-select v-model="form.precheck_workflow_id" filterable fit-input-width placeholder="导演台工作流" style="width: 100%" @change="applyWorkflowChoice">
                <el-option v-for="item in workflows" :key="item.id" :label="workflowLabel(item)" :value="item.id" />
              </el-select>
            </el-form-item>
          </div>
          <p v-if="!workflows.length" class="form-callout">预检里还没有导演台工作流。重启预检后再打开这一页。</p>
          <el-form-item v-if="needsSource">
            <template #label>
              <span class="form-field-label">原视频<FormTip text="v2v / rv2v 按这条成片的时间往下走。页面上的每段提示词会改对应时间段。" /></span>
            </template>
            <el-select v-model="form.sourcePath" placeholder="选一条已有成片" style="width: 100%" filterable>
              <el-option v-for="item in videos" :key="item.path" :label="item.label" :value="item.path" />
            </el-select>
          </el-form-item>
          <el-form-item v-if="needsSource" label="声音">
            <el-select v-model="form.audio_mode" style="width: 220px">
              <el-option label="重新生成" value="generate" />
              <el-option label="沿用原视频" value="source" />
              <el-option label="静音" value="mute" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <template #label>
              <span class="director-label">总提示词 <el-tooltip :content="TIP_SHARED_PROMPT" placement="top" popper-class="director-tip-pop"><el-icon><QuestionFilled /></el-icon></el-tooltip></span>
            </template>
            <el-input v-model="form.shared_prompt" type="textarea" :rows="2" placeholder="画风、时代、光线。某一段的动作写在该段里。" />
          </el-form-item>
          <el-form-item label="镜头">
            <el-select v-model="pickedIds" multiple filterable collapse-tags collapse-tags-tooltip :max-collapse-tags="1" placeholder="选择要串在一起的镜头" style="width: 100%" @change="syncSegments">
              <el-option v-for="item in candidates" :key="item.id" :label="shotOption(item)" :value="item.id" />
            </el-select>
          </el-form-item>
        </el-form>

        <el-tabs v-if="form.segments.length" v-model="segmentTab" class="director-segments">
          <el-tab-pane
            v-for="(segment, index) in form.segments"
            :key="segment.shot_id || index"
            :name="String(segment.shot_id || index)"
            :label="`第 ${index + 1} 段 ${segment.shot_code || ''}`"
          >
          <article class="director-segment">
            <header>
              <strong>第 {{ index + 1 }} 段 · {{ segment.shot_code || `镜头 ${segment.shot_id}` }}</strong>
              <el-input-number v-model="segment.seconds" class="director-seconds" :min="0.5" :max="60" :step="0.5" :precision="1" />
              <span>秒</span>
            </header>
            <div class="director-frames">
              <div class="director-frame">
                <span class="form-field-label">首帧<FormTip text="锁定这一段自己的静图。段间引导打开时，从第二段起改为接上一段结尾的 22 帧，这一段的首帧会让位。" /></span>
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
                <el-button v-if="segment.start_path" size="small" @click="clearFrame(segment, 'start')">删除首帧</el-button>
              </div>
              <div class="director-frame">
                <span class="form-field-label">尾帧<FormTip text="锁定这一段自己的静图。段间引导打开时，尾帧仍锁定这一段。" /></span>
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
                <el-button v-if="segment.end_path" size="small" @click="clearFrame(segment, 'end')">删除尾帧</el-button>
              </div>
            </div>
            <span class="director-label">分段提示词 <el-tooltip :content="TIP_SEGMENT_PROMPT" placement="top" popper-class="director-tip-pop"><el-icon><QuestionFilled /></el-icon></el-tooltip></span>
            <el-input v-model="segment.prompt" type="textarea" :rows="3" placeholder="这一段的动作和画面，不会写回镜头原稿" />
            <span class="director-label">本段素材 <el-tooltip :content="TIP_SEGMENT_IMAGES" placement="top" popper-class="director-tip-pop"><el-icon><QuestionFilled /></el-icon></el-tooltip></span>
            <DirectorPicturePick
              :assets="segment.assets"
              :picks="segment.imagePicks"
              empty-means="all"
              :project-id="projectId()"
              @toggle="(asset, key, on) => onPictureToggle(segment.imagePicks, asset, key, on, 'all')"
              @active="(asset, on) => onAssetActive(segment.imagePicks, asset, on, 'all')"
            />
          </article>
          </el-tab-pane>
        </el-tabs>

        <el-form label-width="108px" class="director-params">
          <el-form-item>
            <template #label>
              <span class="director-label">共用图片 <el-tooltip :content="TIP_SHARED_IMAGES" placement="top" popper-class="director-tip-pop"><el-icon><QuestionFilled /></el-icon></el-tooltip></span>
            </template>
            <DirectorPicturePick
              :assets="sharedAssets"
              :picks="form.sharedPicks"
              empty-means="none"
              :project-id="projectId()"
              empty-text="先选择镜头，再勾这条时间线共用的参考图"
              @toggle="(asset, key, on) => onPictureToggle(form.sharedPicks, asset, key, on, 'none')"
              @active="(asset, on) => onAssetActive(form.sharedPicks, asset, on, 'none')"
            />
          </el-form-item>
          <el-form-item>
            <template #label>
              <span class="director-label">共用声音 <el-tooltip content="Audio 1 到 3。提示词里用尖括号包住 Audio 1。这里只列出素材库里真正的音频文件。" placement="top"><el-icon><QuestionFilled /></el-icon></el-tooltip></span>
            </template>
            <el-select v-model="form.audioAssetIds" multiple placeholder="最多 3 条" style="width: 100%">
              <el-option v-for="asset in audioAssets" :key="asset.id" :label="asset.name" :value="asset.id" />
            </el-select>
            <p v-if="!audioAssets.length" class="form-callout">当前镜头素材里没有音频文件。声音仍可由任务类型的「声音」选项决定。</p>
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
              <span class="director-label">段间引导 <el-tooltip content="打开后，从第二段起都用上一段结尾的 22 帧衔接。这一段自己的首帧会让位，尾帧仍锁定。没有首尾帧的段也会生成。关闭后各段分开生成。" placement="top" popper-class="director-tip-pop"><el-icon><QuestionFilled /></el-icon></el-tooltip></span>
            </template>
            <el-switch v-model="form.continuity_enabled" />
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
        </p>
      </div>
    </div>
    </div>
    <button type="button" class="director-page__toggle" :title="productsOpen ? '收起产物' : '展开产物'" @click="productsOpen = !productsOpen">
      <el-icon><DArrowRight v-if="productsOpen" /><DArrowLeft v-else /></el-icon>
    </button>
    <DirectorOutputList
      v-if="productsOpen"
      class="director-page__rail"
      :outputs="activeTake?.outputs || []"
      :pending="[ 'queued', 'running', 'saving' ].includes(activeTake?.task?.status)"
      @changed="reloadTakes"
    />
    </div>
  </section>
</template>

<script setup>
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { DArrowLeft, DArrowRight, QuestionFilled } from '@element-plus/icons-vue';
import { request, resolveApiBase } from '../services/apiConfig.js';
import { watchTaskStatus } from '../lib/taskStatus.js';
import { durationLimitsOf, fitDurationSec, promptCoveredMs } from '../lib/promptDuration.js';
import DirectorPicturePick from '../components/director/DirectorPicturePick.vue';
import { isSceneMasterNote } from '../lib/sceneMaster.js';
import DirectorOutputList from '../components/director/DirectorOutputList.vue';
import FormTip from '../components/common/FormTip.vue';

const TIP_SHARED_PROMPT = '写整条片子都要守的画风、时代、光线，不要写某一段才有的动作。各段都写了提示词时，文生视频和参考主体会把这里写在该段前面，空一行再接分段提示词；首尾帧、图生视频、原视频改写仍只用分段提示词。某一段没写时，除文生视频外用这里补上。';
const TIP_SEGMENT_PROMPT = '这一段的动作和画面。文生视频、参考主体在总提示词有内容时，先写总提示词再写这段。首尾帧、图生视频、原视频改写有这段就只用这段。不会写回镜头原稿。';
const TIP_SEGMENT_IMAGES = '某个角色、场景或道具在这一段勾了图，就只用这些图。这一段没勾这个资产时，改用共用图片里该资产的图。有首帧或接上一段时，人物以首帧和上一段结尾为准，这些图补没露出的部分。整段都没有首尾帧时，改用参考主体，按这些图锁脸和衣服。最多 9 张。';
const TIP_SHARED_IMAGES = '某一段里，这个资产没有自己的参考图时，用这里勾中的图。这一段已经勾了该资产，就不用这里的。默认不选。';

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
const chapters = ref([]);
const chapterId = ref(null);
const candidates = ref([]);
const workflows = ref([]);
const videos = ref([]);
const pickedIds = ref([]);
const productsOpen = ref(true);
const segmentTab = ref('');
const saving = ref(false);
const generating = ref(false);
const takeStopping = ref(false);
const directorBusy = computed(() => {
  const status = activeTake.value?.task?.status || activeTake.value?.status;
  return generating.value || [ 'running', 'queued', 'saving' ].includes(status);
});
let pollTimer = 0;

const form = reactive(blankForm());
const shownTakes = computed(() => {
  const id = Number(chapterId.value);
  return takes.value
    .filter(item => Number(item.import_id) === id)
    .sort((a, b) => {
      const delta = new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime();
      return delta || Number(a.id) - Number(b.id);
    });
});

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
    continuity_enabled: true,
    face_confidence: 0.35,
    face_denoise: 0.4,
    face_steps: 8,
    audio_mode: 'generate',
    sourcePath: '',
    sharedPicks: {},
    audioAssetIds: [],
    segments: [],
  };
}
function taskLabel(value) {
  return TASKS.find(item => item.value === value)?.label || value || '';
}
function statusText(status) {
  return { draft: '草稿', running: '生成中', queued: '待开始', saving: '保存中', success: '完成', failed: '失败', cancelled: '已取消', stopped: '已停止' }[status] || status || '草稿';
}
function scenePrefix(item) {
  const index = Number(item?.scene_index);
  const label = String(item?.scene_label || '').trim();
  if (Number.isInteger(index) && index > 0 && label) return `第${index}场 · ${label}`;
  if (Number.isInteger(index) && index > 0) return `第${index}场`;
  return label;
}
function shotOption(item) {
  const code = item.shot_code || `#${item.id}`;
  const text = String(item.description || item.prompt || '').slice(0, 24);
  const scene = scenePrefix(item);
  const head = scene ? `${scene} ${code}` : code;
  return text ? `${head} ${text}` : head;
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
function secondsFromMs(ms) {
  const n = Number(ms);
  if (!(n > 0)) return 0;
  return Math.round(n / 100) / 10;
}
function shotSeconds(shot) {
  if (!shot) return 0;
  const coveredMs = promptCoveredMs(shot.prompt);
  const covered = coveredMs ? coveredMs / 1000 : 0;
  const stored = Number(shot.duration_ms) > 0 ? Number(shot.duration_ms) / 1000 : 0;
  const proposed = covered || stored;
  if (!proposed) return 0;
  return fitDurationSec(proposed, shot.dialogue, proposed, durationLimitsOf(shot));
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
async function clearFrame(segment, target) {
  if (!segment.shot_id) return;
  const which = target === 'end'
    ? 'end'
    : (String(segment.start_path || '').includes('/manual.') ? 'manual' : 'auto');
  if (target === 'start' && !segment.start_path) return;
  if (target === 'end' && !segment.end_path) return;
  try {
    const saved = await request(`/projects/${projectId()}/shots/${segment.shot_id}/frame/${which}`, { method: 'delete' });
    const shot = candidateById(segment.shot_id);
    if (target === 'end') {
      segment.end_path = '';
      if (shot) shot.end_path = '';
      return;
    }
    segment.start_path = saved.start_path || '';
    if (shot) shot.start_path = segment.start_path;
  } catch (err) {
    ElMessage.error(err.message || '没有删除');
  }
}
watch(() => form.segments.map(item => String(item.shot_id)).join(','), () => {
  const names = form.segments.map(item => String(item.shot_id));
  if (!names.includes(segmentTab.value)) segmentTab.value = names[0] || '';
});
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
      seconds: shotSeconds(shot) || 5,
      start_path: shot.start_path || '',
      end_path: shot.end_path || '',
      assets: shot.assets || [],
      imagePicks: {},
    };
  });
}
function imageKey(image) {
  return `${image.packId}/${image.name}`;
}
function defaultImageKeys(asset) {
  const images = asset?.images || [];
  if (asset?.kind === 'scene') return images.filter(image => isSceneMasterNote(image.note)).map(imageKey);
  return images.map(imageKey);
}
function chosenKeys(asset, picks, emptyMeans) {
  const list = picks?.[String(asset.id)];
  if (Array.isArray(list)) return list;
  if (emptyMeans === 'all') return defaultImageKeys(asset);
  return [];
}
function onAssetActive(picks, asset, on, emptyMeans) {
  const id = String(asset.id);
  if (!on) {
    picks[id] = [];
    return;
  }
  if (asset.kind === 'scene') {
    picks[id] = defaultImageKeys(asset);
    return;
  }
  if (emptyMeans === 'all') delete picks[id];
  else if (!Array.isArray(picks[id])) picks[id] = [];
}
function onPictureToggle(picks, asset, key, on, emptyMeans) {
  const current = new Set(chosenKeys(asset, picks, emptyMeans));
  if (on) current.add(key);
  else current.delete(key);
  picks[String(asset.id)] = (asset.images || []).map(imageKey).filter(item => current.has(item));
}
function pictureSlots(assets, picks, emptyMeans) {
  const slots = [];
  (assets || []).forEach(asset => {
    if (!asset?.id || isAudioName(asset)) return;
    const allow = new Set(chosenKeys(asset, picks, emptyMeans));
    (asset.images || []).forEach(image => {
      const key = imageKey(image);
      if (!allow.has(key) || slots.length >= 9) return;
      slots.push({
        kind: 'picture',
        slot_index: slots.length + 1,
        asset_id: asset.id,
        file_path: `refmods/${projectId()}/${image.packId}/${image.name}`,
        label: image.note || asset.name,
      });
    });
  });
  return slots;
}
function picksFromSlots(assets, slots) {
  const picks = {};
  const list = (slots || []).filter(slot => slot.kind === 'picture');
  (assets || []).forEach(asset => {
    if (!asset?.id || isAudioName(asset)) return;
    const id = String(asset.id);
    const mine = list.filter(slot => String(slot.asset_id) === id);
    if (!mine.length) {
      picks[id] = [];
      return;
    }
    const named = mine.map(slot => {
      const parts = String(slot.file_path || '').split(/[/\\]/).filter(Boolean);
      return parts.length >= 2 ? `${parts[parts.length - 2]}/${parts[parts.length - 1]}` : '';
    }).filter(Boolean);
    picks[id] = named.length ? named : (asset.images || []).map(imageKey);
  });
  return picks;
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
    ...pictureSlots(sharedAssets.value, form.sharedPicks, 'none'),
    ...slotsOf('audio', form.audioAssetIds, 3),
  ];
  if (form.sourcePath) {
    slots.push({ kind: 'video', slot_index: 1, file_path: form.sourcePath, label: '原视频' });
  }
  return {
    import_id: Number(chapterId.value) > 0 ? Number(chapterId.value) : null,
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
    continuity_enabled: form.continuity_enabled,
    face_confidence: form.face_confidence,
    face_denoise: form.face_denoise,
    face_steps: form.face_steps,
    audio_mode: form.audio_mode,
    draft_source: draftSource,
    segments: form.segments.map(item => ({
      shot_id: item.shot_id,
      shot_code: item.shot_code,
      prompt: item.prompt,
      duration_ms: Math.round((Number(item.seconds) > 0 ? Number(item.seconds) : 5) * 1000),
      start_path: item.start_path || '',
      end_path: item.end_path || '',
      slots: pictureSlots(item.assets, item.imagePicks, 'all'),
    })),
    slots,
  };
}
function applyTake(take, keepSeconds = false) {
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
  form.continuity_enabled = take.continuity_enabled !== false;
  form.face_confidence = take.face_confidence;
  form.face_denoise = take.face_denoise;
  form.face_steps = take.face_steps;
  form.audio_mode = take.audio_mode || 'generate';
  form.sourcePath = shared.find(item => item.kind === 'video')?.file_path || '';
  form.audioAssetIds = shared.filter(item => item.kind === 'audio' && item.asset_id).map(item => item.asset_id);
  const keptSeconds = keepSeconds
    ? new Map(form.segments.map(item => [ String(item.shot_id), Number(item.seconds) ]))
    : null;
  pickedIds.value = (take.segments || []).map(item => item.shot_id).filter(Boolean);
  form.segments = (take.segments || []).map(item => {
    const shot = candidateById(item.shot_id) || {};
    const mine = (take.slots || []).filter(slot => slot.segment_id === item.id && slot.kind === 'picture');
    const edited = keptSeconds?.get(String(item.shot_id));
    const seconds = Number.isFinite(edited) && edited > 0
      ? edited
      : (shotSeconds(shot) || secondsFromMs(item.duration_ms) || 5);
    return {
      shot_id: item.shot_id,
      shot_code: item.shot_code || shot.shot_code || '',
      prompt: item.prompt || '',
      seconds,
      start_path: item.start_path || '',
      end_path: item.end_path || '',
      assets: shot.assets || [],
      imagePicks: picksFromSlots(shot.assets || [], mine),
    };
  });
  const sharedAssetsNow = [];
  const seen = new Set();
  form.segments.forEach(segment => {
    (segment.assets || []).forEach(asset => {
      if (!asset?.id || isAudioName(asset) || seen.has(asset.id)) return;
      seen.add(asset.id);
      sharedAssetsNow.push(asset);
    });
  });
  form.sharedPicks = picksFromSlots(sharedAssetsNow, shared.filter(item => item.kind === 'picture'));
}
function preferredWorkflowId() {
  const names = workflows.value.map(item => ({ item, name: String(item.name || '') }));
  const exact = names.find(row => row.name === '导演台-h3-满血');
  const full = exact || names.find(row => row.name.includes('满血') && !row.name.includes('8步'));
  return (full?.item || workflows.value[0] || {}).id || null;
}
function applyWorkflowChoice(id) {
  const item = workflows.value.find(row => row.id === id);
  const name = String(item?.name || '');
  if (!name) return;
  if (name.includes('文生视频')) form.task_type = 't2v';
  else if (name.includes('首尾帧')) form.task_type = 'fl2v';
  if (name.includes('8步')) {
    form.steps = 8;
    form.sampler = 'euler';
  } else {
    form.steps = 25;
    form.sampler = 'res_multistep';
  }
  form.continuity_enabled = true;
}
function workflowLabel(item) {
  const duplicated = workflows.value.filter(row => row.name === item.name).length > 1;
  return duplicated ? `${item.name} #${item.id}` : item.name;
}
function resetEditor() {
  Object.assign(form, blankForm());
  form.segments = [];
  pickedIds.value = [];
  form.precheck_workflow_id = preferredWorkflowId();
}
function startNew() {
  if (!Number(chapterId.value)) {
    ElMessage.warning('先选择快照章节');
    return;
  }
  resetEditor();
  applyWorkflowChoice(form.precheck_workflow_id);
}
function applyChapters(detail) {
  chapters.value = (detail?.imports || [])
    .filter(item => !item.deleted_at)
    .map(item => ({ id: item.id, title: String(item.chapter_title || '').trim() }));
  const current = Number(chapterId.value);
  if (!chapters.value.some(item => item.id === current)) {
    chapterId.value = chapters.value[0]?.id || null;
  }
}
async function loadCandidates() {
  const importId = Number(chapterId.value);
  const query = importId > 0 ? `?import_id=${importId}` : '';
  const shotRows = await request(`/projects/${projectId()}/director-candidates${query}`);
  candidates.value = Array.isArray(shotRows) ? shotRows : [];
}
async function onChapter() {
  const open = takes.value.find(item => item.id === form.id);
  if (!open || Number(open.import_id) !== Number(chapterId.value)) resetEditor();
  await loadCandidates();
}
async function reloadTakes() {
  const id = projectId();
  const rows = await request(`/projects/${id}/director-takes`);
  takes.value = Array.isArray(rows) ? rows : [];
}
async function loadAll() {
  const id = projectId();
  const [takeRows, contracts, detail] = await Promise.all([
    request(`/projects/${id}/director-takes`),
    request('/generate-inputs').catch(() => ({ workflows: [] })),
    request(`/projects/${id}`).catch(() => ({ tasks: [] })),
  ]);
  takes.value = Array.isArray(takeRows) ? takeRows : [];
  applyChapters(detail);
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
  await loadCandidates();
}
async function saveCurrent(draftSource) {
  if (!Number(chapterId.value)) {
    ElMessage.warning('先选择快照章节');
    return null;
  }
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
    applyTake(saved, true);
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
    applyTake(take, true);
    ElMessage.success(take?.status === 'queued' ? '已进入本地排队' : '已提交采样');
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
    if (take?.id) applyTake(take, true);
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
  if (typeof pollTimer === 'function') pollTimer();
  else if (pollTimer) clearInterval(pollTimer);
  let seen = false;
  let lastStatus = '';
  let misses = 0;
  pollTimer = watchTaskStatus(async running => {
    if (!form.id) return;
    const takeLive = running.find(item => item.kind === 'director' && Number(item.take_id) === Number(form.id));
    const taskLive = running.find(item => item.kind === 'task' && Number(item.take_id) === Number(form.id));
    const status = takeLive?.status || taskLive?.status || '';
    if (takeLive || taskLive) {
      seen = true;
      misses = 0;
      if (status && status !== lastStatus) {
        lastStatus = status;
        await loadAll().catch(() => {});
      }
      return;
    }
    if (!seen) {
      misses += 1;
      if (misses < 2) return;
    }
    try {
      await loadAll();
    } catch {
      // 完成后再读一次列表，失败时停掉订阅
    }
    if (typeof pollTimer === 'function') pollTimer();
    pollTimer = 0;
  });
}
onMounted(async () => {
  try {
    await loadAll();
    const known = new Set(candidates.value.map(item => item.id));
    const ids = String(route.query.shots || '').split(',').map(item => Number(item)).filter(item => known.has(item));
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
  if (typeof pollTimer === 'function') pollTimer();
  else if (pollTimer) clearInterval(pollTimer);
});
</script>

<style scoped>
.director-page,
.director-page__editor,
.director-page__main {
  min-width: 0;
}
.director-page {
  display: flex;
  flex-direction: column;
  min-height: 0;
}
.director-page__split {
  display: flex;
  flex: 1 1 0;
  min-height: 0;
  align-items: stretch;
}
.director-page__main {
  flex: 1 1 auto;
  overflow: auto;
}
.director-page__toggle {
  flex: none;
  align-self: center;
  width: 28px;
  height: 48px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--el-text-color-secondary);
  cursor: pointer;
}
.director-page__rail {
  flex: 0 0 33%;
  width: 33%;
}
.director-chapter {
  width: 240px;
}
.director-form-row {
  display: flex;
  gap: 16px;
  align-items: flex-start;
}
.director-form-row__item {
  flex: 1 1 0;
  min-width: 0;
}
.director-workflow-item {
  flex: 0 0 calc(50% - 8px);
  max-width: calc(50% - 8px);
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
.director-segments {
  height: 600px;
}
.director-segments :deep(.el-tabs__content) {
  height: 552px;
  overflow: auto;
}
.director-segment {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px 4px 10px 0;
}
.director-segment header {
  display: flex;
  align-items: center;
  gap: 8px;
}
.director-seconds {
  width: 120px;
  flex: 0 0 120px;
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
</style>

<style>
.director-tip-pop {
  max-width: 380px;
  line-height: 1.5;
}
</style>
