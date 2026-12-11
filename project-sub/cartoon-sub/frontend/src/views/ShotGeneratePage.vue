<template>
  <PageShell v-if="shot" :title="plain ? '' : (shot.description || '生成产物')">
    <template v-if="!plain" #extra>
      <el-button link type="primary" @click="back">← 返回</el-button>
      <el-button @click="openOutputs">查看产物</el-button>
    </template>
    <section class="cartoon-module">
      <p class="cartoon-module__hint">{{ chapterTitle }}</p>
      <div v-if="jobLive" class="cartoon-job-progress">
        <el-progress
          :percentage="jobPercent"
          :indeterminate="jobWaiting"
          :stroke-width="8"
          color="#2f8a5b"
        />
        <p class="cartoon-module__hint">{{ jobHeading }} {{ jobNote || '排队' }}</p>
      </div>
      <el-form label-position="top">
        <el-tabs v-model="formTab">
        <el-tab-pane v-if="surface !== 'frames'" label="文本" name="text" :lazy="false">
        <el-form-item label="类型">
          <el-button :type="media === 'image' ? 'primary' : 'default'" :disabled="readOnly" @click="media = 'image'">生图</el-button>
          <el-button :type="media === 'video' ? 'primary' : 'default'" :disabled="readOnly" @click="media = 'video'">生视频</el-button>
        </el-form-item>
        <el-form-item label="工作流">
          <el-select v-model="workflowId" filterable placeholder="选择工作流" style="width: 100%">
            <el-option v-for="item in choices" :key="item.id" :label="workflowLabel(item)" :value="item.id" />
          </el-select>
          <p class="cartoon-module__hint">生图列出文生图和改图。生视频列出文生视频、首尾帧、图生视频。这条镜头还没保存过工作流时，生视频默认是满血 H3 首尾帧 [RefMod]。带 [RefMod] 的工作流会把参考图和开头的角色锁定一起交给模型。选了首尾帧后要确认首帧；尾帧可以不传，不传就只按首帧生成。</p>
        </el-form-item>
        <el-form-item label="主景别">
          <el-select v-model="shotSizes" multiple collapse-tags :disabled="readOnly" style="width: 100%" placeholder="多选景别">
            <el-option v-for="item in sizeOptions" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>
        <el-form-item label="主运镜">
          <el-select v-model="cameraMoves" multiple collapse-tags :disabled="readOnly" style="width: 100%" placeholder="多选运镜">
            <el-option v-for="item in moveOptions" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>
        <template v-if="media === 'image'">
        <el-form-item label="这次生成">
          <el-button :type="imageFrame === 'start' ? 'primary' : 'default'" :disabled="readOnly" @click="imageFrame = 'start'">首帧</el-button>
          <el-button :type="imageFrame === 'end' ? 'primary' : 'default'" :disabled="readOnly" @click="imageFrame = 'end'">尾帧</el-button>
        </el-form-item>
        <el-form-item label="首帧提示词">
          <el-input v-model="frameStartText" type="textarea" :rows="8" :readonly="readOnly" />
        </el-form-item>
        <el-form-item label="尾帧提示词">
          <el-input v-model="frameEndText" type="textarea" :rows="8" :readonly="readOnly" />
        </el-form-item>
        </template>
        <el-form-item v-else label="视频提示词">
          <el-input v-model="promptText" type="textarea" :rows="12" :readonly="readOnly" />
        </el-form-item>
        <el-form-item label="负向提示词">
          <el-input v-model="negativeText" type="textarea" :rows="4" :readonly="readOnly" />
        </el-form-item>
        <el-form-item v-for="row in stageRows" :key="row.key" :label="row.label">
          <el-tooltip
            :content="shownStage(row)"
            placement="top-start"
            :disabled="!stageOverflow(row)"
            :show-after="400"
            popper-class="cartoon-stage-tip"
          >
            <p v-if="readOnly" class="cartoon-stage-clamp">{{ shownStage(row) }}</p>
            <el-input
              v-else
              v-model="stageNotes[row.bucket][row.name]"
              class="cartoon-stage-clamp"
              type="textarea"
              :rows="2"
              resize="none"
              maxlength="500"
              placeholder="留空则使用资产说明。这里只写这一章不一样的地方"
              @change="persistStage"
            />
          </el-tooltip>
        </el-form-item>
        <el-form-item v-if="conditionAssets.length || stageLineText" :label="media === 'video' ? '送给模型的提示词' : '这次的生成条件'">
          <el-input :model-value="conditionPreview" type="textarea" :rows="6" readonly />
        </el-form-item>
        <el-form-item v-if="media === 'video'" label="时长（秒）">
          <el-input-number v-model="durationSec" :min="0.5" :max="60" :step="0.5" :precision="1" />
          <p class="cartoon-module__hint">有视频提示词时，时长取时间轴结尾。提交时再按工作流帧率对齐。生图不用填。</p>
        </el-form-item>
        <el-form-item v-if="media === 'video'" label="脸部修复">
          <el-switch v-model="faceRefine" />
          <p class="cartoon-module__hint">打开后，视频解码出来先修脸再合成。关掉则解码结果直接合成。导演台仍用自己的开关。</p>
        </el-form-item>
        <p v-if="contractError" class="cartoon-module__hint is-error">{{ contractError }}</p>
        </el-tab-pane>
        <el-tab-pane v-if="surface !== 'frames'" label="图片" name="image" :lazy="false">
        <el-form-item label="关联资产">
          <el-select v-model="assetIds" multiple filterable :disabled="readOnly" placeholder="可多选角色、场景、道具" style="width: 100%">
            <el-option-group v-for="group in assetGroups" :key="group.kind" :label="group.label">
              <el-option v-for="item in group.items" :key="item.id" :label="item.name" :value="item.id" />
            </el-option-group>
          </el-select>
          <p v-if="!readOnly" class="cartoon-module__hint">改这里会写到镜头表的关联资产。去掉的资产就是这一镜不用。</p>
          <div v-if="linkedSheets.length" class="cartoon-linked-sheets">
            <figure v-for="(item, index) in linkedSheets" :key="item.key">
              <el-image
                :src="item.url"
                fit="cover"
                :preview-src-list="linkedPreview"
                :initial-index="index"
                preview-teleported
                hide-on-click-modal
              />
              <figcaption>{{ kindLabel(item.kind) }} · {{ item.name }}</figcaption>
            </figure>
          </div>
          <p v-if="!readOnly" class="cartoon-module__hint">生图按选择顺序带上人物、场景、道具的描述，这次选中的首帧或尾帧提示词附在最后。生视频只要选中角色，就把该角色的 RefMod 锁定写在提示词开头。</p>
          <div v-if="refmodChoices.length" class="cartoon-refmod-pick">
            <p class="cartoon-module__hint">勾选这镜要用的参考图。说明写在资产的 RefMod 里，生成时按编号分开写。</p>
            <div v-for="item in refmodChoices" :key="item.id" class="cartoon-refmod-pick__asset">
              <p>{{ kindLabel(item.kind) }}「{{ item.name }}」</p>
              <label v-for="image in item.images" :key="image.name" class="cartoon-refmod-pick__row">
                <el-checkbox
                  :model-value="image.checked"
                  :disabled="readOnly"
                  @change="checked => setRefmodPick(item.id, image.name, checked)"
                />
                <img :src="image.url" alt="" />
                <span>{{ image.note || '参考图' }}</span>
              </label>
            </div>
          </div>
        </el-form-item>
        <el-form-item v-if="needsRefmod" label="RefMod 对应">
          <div class="cartoon-refmod-plan">
            <p v-if="!picturePlan.length" class="cartoon-module__hint">先选中已经绑了 RefMod 的角色或场景。剧情里自动关联上的角色和场景也算。</p>
            <div v-for="item in picturePlan" :key="item.id" class="cartoon-refmod-bind">
              <p class="cartoon-module__hint">
                <template v-if="item.count">{{ kindLabel(item.kind) }}「{{ item.name }}」 · {{ item.count }} 张</template>
                <template v-else-if="item.hasPack">{{ kindLabel(item.kind) }}「{{ item.name }}」这镜没有勾选参考图</template>
                <template v-else>{{ kindLabel(item.kind) }}「{{ item.name }}」还没有 RefMod，只写入提示词</template>
              </p>
              <button v-if="item.count" type="button" class="cartoon-refmod-strip" @click="openRefmodDetail(item)">
                <img v-for="image in item.images.slice(0, 4)" :key="image.name" :src="image.url" alt="" />
                <span v-if="item.images.length > 4">+{{ item.images.length - 4 }}</span>
              </button>
            </div>
            <p class="cartoon-module__hint">点图片组查看全部参考图。生成时按这个顺序把角色锁定写在提示词开头，并挂上对应参考图。</p>
          </div>
        </el-form-item>
        <el-form-item v-if="usesFrames || hasStoredFrames" label="首尾帧">
          <p v-if="usesFrames" class="cartoon-module__hint">{{ frameChoiceText }}</p>
          <div class="cartoon-frame-row">
            <figure v-if="frameSrc('manual')">
              <el-image :src="frameSrc('manual')" fit="contain" :preview-src-list="[frameSrc('manual')]" preview-teleported hide-on-click-modal :style="frameBox('manual')" />
              <figcaption>指定首帧</figcaption>
            </figure>
            <figure v-if="frameSrc('end')">
              <el-image :src="frameSrc('end')" fit="contain" :preview-src-list="[frameSrc('end')]" preview-teleported hide-on-click-modal :style="frameBox('end')" />
              <figcaption>指定尾帧</figcaption>
            </figure>
            <figure v-if="frameSrc('auto')">
              <el-image :src="frameSrc('auto')" fit="contain" :preview-src-list="[frameSrc('auto')]" preview-teleported hide-on-click-modal :style="frameBox('auto')" />
              <figcaption>上镜尾帧</figcaption>
            </figure>
          </div>
        </el-form-item>
        <el-form-item v-if="media === 'video' && linkedVoices.length && !audioSlots.length" label="人物音色">
          <p class="cartoon-module__hint">已选人物里有音色，但这套工作流没有音色入口，生成时不会写入音频。</p>
        </el-form-item>
        <el-form-item v-for="slot in audioSlots" :key="slot.id" :label="slot.label">
          <el-select v-model="voicePicks[slot.id]" clearable filterable placeholder="选择要插入的人物音色" style="width: 100%">
            <el-option v-for="item in voicedCharacters" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
          <p class="cartoon-module__hint">{{ slot.spec }} 不选时，按已关联人物里设过音色的顺序写入。</p>
        </el-form-item>
        <el-form-item v-for="slot in pictureSlots" :key="slot.id" :label="slot.label">
          <div class="cartoon-image-field">
            <el-upload
              :key="`${workflowId}-${slot.id}`"
              v-model:file-list="imageLists[slot.id]"
              class="cartoon-image-upload"
              action="#"
              list-type="picture"
              accept="image/png,image/jpeg,image/webp"
              :auto-upload="false"
              :limit="1"
              :on-change="file => onImage(slot, file)"
              :on-remove="() => clearImage(slot)"
              :on-exceed="files => replaceImage(slot, files)"
            >
              <el-button type="primary" plain>选择图片</el-button>
            </el-upload>
            <p class="cartoon-module__hint">{{ slot.role === 'end' ? '上传后记为指定尾帧。有指定尾帧时，单独生成和自动化都优先用它。' : (slot.role === 'start' ? '上传后记为指定首帧，生成时优先于上镜尾帧。' : slot.spec) }}</p>
          </div>
        </el-form-item>
        </el-tab-pane>
        <el-tab-pane v-if="surface === 'all'" label="首尾帧" name="frames" :lazy="false">
          <p class="cartoon-module__hint">首尾帧的文本和图片在单独的首尾帧抽屉里修改并保存。</p>
        </el-tab-pane>
        <el-tab-pane v-if="surface === 'frames'" label="文本" name="frame-text" :lazy="false">
          <el-form-item label="这次生成">
            <el-button :type="imageFrame === 'start' ? 'primary' : 'default'" @click="imageFrame = 'start'">首帧</el-button>
            <el-button :type="imageFrame === 'end' ? 'primary' : 'default'" @click="imageFrame = 'end'">尾帧</el-button>
          </el-form-item>
          <el-form-item :label="imageFrame === 'end' ? '尾帧提示词' : '首帧提示词'">
            <el-input v-model="framePrompt" type="textarea" :rows="8" />
          </el-form-item>
          <el-form-item label="工作流">
            <el-select v-model="frameWorkflowId" filterable placeholder="选择生图工作流" style="width: 100%">
              <el-option-group label="文生图">
                <el-option v-for="item in frameTextWorkflows" :key="`frame-text-${item.id}`" :label="workflowLabel(item)" :value="item.id" />
              </el-option-group>
              <el-option-group label="图生图">
                <el-option v-for="item in frameEditWorkflows" :key="`frame-edit-${item.id}`" :label="workflowLabel(item)" :value="item.id" />
              </el-option-group>
            </el-select>
            <p v-if="frameWorkflowIsEdit" class="cartoon-module__hint">图生图按图片页勾选的 RefMod 图集送图，和生视频同一套图。{{ frameRefCapText }}</p>
            <p v-else-if="frameWorkflowId" class="cartoon-module__hint">文生图只按提示词生成，不使用参考图。</p>
          </el-form-item>
          <el-form-item :label="frameH3 ? '分辨率' : '宽高'">
            <el-select v-if="frameH3" v-model="frameSizeChoice" filterable style="width: 100%">
              <el-option v-for="item in frameSizeOptions" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
            <div v-else class="cartoon-full-size">
              <span>宽</span>
              <el-input-number v-model="frameWidth" :min="64" :max="2048" :step="32" :precision="0" controls-position="right" />
              <span>高</span>
              <el-input-number v-model="frameHeight" :min="64" :max="2048" :step="32" :precision="0" controls-position="right" />
            </div>
            <p v-if="frameH3" class="cartoon-module__hint">约 1MP 从 1024 和 1344×768 起，2048 约 4MP，4096 约 16MP。{{ frameWorkflowIsEdit ? '图生图可以跟随要改的图。' : '' }}保存后，这一侧以后生成都用这个分辨率。</p>
          </el-form-item>
          <el-form-item label="种子">
            <RandomSeedField ref="frameSeedField" v-model="frameSeed" />
            <p class="cartoon-module__hint">打开随机时，每次点击生成都会换一个新种子。</p>
          </el-form-item>
          <el-form-item label="准备提交的提示词">
            <el-input :model-value="frameSubmitPreview" type="textarea" :rows="8" readonly />
          </el-form-item>
          <el-button type="primary" :disabled="!canMake() || shot?.disabled" :loading="generating" @click="generateFrame">
            {{ imageFrame === 'end' ? '生成尾帧' : '生成首帧' }}
          </el-button>
          <div v-if="frameJobLive" class="cartoon-job-progress">
            <el-progress
              :percentage="jobPercent"
              :indeterminate="jobWaiting"
              :stroke-width="8"
              color="#2f8a5b"
            />
            <p class="cartoon-module__hint">{{ jobNote || '排队' }}</p>
          </div>
          <div v-if="shownFrameResult" class="cartoon-frame-result">
            <el-image
              :src="shownFrameResult.url"
              fit="contain"
              :preview-src-list="[shownFrameResult.url]"
              preview-teleported
              hide-on-click-modal
            />
            <el-button :disabled="frameJobLive || shot?.disabled" :loading="replacingFrame" @click="replaceDesignatedFrame">
              {{ imageFrame === 'end' ? '替换指定尾帧' : '替换指定首帧' }}
            </el-button>
          </div>
        </el-tab-pane>
        <el-tab-pane v-if="surface === 'frames'" label="图片" name="frame-image" :lazy="false">
          <el-form-item label="这次编辑">
            <el-button :type="imageFrame === 'start' ? 'primary' : 'default'" @click="imageFrame = 'start'">首帧</el-button>
            <el-button :type="imageFrame === 'end' ? 'primary' : 'default'" @click="imageFrame = 'end'">尾帧</el-button>
          </el-form-item>
          <el-form-item label="关联资产">
            <el-select v-model="frameSideAssetIds" multiple filterable placeholder="可单独选择这一帧的角色、场景、道具" style="width: 100%">
              <el-option-group v-for="group in assetGroups" :key="`frame-asset-${group.kind}`" :label="group.label">
                <el-option v-for="item in group.items" :key="`frame-asset-${item.id}`" :label="item.name" :value="item.id" />
              </el-option-group>
            </el-select>
            <p class="cartoon-module__hint">只作用于这一侧。点保存后写入首尾帧，不改镜头表里的视频关联资产。</p>
          </el-form-item>
          <el-form-item label="RefMod 图集">
            <p v-if="!frameRefmodChoices.length" class="cartoon-module__hint">先选已经绑了 RefMod 的角色或场景。没有图集的资产不会送图。</p>
            <div v-else class="cartoon-refmod-pick">
              <p class="cartoon-module__hint">勾掉这一侧不用的图。生成首尾帧时按留下的图送，和生视频用的是同一套 RefMod 图集。</p>
              <div v-for="item in frameRefmodChoices" :key="item.id" class="cartoon-refmod-pick__asset">
                <p>{{ kindLabel(item.kind) }}「{{ item.name }}」</p>
                <label v-for="image in item.images" :key="image.name" class="cartoon-refmod-pick__row">
                  <el-checkbox
                    :model-value="image.checked"
                    @change="checked => setFrameRefPick(item.id, image.name, checked)"
                  />
                  <img :src="image.url" alt="" />
                  <span>{{ image.note || '参考图' }}</span>
                </label>
              </div>
            </div>
          </el-form-item>
        </el-tab-pane>
        </el-tabs>
      </el-form>
    </section>
    <el-dialog v-model="refmodDetailOpen" :title="refmodDetailTitle" width="720px" append-to-body>
      <div v-if="refmodDetail" class="cartoon-refmod-detail">
        <figure v-for="image in refmodDetail.images" :key="image.name">
          <img :src="image.url" alt="" />
          <figcaption>{{ image.note || '参考图' }}</figcaption>
        </figure>
      </div>
    </el-dialog>
  </PageShell>
</template>

<script setup>
import { computed, onUnmounted, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import PageShell from '../components/PageShell.vue';
import RandomSeedField from '../components/RandomSeedField.vue';
import { request, resolveApiBase } from '../services/apiConfig.js';
import { useRegionLoad } from '../lib/useRegionLoad.js';
import { canMake } from '../lib/appAccess.js';
import { fitDurationSec, promptCoveredMs } from '../lib/promptDuration.js';
import { collapseFrameStyle, referenceUseLine, withReferenceUse } from '../lib/framePrompt.js';
import { h3ImageSizeOptions } from '../lib/h3ImageSize.js';

const props = defineProps({
  plain: { type: Boolean, default: false },
  shotIdOverride: { type: [ String, Number ], default: '' },
  mode: { type: String, default: 'detail' },
  initialTab: { type: String, default: 'text' },
  surface: { type: String, default: 'all' },
});
const emit = defineEmits([ 'saved', 'running' ]);
const { run: runRegionLoad } = useRegionLoad();
const readOnly = computed(() => props.mode === 'detail');
const formTab = ref(props.surface === 'frames'
  ? 'frame-text'
  : (props.initialTab === 'frames' ? 'frames' : (props.initialTab === 'image' ? 'image' : 'text')));
const route = useRoute();
const router = useRouter();
const shot = ref(null);
const chapterTitle = ref('');
const promptText = ref('');
const frameStartText = ref('');
const frameEndText = ref('');
const imageFrame = ref('start');
const frameWorkflowId = ref(null);
const frameWidth = ref(768);
const frameHeight = ref(768);
const frameSeed = ref(null);
const frameSeedField = ref(null);
const projectStyle = ref(null);
const framePrompt = computed({
  get() { return imageFrame.value === 'end' ? frameEndText.value : frameStartText.value; },
  set(value) {
    if (imageFrame.value === 'end') frameEndText.value = value;
    else frameStartText.value = value;
  },
});
const negativeText = ref('');
const shotSizes = ref([ '中景' ]);
const cameraMoves = ref([ '固定' ]);
const sizeOptions = ref([ '极远景', '远景', '全景', '中景', '近景', '特写', '大特写' ]);
const moveOptions = ref([ '固定', '推', '急推', '拉', '急拉', '摇', '移', '跟', '升', '降', '甩', '震颤', '旋转' ]);
const media = ref('video');
const durationSec = ref(10);
const faceRefine = ref(true);
const workflowId = ref(null);
const videoWorkflowId = ref(null);
const imageWorkflowId = ref(null);
const contracts = ref({});
const IMAGE_TYPES = new Set([ 'image/png', 'image/jpeg', 'image/webp' ]);
const files = reactive({});
const imageLists = reactive({});
const generating = ref(false);
const packs = ref([]);
const projectAssets = ref([]);
const assetIds = ref([]);
const assetMarks = ref([]);
let savedAssetKey = '';
let assetSaveTimer = null;
function assetKey(ids) {
  return [ ...(ids || []) ].map(id => Number(id)).filter(id => id > 0).sort((a, b) => a - b).join(',');
}
const refmodPicks = ref({});
const savingAssets = ref(false);
const refmodDetailOpen = ref(false);
const refmodDetail = ref(null);
let pollTimer = null;
let pollToken = 0;

let heldProjectId = '';
function projectKey() {
  const live = String(route.params.id || '');
  if (live) heldProjectId = live;
  return heldProjectId;
}
const projectId = computed(() => projectKey());
const shotId = computed(() => props.shotIdOverride || route.params.shotId || route.query.shot);
const inWorkbench = computed(() => route.name === 'workbench');
const choices = computed(() => (contracts.value.workflows || []).filter(item => item.media === media.value));
const imageWorkflows = computed(() => (contracts.value.workflows || []).filter(item => item.media === 'image'));
const frameTextWorkflows = computed(() => imageWorkflows.value.filter(item => !String(item.name || '').includes('图生图')));
const frameEditWorkflows = computed(() => imageWorkflows.value.filter(item => String(item.name || '').includes('图生图')));
const frameWorkflow = computed(() => imageWorkflows.value.find(item => item.id === frameWorkflowId.value) || null);
const frameWorkflowIsEdit = computed(() => String(frameWorkflow.value?.name || '').includes('图生图'));
const frameH3 = computed(() => /minimax/i.test(String(frameWorkflow.value?.name || '')));
const frameSizeOptions = computed(() => h3ImageSizeOptions(
  frameWidth.value,
  frameHeight.value,
  frameWorkflowIsEdit.value || (Number(frameWidth.value) === 0 && Number(frameHeight.value) === 0),
));
const frameSizeChoice = computed({
  get() { return `${Number(frameWidth.value) || 0}x${Number(frameHeight.value) || 0}`; },
  set(value) {
    const found = frameSizeOptions.value.find(item => item.value === value);
    if (!found) return;
    frameWidth.value = found.width;
    frameHeight.value = found.height;
  },
});
const selected = computed(() => choices.value.find(item => item.id === workflowId.value) || null);
const slots = computed(() => selected.value?.images || []);
const pictureSlots = computed(() => slots.value.filter(slot => slot.role !== 'audio'));
const audioSlots = computed(() => slots.value.filter(slot => slot.role === 'audio'));
const voicePicks = reactive({});
const voicedCharacters = computed(() => projectAssets.value.filter(item => (
  item.kind === 'character' && !item.disabled && String(item.voice_key || '').trim()
)));
const needsRefmod = computed(() => String(selected.value?.name || '').includes('[RefMod]'));
const visualAssets = computed(() => projectAssets.value.filter(item => [ 'character', 'scene', 'prop' ].includes(item.kind) && !item.disabled));
const assetGroups = computed(() => [
  { kind: 'character', label: '角色', items: visualAssets.value.filter(item => item.kind === 'character') },
  { kind: 'scene', label: '场景', items: visualAssets.value.filter(item => item.kind === 'scene') },
  { kind: 'prop', label: '道具', items: visualAssets.value.filter(item => item.kind === 'prop') },
].filter(group => group.items.length));
const linkedVoices = computed(() => selectedAssets.value.filter(item => (
  item.kind === 'character' && String(item.voice_key || '').trim()
)));
const selectedAssets = computed(() => assetIds.value
  .map(id => visualAssets.value.find(item => item.id === id))
  .filter(Boolean));
function storedAssetUrls(asset) {
  return [ asset?.reference_path, ...String(asset?.angle_paths || '').split('\n') ]
    .map(item => String(item || '').trim())
    .filter(item => item.startsWith('/projects/'));
}
const linkedSheets = computed(() => {
  const rows = [];
  selectedAssets.value.forEach(asset => {
    storedAssetUrls(asset).forEach(item => {
      rows.push({
        key: `${asset.id}-${item}`,
        name: asset.name,
        kind: asset.kind,
        url: `${resolveApiBase()}${item}`,
      });
    });
  });
  return rows;
});
const linkedPreview = computed(() => linkedSheets.value.map(item => item.url));
const assetsLocked = computed(() => {
  const fields = shot.value?.overridden_fields;
  return Array.isArray(fields) && fields.includes('assets');
});
function mentionedVisualIds(text, assets, kinds = [ 'character', 'scene' ]) {
  const allow = new Set(kinds);
  const catalog = assets
    .filter(asset => allow.has(asset.kind) && String(asset.name || '').trim())
    .slice()
    .sort((a, b) => b.name.length - a.name.length);
  const source = String(text || '');
  const occupied = [];
  const ids = [];
  catalog.forEach(asset => {
    let from = 0;
    while (from < source.length) {
      const at = source.indexOf(asset.name, from);
      if (at < 0) break;
      const end = at + asset.name.length;
      const overlap = occupied.some(span => at < span.end && end > span.start);
      if (!overlap) {
        occupied.push({ start: at, end });
        ids.push(asset.id);
        break;
      }
      from = at + 1;
    }
  });
  return ids;
}
const lockVisuals = computed(() => {
  const ids = [];
  assetIds.value.forEach(id => {
    const asset = visualAssets.value.find(item => item.id === id);
    if ((asset?.kind === 'character' || asset?.kind === 'scene') && !ids.includes(id)) ids.push(id);
  });
  if (!assetsLocked.value) {
    const text = [ shot.value?.description, shot.value?.dialogue, promptText.value, frameStartText.value, frameEndText.value, negativeText.value ]
      .filter(Boolean)
      .join('\n');
    mentionedVisualIds(text, visualAssets.value).forEach(id => {
      if (!ids.includes(id)) ids.push(id);
    });
  }
  return ids.map(id => visualAssets.value.find(item => item.id === id)).filter(Boolean);
});
const frameAssetIds = reactive({ start: [], end: [] });
const frameAssetTouched = reactive({ start: false, end: false });
const frameRefPicks = reactive({ start: {}, end: {} });
let restoreFrameSize = null;
function assetsFromIds(ids) {
  return (ids || []).map(id => visualAssets.value.find(item => item.id === id)).filter(Boolean);
}
function mentionedAssets(text) {
  return assetsFromIds(mentionedVisualIds(text, visualAssets.value, [ 'character', 'scene', 'prop' ]));
}
function syncFrameAssets(side) {
  if (frameAssetTouched[side]) return;
  const text = side === 'end' ? frameEndText.value : frameStartText.value;
  frameAssetIds[side] = mentionedAssets(text).map(item => item.id);
}
const frameSideAssetIds = computed({
  get() {
    const side = imageFrame.value === 'end' ? 'end' : 'start';
    return frameAssetIds[side];
  },
  set(ids) {
    const side = imageFrame.value === 'end' ? 'end' : 'start';
    frameAssetTouched[side] = true;
    frameAssetIds[side] = (Array.isArray(ids) ? ids : []).map(id => Number(id)).filter(id => id > 0);
  },
});
const frameUsedAssets = computed(() => assetsFromIds(frameSideAssetIds.value));
const frameLinkedSheets = computed(() => {
  const rows = [];
  frameUsedAssets.value.forEach(asset => {
    storedAssetUrls(asset).forEach(item => {
      rows.push({
        key: `${asset.id}-${item}`,
        name: asset.name,
        kind: asset.kind,
        url: `${resolveApiBase()}${item}`,
      });
    });
  });
  return rows;
});
const frameLinkedPreview = computed(() => frameLinkedSheets.value.map(item => item.url));
const conditionAssets = computed(() => (media.value === 'video' ? lockVisuals.value : mentionedAssets(activePrompt.value)));
function packOf(assetId) {
  return packs.value.find(item => item.asset_id === assetId) || null;
}
function pickedNames(assetId, pack) {
  const names = pack?.images || [];
  const picked = refmodPicks.value[String(assetId)];
  if (!Array.isArray(picked)) return names.slice();
  const allow = new Set(picked);
  return names.filter(name => allow.has(name));
}
function setRefmodPick(assetId, name, checked) {
  const pack = packOf(assetId);
  const names = pack?.images || [];
  const current = Array.isArray(refmodPicks.value[String(assetId)])
    ? refmodPicks.value[String(assetId)].slice()
    : names.slice();
  const next = new Set(current);
  if (checked) next.add(name);
  else next.delete(name);
  refmodPicks.value = {
    ...refmodPicks.value,
    [String(assetId)]: names.filter(item => next.has(item)),
  };
}
function refmodFilesPayload() {
  const out = {};
  assetIds.value.forEach(id => {
    const pack = packOf(id);
    if (!pack?.images?.length) return;
    out[id] = pickedNames(id, pack);
  });
  return out;
}
const refmodChoices = computed(() => selectedAssets.value.map(asset => {
  const pack = packOf(asset.id);
  if (!pack?.images?.length) return null;
  const picked = new Set(pickedNames(asset.id, pack));
  return {
    id: asset.id,
    name: asset.name,
    kind: asset.kind,
    images: pack.images.map(name => ({
      name,
      note: pack.notes?.[name] || '',
      url: packFileUrl(pack, name),
      checked: picked.has(name),
    })),
  };
}).filter(Boolean));
const picturePlan = computed(() => {
  let cursor = 1;
  return lockVisuals.value.map(asset => {
    const pack = packOf(asset.id);
    const names = pack ? pickedNames(asset.id, pack) : [];
    const count = names.length;
    const hasPack = Boolean(pack?.images?.length);
    const from = count ? cursor : 0;
    if (count) cursor += count;
    return {
      id: asset.id,
      name: asset.name,
      kind: asset.kind,
      count,
      hasPack,
      from,
      to: count ? from + count - 1 : 0,
      images: names.map(name => ({
        name,
        note: pack?.notes?.[name] || '',
        url: packFileUrl(pack, name),
      })),
    };
  });
});
const refmodDetailTitle = computed(() => (
  refmodDetail.value ? `${kindLabel(refmodDetail.value.kind)}「${refmodDetail.value.name}」` : 'RefMod'
));
const chapterScript = ref({ characters: [], places: [] });
const stageNotes = reactive({ characters: {}, places: {} });
const stageRows = computed(() => {
  const rows = [];
  (chapterScript.value.characters || []).forEach(person => {
    if (!person?.name) return;
    rows.push({ key: `c:${person.name}`, bucket: 'characters', name: person.name, label: `角色说明·${person.name}` });
  });
  (chapterScript.value.places || []).forEach(place => {
    if (!place?.name) return;
    rows.push({ key: `p:${place.name}`, bucket: 'places', name: place.name, label: `场景说明·${place.name}` });
  });
  return rows;
});
function assetText(kind, name) {
  const hit = projectAssets.value.find(item => !item.disabled && item.kind === kind && item.name === name);
  return String(hit?.description || '').trim();
}
function shownStage(row) {
  const note = String(stageNotes[row.bucket]?.[row.name] || '').trim();
  if (note) return note;
  const kind = row.bucket === 'places' ? 'scene' : 'character';
  return assetText(kind, row.name) || '未填写本章说明';
}
function stageOverflow(row) {
  const text = shownStage(row);
  if (!text || text === '未填写本章说明') return false;
  return text.split('\n').length > 2 || text.length > 56;
}
const stageLineText = computed(() => {
  const lines = [];
  stageRows.value.forEach(row => {
    const note = String(stageNotes[row.bucket]?.[row.name] || '').trim();
    const kind = row.bucket === 'places' ? '场景' : '角色';
    if (note) lines.push(`本章说明：${kind}「${row.name}」在这一章的差别：${note}`);
  });
  return lines.join('\n');
});
const activePrompt = computed(() => (
  media.value === 'image'
    ? (imageFrame.value === 'end' ? frameEndText.value : frameStartText.value)
    : promptText.value
));
const conditionPreview = computed(() => {
  const base = composeCondition(
    conditionAssets.value,
    activePrompt.value,
    media.value === 'video' && needsRefmod.value,
    packs.value,
    media.value === 'video',
  );
  return [ base, stageLineText.value ].filter(Boolean).join('\n');
});
const usesFrames = computed(() => slots.value.some(slot => slot.role === 'start' || slot.role === 'end'));
const hasStoredFrames = computed(() => Boolean(frameSrc('manual') || frameSrc('end') || frameSrc('auto')));
const frameChoiceText = computed(() => {
  const start = files[startSlotId()]?.data_base64 || shot.value?.manual_frame_path
    ? '首帧用指定首帧。'
    : (shot.value?.first_frame_path ? '首帧用上镜尾帧。' : '还没有首帧。上传后记为指定首帧。');
  const end = files[endSlotId()]?.data_base64 || shot.value?.end_frame_mtime
    ? '尾帧用指定尾帧。'
    : '没有指定尾帧就不传尾帧。';
  return `${start}${end}`;
});
function startSlotId() {
  return slots.value.find(slot => slot.role === 'start')?.id || '';
}
function endSlotId() {
  return slots.value.find(slot => slot.role === 'end')?.id || '';
}
function frameSrc(which) {
  if (!shotId.value) return '';
  if (which === 'end') {
    if (!shot.value?.end_frame_mtime) return '';
    return `${resolveApiBase()}/projects/${projectId.value}/shots/${shotId.value}/frame/end?v=${shot.value.end_frame_mtime}`;
  }
  const stored = which === 'manual' ? shot.value?.manual_frame_path : shot.value?.first_frame_path;
  if (!stored) return '';
  const version = which === 'manual' ? shot.value?.manual_frame_mtime : shot.value?.first_frame_mtime;
  return `${resolveApiBase()}/projects/${projectId.value}/shots/${shotId.value}/frame/${which}?v=${version || encodeURIComponent(stored)}`;
}
function frameBox(which) {
  const width = Number(which === 'end' ? shot.value?.end_frame_width : (which === 'manual' ? shot.value?.manual_frame_width : shot.value?.first_frame_width)) || 0;
  const height = Number(which === 'end' ? shot.value?.end_frame_height : (which === 'manual' ? shot.value?.manual_frame_height : shot.value?.first_frame_height)) || 0;
  const base = { objectFit: 'contain', borderRadius: '6px', background: '#e7f3eb', display: 'block' };
  const long = 96;
  if (!width || !height) return { ...base, height: `${long}px`, width: 'auto' };
  if (height >= width) return { ...base, height: `${long}px`, width: `${Math.max(36, Math.round(long * width / height))}px` };
  return { ...base, width: `${long}px`, height: `${Math.max(36, Math.round(long * height / width))}px` };
}
async function persistStage() {
  try {
    await request(`/shots/${shotId.value}`, {
      method: 'put',
      data: { stage_notes: stagePayload() },
    });
  } catch (err) {
    ElMessage.error(err.message || '本章说明没有保存');
  }
}
function stagePayload() {
  return {
    characters: { ...stageNotes.characters },
    places: { ...stageNotes.places },
  };
}
function placesOfScript(data) {
  if (Array.isArray(data?.places) && data.places.length) return data.places;
  const seen = new Set();
  const list = [];
  (data?.scenes || []).forEach(scene => {
    let title = String(scene?.title || '').replace(/^Scene\s*\d+\s*[:：]\s*/i, '').trim();
    const cut = title.split(/\s[-—]\s/)[0].trim();
    if (cut) title = cut;
    if (!title || seen.has(title)) return;
    seen.add(title);
    list.push({ name: title, stage_note: '' });
  });
  return list;
}
function fillStage(data, saved) {
  const notes = saved && typeof saved === 'object' ? saved : {};
  const characters = {};
  const places = {};
  (data?.characters || []).forEach(person => {
    if (!person?.name) return;
    characters[person.name] = Object.prototype.hasOwnProperty.call(notes.characters || {}, person.name)
      ? String(notes.characters[person.name] ?? '')
      : String(person.stage_note || '');
  });
  placesOfScript(data).forEach(place => {
    if (!place?.name) return;
    places[place.name] = Object.prototype.hasOwnProperty.call(notes.places || {}, place.name)
      ? String(notes.places[place.name] ?? '')
      : String(place.stage_note || '');
  });
  chapterScript.value = {
    characters: data?.characters || [],
    places: placesOfScript(data),
  };
  stageNotes.characters = characters;
  stageNotes.places = places;
}
const submitKind = computed(() => {
  if (needsRefmod.value) return 'refmod';
  if (media.value === 'image') return slots.value.length ? 'edit' : 'image';
  if (slots.value.some(slot => slot.role === 'end') || slots.value.length >= 2) return 'video';
  if (slots.value.length) return 'i2v';
  return 't2v';
});
const contractError = computed(() => contracts.value.error || '');
function packFileUrl(pack, name) {
  return `${resolveApiBase()}/projects/${projectId.value}/refmods/${pack.id}/files/${encodeURIComponent(name)}`;
}
function openRefmodDetail(item) {
  refmodDetail.value = item;
  refmodDetailOpen.value = true;
}
function kindLabel(kind) {
  return { character: '人物', scene: '场景', prop: '道具' }[kind] || '资产';
}
function cardFact(asset) {
  if (!asset || asset.kind !== 'character' || asset.disabled) return '';
  const bits = [];
  String(asset.description || '').split('\n').forEach(line => {
    const matched = line.trim().match(/^(性别|年龄)[：:]\s*([^｜]+)/);
    if (matched && matched[2].trim()) bits.push(`${matched[1]}：${matched[2].trim()}`);
  });
  const ordered = [ '性别', '年龄' ].map(label => bits.find(item => item.startsWith(`${label}：`))).filter(Boolean);
  return ordered.length ? `角色「${asset.name}」人物卡：${ordered.join('，')}` : '';
}
function pictureLock(entries) {
  const lines = [];
  let cursor = 0;
  let index = 0;
  const list = Array.isArray(entries) ? entries : [];
  while (index < list.length) {
    const entry = list[index] || {};
    const name = String(entry.name || '').trim();
    if (!name) {
      index += 1;
      continue;
    }
    const scene = Boolean(entry.scene);
    const prop = Boolean(entry.prop);
    const who = prop ? `道具「${name}」` : `${scene ? '场景' : '角色'}「${name}」`;
    const batch = [];
    while (index < list.length) {
      const next = list[index] || {};
      if (String(next.name || '').trim() !== name || Boolean(next.scene) !== scene || Boolean(next.prop) !== prop) break;
      batch.push(next);
      index += 1;
    }
    batch.forEach(item => {
      cursor += 1;
      const note = String(item.note || '').trim();
      if (note) lines.push(`<Picture ${cursor}>：${note}`);
      lines.push(`<Picture ${cursor}> 是${who}的参考图`);
    });
    lines.push(`这些图都是${who}，按每张图自己的说明使用，不要互相替代`);
    const fact = batch.map(item => String(item.fact || '').trim()).find(Boolean);
    if (fact) lines.push(fact);
  }
  return lines.join('\n');
}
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
      return;
    }
    lines.push(who);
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
let activeTaskId = '';
let generateAbort = null;
let haltQuiet = false;
function publishRunning(live, taskId) {
  emit('running', { live: Boolean(live), taskId: taskId || activeTaskId || '' });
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
  pollToken += 1;
  if (pollTimer) clearInterval(pollTimer);
  pollTimer = null;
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
  const [detail, meta] = await Promise.all([
    request(`/projects/${projectId.value}`),
    request('/meta').catch(() => null),
  ]);
  if (meta?.shot_sizes?.length) sizeOptions.value = meta.shot_sizes;
  if (meta?.camera_moves?.length) moveOptions.value = meta.camera_moves;
  projectStyle.value = (meta?.visual_styles || []).find(item => item.value === detail.project?.visual_style) || null;
  const found = (detail.shots || []).find(item => String(item.id) === String(shotId.value));
  if (!found) {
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
  savedAssetKey = assetKey(nextAssetIds);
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
  applyFrameForm(found.frame_form);
  negativeText.value = found.prompt?.negative_zh || '';
  shotSizes.value = Array.isArray(found.shot_sizes) && found.shot_sizes.length ? found.shot_sizes.slice() : [ '中景' ];
  cameraMoves.value = Array.isArray(found.camera_moves) && found.camera_moves.length
    ? found.camera_moves.slice()
    : String(found.camera_move || '固定').split(/[,，、|/]+/).map(item => item.trim()).filter(Boolean);
  const covered = promptCoveredMs(found.prompt?.positive_zh);
  const proposed = covered
    ? covered / 1000
    : (Number(found.duration_ms) > 0 ? Number(found.duration_ms) / 1000 : 10);
  durationSec.value = fitDurationSec(proposed, found.dialogue, proposed);
  const chapter = (detail.imports || []).find(item => String(item.id) === String(found.import_id));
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
    echoing = true;
    media.value = 'video';
    workflowId.value = videoWorkflowId.value;
    if (imageWorkflowId.value) frameWorkflowId.value = imageWorkflowId.value;
    echoing = false;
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
        echoing = true;
        media.value = workflow.media || 'video';
        workflowId.value = workflow.id;
        echoing = false;
      }
      beginPoll(live);
    }
  } catch (err) {
    ElMessage.error(err.message);
  }
  primeStoredFrames();
  ensureFrameWorkflow();
  if (restoreFrameSize) {
    frameWidth.value = restoreFrameSize.width;
    frameHeight.value = restoreFrameSize.height;
  }
  });
}
let echoing = false;
let rememberWorkflow = true;
function pickDefault(nextMedia) {
  const remembered = nextMedia === 'video' ? videoWorkflowId.value : imageWorkflowId.value;
  const list = (contracts.value.workflows || []).filter(item => item.media === nextMedia);
  if (remembered && list.some(item => item.id === remembered)) {
    rememberWorkflow = false;
    workflowId.value = remembered;
    rememberWorkflow = true;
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
  rememberWorkflow = false;
  workflowId.value = found ? found.id : null;
  rememberWorkflow = true;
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
  activeTaskId = taskId;
  jobLive.value = true;
  if ([ 'video', 'i2v', 't2v', 'refmod' ].includes(task?.kind)) jobKind.value = 'video';
  else if (task?.kind === 'image') jobKind.value = 'image';
  if (task?.generation?.part === 'start' || task?.generation?.part === 'end') frameJobTarget.value = task.generation.part;
  publishRunning(true, taskId);
  jobPercent.value = jobPercentOf(task);
  jobMax.value = Number(task?.progress_max) || 0;
  jobNote.value = progressText(task);
  if (!id) return;
  pollTimer = setInterval(async () => {
    const ticket = ++pollToken;
    try {
      const detail = await request(`/projects/${id}`);
      if (ticket !== pollToken) return;
      const latest = (detail.tasks || []).find(item => String(item.id) === String(taskId));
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
        if (!haltQuiet) ElMessage.info(latest.error_message || '已停止');
      } else if (!haltQuiet) ElMessage.error(latest.error_message || statusLabel(latest.status));
    } catch (err) {
      if (ticket !== pollToken) return;
      stopPoll();
      jobLive.value = false;
      frameJobTarget.value = '';
      publishRunning(false, taskId);
      if (!haltQuiet && !isStop(err)) ElMessage.error(err.message);
    }
  }, 3000);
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
    const detail = await request(`/projects/${projectKey()}`);
    const latest = (detail.tasks || []).find(item => String(item.id) === String(task?.id));
    found = frameOutputOf(latest);
  }
  if (found) frameResults[target] = found;
}
async function refreshShotFrames() {
  const detail = await request(`/projects/${projectId.value}`);
  const found = (detail.shots || []).find(item => String(item.id) === String(shotId.value));
  if (!found || !shot.value) return;
  shot.value.manual_frame_path = found.manual_frame_path;
  shot.value.manual_frame_mtime = found.manual_frame_mtime;
  shot.value.manual_frame_width = found.manual_frame_width;
  shot.value.manual_frame_height = found.manual_frame_height;
  shot.value.end_frame_mtime = found.end_frame_mtime;
  shot.value.end_frame_width = found.end_frame_width;
  shot.value.end_frame_height = found.end_frame_height;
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
      data: { output_id: result.outputId, target },
    });
    await refreshShotFrames();
    emit('saved');
    ElMessage.success(target === 'end' ? '已替换指定尾帧' : '已替换指定首帧');
  } catch (err) {
    ElMessage.error(err.message || '没有替换');
  } finally {
    replacingFrame.value = false;
  }
}
function haltJob() {
  haltQuiet = true;
  generateAbort?.abort();
  stopPoll();
  generating.value = false;
  frameJobTarget.value = '';
  jobLive.value = false;
  jobNote.value = '已停止';
  publishRunning(false, activeTaskId);
}
async function persistAssetLinks() {
  if (readOnly.value || !shotId.value || !projectId.value) return;
  const key = assetKey(assetIds.value);
  if (key === savedAssetKey) return;
  try {
    const saved = await request(`/projects/${projectId.value}/shots/${shotId.value}/assets`, {
      method: 'put',
      data: {
        asset_ids: assetIds.value,
        refmod_files: refmodFilesPayload(),
      },
    });
    savedAssetKey = key;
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
  clearTimeout(assetSaveTimer);
  assetSaveTimer = setTimeout(() => { persistAssetLinks(); }, 350);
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
    savedAssetKey = assetKey(assetIds.value);
    ElMessage.success('已保存');
    emit('saved');
  } catch (err) {
    ElMessage.error(err.message);
  } finally {
    savingAssets.value = false;
  }
}
async function saveFrame() {
  savingAssets.value = true;
  try {
    await request(`/shots/${shotId.value}`, {
      method: 'put',
      data: {
        ...(frameWorkflowId.value ? { image_workflow_id: frameWorkflowId.value } : {}),
        frame_start_zh: frameStartText.value,
        frame_end_zh: frameEndText.value,
        frame_form: frameFormPayload(),
      },
    });
    if (frameWorkflowId.value) imageWorkflowId.value = frameWorkflowId.value;
    ElMessage.success('已保存');
    emit('saved');
  } catch (err) {
    ElMessage.error(err.message || '没有保存');
  } finally {
    savingAssets.value = false;
  }
}
function frameLead(text) {
  const label = String(projectStyle.value?.label || '').trim();
  const prompt = String(projectStyle.value?.prompt || '').trim();
  const lines = [];
  if (label && !text.includes(label)) lines.push(`画面风格：${label}`);
  if (prompt && !text.includes(prompt)) lines.push(prompt);
  return lines.join('\n');
}
function frameRefCap(workflow) {
  const slots = (workflow?.images || []).filter(slot => slot.role === 'reference' || slot.role === 'image');
  if (!slots.length) return 0;
  const expanded = slots.find(slot => slot.expand && Number(slot.limit) > 1);
  if (expanded) return Number(expanded.limit);
  return slots.reduce((sum, slot) => sum + (Number(slot.limit) > 0 ? Number(slot.limit) : 1), 0);
}
function frameAssetLabel(asset) {
  const kind = asset.kind === 'scene' ? '场景' : (asset.kind === 'prop' ? '道具' : '人物');
  return `${kind}「${asset.name}」`;
}
function framePickedNames(side, assetId, pack) {
  const bag = frameRefPicks[side] || {};
  const key = String(assetId);
  if (!Object.prototype.hasOwnProperty.call(bag, key)) return (pack?.images || []).slice();
  const allow = new Set(bag[key]);
  return (pack?.images || []).filter(name => allow.has(name));
}
function setFrameRefPick(assetId, name, checked) {
  const side = imageFrame.value === 'end' ? 'end' : 'start';
  const pack = packOf(assetId);
  const names = pack?.images || [];
  const next = new Set(framePickedNames(side, assetId, pack));
  if (checked) next.add(name);
  else next.delete(name);
  frameRefPicks[side] = {
    ...frameRefPicks[side],
    [String(assetId)]: names.filter(item => next.has(item)),
  };
}
function frameSideRefPayload(side) {
  const out = {};
  (frameAssetIds[side] || []).forEach(id => {
    const key = String(id);
    if (!Object.prototype.hasOwnProperty.call(frameRefPicks[side] || {}, key)) return;
    const pack = packOf(id);
    if (!pack?.images?.length) return;
    out[id] = framePickedNames(side, id, pack);
  });
  return out;
}
function frameFormPayload() {
  return {
    width: Number(frameWidth.value) || 0,
    height: Number(frameHeight.value) || 0,
    start_assets: frameAssetIds.start.slice(),
    end_assets: frameAssetIds.end.slice(),
    start_refmods: frameSideRefPayload('start'),
    end_refmods: frameSideRefPayload('end'),
  };
}
function applyFrameForm(raw) {
  const form = raw && typeof raw === 'object' ? raw : {};
  [ 'start', 'end' ].forEach(side => {
    const assets = form[`${side}_assets`];
    if (Array.isArray(assets)) {
      frameAssetIds[side] = assets.map(id => Number(id)).filter(id => id > 0);
      frameAssetTouched[side] = true;
    }
    const bag = form[`${side}_refmods`];
    const next = {};
    if (bag && typeof bag === 'object') {
      Object.entries(bag).forEach(([ id, names ]) => {
        if (Array.isArray(names)) next[String(id)] = names.map(name => String(name));
      });
    }
    frameRefPicks[side] = next;
  });
  restoreFrameSize = Number(form.width) > 0 && Number(form.height) > 0
    ? { width: Number(form.width), height: Number(form.height) }
    : null;
}
const frameRefmodChoices = computed(() => {
  const side = imageFrame.value === 'end' ? 'end' : 'start';
  return frameUsedAssets.value.map(asset => {
    const pack = packOf(asset.id);
    if (!pack?.images?.length) return null;
    const picked = new Set(framePickedNames(side, asset.id, pack));
    return {
      id: asset.id,
      name: asset.name,
      kind: asset.kind,
      images: pack.images.map(name => ({
        name,
        note: pack.notes?.[name] || '',
        url: packFileUrl(pack, name),
        checked: picked.has(name),
      })),
    };
  }).filter(Boolean);
});
function frameRefsFor(workflow) {
  if (!String(workflow?.name || '').includes('图生图')) return [];
  const cap = frameRefCap(workflow);
  if (!cap) return [];
  const rows = [];
  frameRefmodChoices.value.forEach(item => {
    item.images.filter(image => image.checked).forEach(image => {
      if (rows.length >= cap) return;
      const kind = item.kind === 'scene' ? '场景' : (item.kind === 'prop' ? '道具' : '人物');
      rows.push({
        id: `${item.id}-${image.name}`,
        label: `${kind}「${item.name}」`,
        url: image.url,
      });
    });
  });
  return rows;
}
const frameRefAssets = computed(() => frameRefsFor(frameWorkflow.value));
const frameRefCapText = computed(() => {
  const cap = frameRefCap(frameWorkflow.value);
  if (!cap) return '';
  const ready = frameRefmodChoices.value.reduce((sum, item) => sum + item.images.filter(image => image.checked).length, 0);
  if (ready > cap) return `这一条最多 ${cap} 张，多出来的不会送。`;
  return `这一条最多 ${cap} 张。没有勾选的 RefMod 图不会送。`;
});
const frameSubmitPreview = computed(() => {
  const text = String(framePrompt.value || '').trim();
  const entries = frameRefAssets.value.map(item => {
    const matched = String(item.label || '').match(/^(人物|角色|场景|道具)「([^」]+)」/);
    if (!matched) return null;
    const asset = projectAssets.value.find(row => row.name === matched[2] && (
      matched[1] === '场景' ? row.kind === 'scene' : (matched[1] === '道具' ? row.kind === 'prop' : row.kind === 'character')
    ));
    return {
      name: matched[2],
      scene: matched[1] === '场景',
      prop: matched[1] === '道具',
      note: `${matched[1]}「${matched[2]}」设定总图`,
      fact: matched[1] === '人物' || matched[1] === '角色' ? cardFact(asset) : '',
    };
  }).filter(Boolean);
  const lock = pictureLock(entries);
  const joined = [ lock, text, stageLineText.value ].filter(Boolean).join('\n');
  const styled = collapseFrameStyle(joined, projectStyle.value?.label, projectStyle.value?.prompt);
  return withReferenceUse(styled, referenceUseLine(entries));
});
function syncFrameSize() {
  const workflow = frameWorkflow.value;
  if (!workflow) return;
  const h3 = /minimax/i.test(String(workflow.name || ''));
  if (h3 && !(Number(workflow.width) > 0) && !(Number(workflow.height) > 0)) {
    frameWidth.value = 0;
    frameHeight.value = 0;
    return;
  }
  if (Number(workflow.width) > 0) frameWidth.value = workflow.width;
  if (Number(workflow.height) > 0) frameHeight.value = workflow.height;
}
function ensureFrameWorkflow() {
  if (frameWorkflowId.value && imageWorkflows.value.some(item => item.id === frameWorkflowId.value)) {
    syncFrameSize();
    return;
  }
  const found = frameEditWorkflows.value[0] || frameTextWorkflows.value[0] || null;
  echoing = true;
  frameWorkflowId.value = found ? found.id : null;
  echoing = false;
  syncFrameSize();
}
async function generateFrame() {
  if (shot.value?.disabled) {
    ElMessage.warning('这一镜已停用');
    return;
  }
  if (!frameWorkflowId.value) {
    ElMessage.error('请选择工作流');
    return;
  }
  const text = String(framePrompt.value || '').trim();
  if (!text) {
    ElMessage.warning(imageFrame.value === 'end' ? '请填写尾帧提示词' : '请填写首帧提示词');
    return;
  }
  const width = Number(frameWidth.value);
  const height = Number(frameHeight.value);
  const h3Size = frameH3.value && frameSizeOptions.value.some(item => item.width === width && item.height === height);
  const sizeOk = h3Size || [ width, height ].every(value => Number.isInteger(value) && value >= 64 && value <= 2048 && value % 32 === 0);
  if (!sizeOk) {
    ElMessage.warning(frameH3.value ? '请选择分辨率' : '宽高需要是 64 到 2048 之间的 32 倍数');
    return;
  }
  const nextSeed = frameSeedField.value?.takeSeed?.() ?? frameSeed.value;
  if (!Number.isSafeInteger(Number(nextSeed)) || Number(nextSeed) < 0) {
    ElMessage.warning('请填写种子');
    return;
  }
  const target = imageFrame.value === 'end' ? 'end' : 'start';
  haltQuiet = false;
  generateAbort = new AbortController();
  generating.value = true;
  frameJobTarget.value = target;
  jobKind.value = 'image';
  frameResults[target] = null;
  jobLive.value = true;
  publishRunning(true);
  jobPercent.value = 0;
  jobMax.value = 0;
  jobNote.value = '排队';
  const id = projectKey();
  if (!id) {
    generating.value = false;
    frameJobTarget.value = '';
    jobLive.value = false;
    publishRunning(false);
    ElMessage.error('项目编号丢了');
    return;
  }
  try {
    const task = await request(`/projects/${id}/shots/${shotId.value}/generate?kind=image`, {
      method: 'post',
      signal: generateAbort.signal,
      data: {
        positive_zh: promptText.value,
        frame_start_zh: frameStartText.value,
        frame_end_zh: frameEndText.value,
        frame_target: imageFrame.value,
        negative_zh: negativeText.value,
        workflow_id: frameWorkflowId.value,
        reference_asset_ids: (frameAssetIds[target] || []).slice(),
        refmod_files: frameSideRefPayload(target),
        width,
        height,
        seed: Number(nextSeed),
        lead_zh: frameLead(text),
        stage_notes: stagePayload(),
      },
    });
    if (task.status === 'cancelled') {
      frameJobTarget.value = '';
      jobLive.value = false;
      jobNote.value = '已停止';
      publishRunning(false);
      if (!haltQuiet) ElMessage.info(task.error_message || '已停止');
    } else if (task.status === 'failed') {
      frameJobTarget.value = '';
      jobLive.value = false;
      publishRunning(false);
      ElMessage.error(task.error_message || '生成失败');
    } else if (task.status === 'success') {
      frameJobTarget.value = '';
      jobLive.value = false;
      publishRunning(false);
      await adoptFrameOutput(task, target);
      ElMessage.success('生成成功');
      emit('saved');
    }
    if ([ 'queued', 'running', 'saving' ].includes(task.status)) beginPoll(task);
  } catch (err) {
    frameJobTarget.value = '';
    jobLive.value = false;
    publishRunning(false);
    if (!haltQuiet && !isStop(err)) ElMessage.error(err.message);
  } finally {
    generating.value = false;
  }
}
async function generate() {
  if (shot.value?.disabled) {
    ElMessage.warning('这一镜已停用');
    return;
  }
  if (jobLive.value) return;
  if (formTab.value === 'frames') {
    await generateFrame();
    return;
  }
  if (!workflowId.value) {
    ElMessage.error('请选择工作流');
    return;
  }
  if (needsRefmod.value && !picturePlan.value.some(item => item.count)) {
    ElMessage.error('请选择已经绑了 RefMod 的角色或场景');
    return;
  }
  const missing = slots.value.filter(slot => {
    if (slot.role === 'end') return false;
    if (files[slot.id]?.data_base64) return false;
    if (slot.role === 'start' && (shot.value?.manual_frame_path || shot.value?.first_frame_path)) return false;
    return true;
  });
  if (missing.length) {
    ElMessage.error(`请上传${missing.map(slot => slot.label).join('、')}`);
    return;
  }
  if (media.value === 'video' && !String(promptText.value || '').trim()) {
    ElMessage.warning('请填写视频提示词');
    return;
  }
  if (media.value === 'image' && !String(activePrompt.value || '').trim()) {
    ElMessage.warning(imageFrame.value === 'end' ? '请填写尾帧提示词' : '请填写首帧提示词');
    return;
  }
  if (media.value === 'video' && !(Number(durationSec.value) >= 0.5)) {
    ElMessage.warning('请填写视频时长');
    return;
  }
  if (!shotSizes.value.length) {
    ElMessage.warning('请至少选一个主景别');
    return;
  }
  if (!cameraMoves.value.length) {
    ElMessage.warning('请至少选一个主运镜');
    return;
  }
  const nextSeed = rollSeed();
  haltQuiet = false;
  generateAbort = new AbortController();
  generating.value = true;
  jobLive.value = true;
  jobKind.value = media.value === 'video' ? 'video' : 'image';
  publishRunning(true);
  jobPercent.value = 0;
  jobMax.value = 0;
  jobNote.value = '排队';
  const id = projectKey();
  if (!id) {
    generating.value = false;
    jobLive.value = false;
    publishRunning(false);
    ElMessage.error('项目编号丢了');
    return;
  }
  try {
    const task = await request(`/projects/${id}/shots/${shotId.value}/generate?kind=${submitKind.value}`, {
      method: 'post',
      signal: generateAbort.signal,
      data: {
        positive_zh: promptText.value,
        frame_start_zh: frameStartText.value,
        frame_end_zh: frameEndText.value,
        frame_target: imageFrame.value,
        negative_zh: negativeText.value,
        shot_sizes: shotSizes.value,
        camera_moves: cameraMoves.value,
        images: slots.value.filter(slot => files[slot.id]?.data_base64).map(slot => ({
          slot_id: slot.id,
          filename: files[slot.id].filename,
          data_base64: files[slot.id].data_base64,
        })),
        workflow_id: workflowId.value,
        stage_notes: stagePayload(),
        asset_ids: media.value === 'image' ? mentionedAssets(activePrompt.value).map(item => item.id) : assetIds.value,
        reference_asset_ids: media.value === 'image' ? frameRefsFor(selected.value, mentionedAssets(activePrompt.value)).map(item => item.id) : undefined,
        voice_inserts: audioSlots.value
          .filter(slot => voicePicks[slot.id])
          .map(slot => ({ slot_id: slot.id, asset_id: voicePicks[slot.id] })),
        refmod_files: refmodFilesPayload(),
        duration_sec: media.value === 'video' ? Number(durationSec.value) : undefined,
        face_refine: media.value === 'video' ? faceRefine.value : false,
        seed: nextSeed,
      },
    });
    if (task.status === 'cancelled') {
      jobLive.value = false;
      jobNote.value = '已停止';
      publishRunning(false);
      if (!haltQuiet) ElMessage.info(task.error_message || '已停止');
    } else if (task.status === 'failed') {
      jobLive.value = false;
      publishRunning(false);
      ElMessage.error(task.error_message || '生成失败');
    } else if (task.status === 'success') {
      jobLive.value = false;
      publishRunning(false);
      ElMessage.success('生成成功');
    }
    if ([ 'queued', 'running', 'saving' ].includes(task.status)) beginPoll(task);
  } catch (err) {
    jobLive.value = false;
    publishRunning(false);
    if (!haltQuiet && !isStop(err)) ElMessage.error(err.message);
  } finally {
    generating.value = false;
  }
}
watch(media, () => {
  if (echoing) return;
  pickDefault(media.value);
  resetFiles();
});
watch(workflowId, (id) => {
  if (!echoing && rememberWorkflow) {
    const row = (contracts.value.workflows || []).find(item => item.id === id);
    if (row?.media === 'video') videoWorkflowId.value = id;
    if (row?.media === 'image') imageWorkflowId.value = id;
  }
  resetFiles();
});
watch(frameWorkflowId, (id) => {
  if (echoing) return;
  if (id) imageWorkflowId.value = id;
  syncFrameSize();
});
watch(assetIds, () => {
  if (readOnly.value) return;
  if (assetKey(assetIds.value) === savedAssetKey) return;
  scheduleAssetSave();
}, { deep: true });
watch(frameStartText, () => syncFrameAssets('start'));
watch(frameEndText, () => syncFrameAssets('end'));
watch(visualAssets, () => {
  syncFrameAssets('start');
  syncFrameAssets('end');
});
watch(slots, next => {
  (next || []).forEach(slot => ensureList(slot.id));
}, { immediate: true });
watch(shotId, (id) => { if (id) load(); }, { immediate: true });
onUnmounted(() => {
  const live = jobLive.value;
  const taskId = activeTaskId;
  stopPoll();
  if (live) emit('running', { live: true, taskId });
});
defineExpose({
  saveAssets,
  saveFrame,
  generate,
  haltJob,
  openAssets,
  savingAssets,
  generating,
  jobLive,
  jobHeading,
  jobPercent,
  jobWaiting,
  jobNote,
});
</script>

<style scoped>
.cartoon-job-progress { margin: 0 0 12px; }
.cartoon-image-field { width: 100%; max-width: 420px; }
.cartoon-full-size { display: flex; align-items: center; gap: 8px; }
.cartoon-full-size span { color: #5c6b62; font-size: 13px; }
.cartoon-image-upload { display: block; }
.cartoon-generate-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.cartoon-asset-marks { display: flex; flex-wrap: wrap; gap: 6px; margin: 8px 0; }
.cartoon-asset-mark { padding: 0 8px; border-radius: 6px; line-height: 22px; font-size: 12px; }
.cartoon-asset-mark.is-have { color: #1f7a45; background: #e7f6ee; }
.cartoon-stage-clamp {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  margin: 0;
  color: #5c6b62;
  line-height: 1.6;
  max-height: 3.2em;
  word-break: break-word;
}
.cartoon-stage-clamp :deep(.el-textarea__inner) {
  line-height: 1.6;
  height: 3.2em;
  min-height: 3.2em;
  max-height: 3.2em;
  overflow: hidden;
  resize: none;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}
.cartoon-stage-clamp :deep(.el-textarea__inner:focus) {
  display: block;
  -webkit-line-clamp: unset;
  height: auto;
  max-height: 8.2em;
  overflow: auto;
}
.cartoon-linked-sheets,
.cartoon-frame-row { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
.cartoon-linked-sheets figure,
.cartoon-frame-row figure { margin: 0; width: 96px; }
.cartoon-linked-sheets :deep(.el-image),
.cartoon-frame-row :deep(.el-image) {
  width: 96px;
  height: 96px;
  border-radius: 8px;
  background: #eef3ef;
  cursor: zoom-in;
}
.cartoon-linked-sheets figcaption,
.cartoon-frame-row figcaption { margin-top: 4px; font-size: 12px; color: #5c6b62; line-height: 1.4; }
.cartoon-job-progress { max-width: 420px; margin-top: 12px; }
.cartoon-frame-result {
  display: flex;
  align-items: flex-end;
  gap: 12px;
  margin-top: 12px;
}
.cartoon-frame-result :deep(.el-image) {
  width: 160px;
  height: 160px;
  border-radius: 8px;
  background: #eef3ef;
  cursor: zoom-in;
}
.cartoon-refmod-pick,
.cartoon-refmod-plan {
  flex: 1 0 100%;
  width: 100%;
}
.cartoon-refmod-plan {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 8px;
}
.cartoon-refmod-bind,
.cartoon-refmod-pick__asset {
  display: block;
  width: 100%;
}
.cartoon-refmod-strip {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 6px;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
}
.cartoon-refmod-strip img {
  width: 64px;
  height: 64px;
  object-fit: cover;
  border-radius: 8px;
}
.cartoon-refmod-strip span { color: #5c6b62; }
.cartoon-refmod-detail {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.cartoon-refmod-pick__asset + .cartoon-refmod-pick__asset { margin-top: 8px; }
.cartoon-refmod-pick__row { display: flex; gap: 8px; align-items: center; margin-top: 6px; }
.cartoon-refmod-pick__row img { width: 64px; height: 64px; object-fit: cover; border-radius: 6px; }
.cartoon-refmod-detail figure { margin: 0; }
.cartoon-refmod-detail figcaption { margin-top: 4px; color: #5c6b62; font-size: 12px; }
.cartoon-refmod-detail img {
  width: 160px;
  height: 160px;
  object-fit: cover;
  border-radius: 8px;
}
.cartoon-image-upload :deep(.el-upload-list--picture .el-upload-list__item) {
  border-radius: 10px;
  border-color: rgba(47, 138, 91, 0.16);
}
</style>

<style>
.cartoon-stage-tip {
  max-width: 420px;
  white-space: pre-wrap;
}
</style>
