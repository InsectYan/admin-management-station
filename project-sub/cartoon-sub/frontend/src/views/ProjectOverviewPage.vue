<template>
  <RegionLoad ref="stage" class="cartoon-overview-stage" :loading="booting">
  <div v-if="detail" class="cartoon-overview">
    <header class="cartoon-overview__header">
      <div class="cartoon-overview__bar">
        <el-button link type="primary" @click="router.push('/projects')">← 返回列表</el-button>
        <el-breadcrumb separator="/">
          <el-breadcrumb-item><a href="#" @click.prevent="router.push('/projects')">AI 视频</a></el-breadcrumb-item>
          <el-breadcrumb-item>详情</el-breadcrumb-item>
          <el-breadcrumb-item>{{ tabTitle }}</el-breadcrumb-item>
        </el-breadcrumb>
        <div class="cartoon-overview__actions">
          <el-button :disabled="!canMake()" @click="openEdit">编辑</el-button>
          <el-button type="danger" plain :disabled="!canMake()" @click="removeProject">删除</el-button>
          <el-button @click="openWorkbench('compose')">剪辑成片</el-button>
          <el-button type="primary" @click="openWorkbench('input')">进入制作</el-button>
        </div>
      </div>
      <div class="cartoon-overview__hero">
        <div class="cartoon-overview__mark">{{ mark }}</div>
        <div>
          <h1>{{ detail.project.name }}</h1>
          <div class="cartoon-overview__tags">
            <el-tooltip v-if="styleLabel" :content="styleLabel" placement="bottom" :show-after="300">
              <el-tag size="small" class="cartoon-overview__style">{{ styleLabel }}</el-tag>
            </el-tooltip>
            <el-tag v-for="item in topicTags" :key="item.value" size="small" :type="item.value === 'av' ? 'danger' : 'success'">{{ item.label }}</el-tag>
            <el-tag v-if="novelBrief?.title" size="small" effect="plain">{{ novelBrief.title }}</el-tag>
            <el-tag size="small" effect="light">{{ detail.project.status || 'draft' }}</el-tag>
          </div>
        </div>
      </div>
    </header>

    <div class="cartoon-overview__body">
      <aside class="cartoon-overview__nav">
        <button
          v-for="item in tabs"
          :key="item.step"
          type="button"
          class="cartoon-overview__tab"
          :class="{ 'is-active': tab === item.step }"
          @click="tab = item.step"
        >
          <span>{{ item.step }}</span>
          {{ item.title }}
        </button>
      </aside>
      <div class="cartoon-overview__pane">
        <section v-show="tab === 1" class="cartoon-module">
          <h3 class="cartoon-module__title">项目设定</h3>
          <el-alert v-if="gaps.length" class="cartoon-module" type="warning" :closable="false" show-icon :title="`待补：${gaps.join('、')}`" />
          <dl class="cartoon-overview__facts">
            <div><dt>项目名称</dt><dd>{{ detail.project.name }}</dd></div>
            <div>
              <dt>画面风格</dt>
              <dd>
                <el-tooltip :content="styleLabel" placement="top" :show-after="300" :disabled="!styleFactOverflow">
                  <span ref="styleFactEl" class="cartoon-overview__style-fact">{{ styleLabel || '未选择' }}</span>
                </el-tooltip>
              </dd>
            </div>
            <div v-if="supportsAv(detail.project.content_type)"><dt>专题</dt><dd>{{ topicTags.length ? topicTags.map(item => item.label).join('、') : '未选' }}</dd></div>
            <div v-if="isLocal"><dt>文案</dt><dd>本地文案</dd></div>
            <div v-else><dt>来源小说</dt><dd>{{ novelBrief?.title || '未绑定' }}</dd></div>
            <div class="cartoon-overview__era"><dt>时代背景</dt><dd>{{ detail.project.era_note || '未填写' }}</dd></div>
            <div><dt>章节快照</dt><dd>{{ liveImports.length }}</dd></div>
            <div><dt>镜头</dt><dd>{{ detail.shot_total ?? detail.shots.length }}</dd></div>
            <div><dt>生成记录</dt><dd>{{ detail.task_total ?? detail.tasks.length }}</dd></div>
          </dl>
          <section class="cartoon-module">
            <h3 class="cartoon-module__title">壳上登记的成员</h3>
            <p class="form-callout">这是主应用里登记的项目访问成员，只有账号和角色。视频项目不在这里加人，只把名单读出来展示。</p>
            <el-alert v-if="shellNote" type="info" :title="shellNote" show-icon :closable="false" />
            <el-empty v-else-if="!shellMembers.length" description="壳上还没有登记这个项目的成员" />
            <el-table v-else :data="shellMembers" size="small">
              <el-table-column prop="username" label="账号" fixed="left" />
              <el-table-column prop="role_label" label="角色" width="120" />
            </el-table>
          </section>
          <NovelBriefPanel v-if="!isLocal" :novel="novelBrief" :loading="novelLoading" />
          <TypePanel v-if="showPanel" :project-id="projectId" />
          <ExportSpecs :project-id="projectId" />
          <ReviewBox :project-id="projectId" />
        </section>

        <section v-if="tab === 2 && isLocal" class="cartoon-module">
          <h3 class="cartoon-module__title">本地文案</h3>
          <CopyBlocks :project-id="projectId" />
        </section>

        <section v-show="tab === 2 && !isLocal" class="cartoon-module">
          <h3 class="cartoon-module__title">章节快照</h3>
          <el-table :data="liveImports" row-key="id" class="cartoon-snap-table" empty-text="还没有章节快照">
            <el-table-column label="章节名称" min-width="180">
              <template #default="{ row }">
                <div class="cartoon-snap-title">
                  <span>{{ row.chapter_title || '未命名章节' }}</span>
                  <el-tag v-if="row.legacy_unpinned" size="small" class="cartoon-status-tag">未钉扎</el-tag>
                  <el-tag v-else-if="row.package_version" size="small" type="success">故事包 v{{ row.package_version }}</el-tag>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="章节内容" width="240" class-name="cartoon-chapter-cell">
              <template #default="{ row }">
                <button type="button" class="cartoon-chapter-clamp" @click="openChapterBody(row)">{{ chapterPreview(row.body_preview || row.body) || '还没有正文' }}</button>
              </template>
            </el-table-column>
            <el-table-column label="是否已有剧本" width="120">
              <template #default="{ row }">{{ hasScript(row) ? '有' : '无' }}</template>
            </el-table-column>
            <el-table-column label="场次数" width="88">
              <template #default="{ row }">{{ sceneCount(row) }}</template>
            </el-table-column>
            <el-table-column label="分镜数" width="88">
              <template #default="{ row }">{{ shotCountOf(row) }}</template>
            </el-table-column>
            <el-table-column width="130">
              <template #header>
                <span class="cartoon-col-hint">视频产物
                  <el-tooltip content="左边是已有视频的镜头数，右边是该章节的镜头数。一个镜头有多条视频只计 1。" placement="top">
                    <el-icon><QuestionFilled /></el-icon>
                  </el-tooltip>
                </span>
              </template>
              <template #default="{ row }">{{ productRatio(row, 'video') }}</template>
            </el-table-column>
            <el-table-column width="130">
              <template #header>
                <span class="cartoon-col-hint">图片产物
                  <el-tooltip content="左边是已有图片的镜头数，右边是该章节的镜头数。一个镜头有多张图片只计 1。" placement="top">
                    <el-icon><QuestionFilled /></el-icon>
                  </el-tooltip>
                </span>
              </template>
              <template #default="{ row }">{{ productRatio(row, 'image') }}</template>
            </el-table-column>
            <el-table-column label="执行中任务" min-width="140">
              <template #default="{ row }">{{ runningLabel(row) }}</template>
            </el-table-column>
            <el-table-column label="操作" width="200" fixed="right" class-name="cartoon-ops-cell">
              <template #default="{ row }">
                <div class="cartoon-snap__actions">
                  <el-button type="primary" plain @click="openChapterOutputs(row)">查看产物</el-button>
                  <el-button type="primary" plain @click="openChapterAssets(row)">资产</el-button>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </section>

        <section v-show="tab === 3" class="cartoon-module">
          <h3 class="cartoon-module__title">镜头</h3>
          <div class="cartoon-board">
            <aside class="cartoon-board__snaps">
              <p class="cartoon-board__label">章节快照</p>
              <el-empty v-if="!boardItems.length" description="还没有快照" />
              <button
                v-for="item in boardItems"
                :key="item.key"
                type="button"
                class="cartoon-board__snap"
                :class="{ 'is-active': item.key === selectedImportKey }"
                @click="selectedImportKey = item.key"
              >
                <span class="cartoon-board__snap-title">{{ item.title }}</span>
                <el-tag v-if="item.deleted" type="danger" size="small">已删除</el-tag>
                <span class="cartoon-board__snap-count">{{ item.count }} 镜</span>
              </button>
            </aside>
            <div class="cartoon-board__main">
              <el-empty v-if="!selectedBoard" description="先选择一条章节快照" />
              <el-table v-else class="cartoon-shot-table" :data="boardPageRows" v-loading="boardShotLoading">
                <el-table-column type="index" label="#" width="70" fixed="left" />
                <el-table-column label="场次" width="200">
                  <template #default="{ row }">{{ sceneCell(row) }}</template>
                </el-table-column>
                <el-table-column label="景别" width="160">
                  <template #default="{ row }">{{ (row.shot_sizes || []).join('、') || row.shot_size || '—' }}</template>
                </el-table-column>
                <el-table-column label="运镜" width="180">
                  <template #default="{ row }">{{ (row.camera_moves || []).join('、') || row.camera_move || '—' }}</template>
                </el-table-column>
                <el-table-column label="剧本信息" width="360">
                  <template #default="{ row }"><ClampText title="剧本信息" :text="row.description || ''" /></template>
                </el-table-column>
                <el-table-column label="对白" width="240">
                  <template #default="{ row }"><ClampText title="对白" :text="row.dialogue || ''" /></template>
                </el-table-column>
                <el-table-column label="视频提示词" width="480">
                  <template #default="{ row }"><ClampText title="视频提示词" :text="row.prompt?.positive_zh || ''" /></template>
                </el-table-column>
                <el-table-column label="首尾帧提示词" width="420">
                  <template #default="{ row }"><ClampText title="首尾帧提示词" :text="framePromptText(row.prompt)" /></template>
                </el-table-column>
                <el-table-column label="操作" width="180" fixed="right">
                  <template #default="{ row }">
                    <el-button link type="primary" :disabled="!canMake()" @click.stop="openGenerate(row)">生成产物</el-button>
                    <el-button link type="primary" @click.stop="openOutputs(row)">查看产物</el-button>
                  </template>
                </el-table-column>
              </el-table>
              <el-pagination
                v-if="selectedBoard && boardShotTotal"
                v-model:current-page="boardPage"
                v-model:page-size="boardPageSize"
                class="cartoon-pager"
                :page-sizes="PAGE_SIZES"
                :total="boardShotTotal"
                :layout="PAGER_LAYOUT"
                @current-change="changeBoardPage"
                @size-change="changeBoardSize"
              />
            </div>
          </div>
        </section>

        <section v-show="tab === 4" class="cartoon-module">
          <h3 class="cartoon-module__title">批量选题</h3>
          <BatchPanel :project-id="projectId" :science="isLocal" />
        </section>

        <ReelBoard v-if="tab === 5" :project-id="projectId" @open="openReel" />
      </div>
    </div>
    <el-dialog v-model="editOpen" title="编辑基础信息" width="720px">
      <el-form label-position="top">
        <div class="cartoon-edit-grid">
          <el-form-item label="项目名称"><el-input v-model="editForm.name" /></el-form-item>
          <el-form-item label="画面风格">
            <el-select v-model="editForm.visual_style" filterable clearable placeholder="选择画风" style="width: 100%">
              <el-option-group v-for="group in styleGroups" :key="group.label" :label="group.label">
                <el-option v-for="item in group.options" :key="item.value" :label="item.label" :value="item.value" />
              </el-option-group>
            </el-select>
          </el-form-item>
          <StyleClassFields v-model="editForm.style_layers" :classes="styleClasses" />
          <el-form-item class="cartoon-edit-span" label="时代背景">
            <el-input v-model="editForm.era_note" type="textarea" :rows="4" maxlength="2000" show-word-limit placeholder="例如：现代中国都市，日常是当代便装和城市室内。不要汉服、铠甲、西式古堡和未来制服。" />
          </el-form-item>
          <el-form-item v-if="supportsAv(detail.project.content_type)" label="专题">
            <el-select v-model="editForm.topics" multiple clearable placeholder="可不选" style="width: 100%">
              <el-option v-for="item in topicOptions" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
        </div>
        <template v-if="novelBrief">
          <el-form-item label="类型">
            <el-select v-model="editForm.genre_category_id" clearable style="width: 100%" @change="onGenre">
              <el-option v-for="item in novelEnums.genres" :key="item.id" :label="item.name" :value="item.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="子类">
            <el-select v-model="editForm.genre_subcategory_id" clearable style="width: 100%">
              <el-option v-for="item in genreChildren" :key="item.id" :label="item.name" :value="item.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="题材">
            <el-select v-model="editForm.theme_ids" multiple filterable style="width: 100%">
              <el-option v-for="item in novelEnums.themes" :key="item.id" :label="item.name" :value="item.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="篇幅">
            <el-select v-model="editForm.length_id" clearable style="width: 100%">
              <el-option v-for="item in novelEnums.lengths" :key="item.id" :label="item.name" :value="item.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="目标读者">
            <el-select v-model="editForm.audience_id" clearable style="width: 100%">
              <el-option v-for="item in novelEnums.audiences" :key="item.id" :label="item.name" :value="item.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="创作立意"><el-input v-model="editForm.creative_intent" type="textarea" :rows="3" /></el-form-item>
          <el-form-item label="小说简介"><el-input v-model="editForm.summary" type="textarea" :rows="3" /></el-form-item>
        </template>
      </el-form>
      <template #footer>
        <el-button @click="editOpen = false">取消</el-button>
        <el-button type="primary" :disabled="!canMake()" :loading="saving" @click="saveEdit">保存</el-button>
      </template>
    </el-dialog>
    <el-dialog v-model="chapterBodyOpen" class="cartoon-dialog cartoon-body-dialog" :title="chapterBodyTitle" width="70%" append-to-body>
      <CartoonMarkdown prose :source="chapterBodyText" empty-text="还没有正文" />
    </el-dialog>
  </div>
  </RegionLoad>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { QuestionFilled } from '@element-plus/icons-vue';
import NovelBriefPanel from '../components/NovelBriefPanel.vue';
import CartoonMarkdown from '../components/CartoonMarkdown.vue';
import CopyBlocks from '../components/CopyBlocks.vue';
import BatchPanel from '../components/BatchPanel.vue';
import ReelBoard from '../components/ReelBoard.vue';
import TypePanel from '../components/TypePanel.vue';
import ExportSpecs from '../components/ExportSpecs.vue';
import ReviewBox from '../components/ReviewBox.vue';
import RegionLoad from '../components/RegionLoad.vue';
import ClampText from '../components/ClampText.vue';
import StyleClassFields from '../components/StyleClassFields.vue';
import { composedStyleLabel, groupVisualStyles } from '../utils/visualStyles.js';
import { request } from '../services/apiConfig.js';
import { canMake } from '../lib/appAccess.js';
import { hasPanel, isLocalType, supportsAv, TOPIC_OPTIONS, topicsOfProject } from '../lib/contentTypes.js';
import { framePromptText } from '../lib/framePrompt.js';
import { DEFAULT_PAGE_SIZE, PAGE_SIZES, PAGER_LAYOUT } from '../lib/pager.js';

const route = useRoute();
const router = useRouter();
const projectId = computed(() => route.params.id);
const isLocal = computed(() => isLocalType(detail.value?.project?.content_type));
const showPanel = computed(() => hasPanel(detail.value?.project?.content_type));
const tabs = computed(() => [
  { step: 1, title: '概览' },
  { step: 2, title: isLocal.value ? '本地文案' : '章节快照' },
  { step: 3, title: '镜头' },
  { step: 4, title: '批量' },
  { step: 5, title: '片库' },
]);
const tab = ref(Number(route.query.tab) === 6 ? 5 : (Number(route.query.tab) || 1));
const detail = ref(null);
const styles = ref([]);
const styleClasses = ref([]);
const styleGroups = computed(() => groupVisualStyles(styles.value));
const novelBrief = ref(null);
const novelLoading = ref(false);
const shellMembers = ref([]);
const shellNote = ref('');
const selectedImportKey = ref('');
const editOpen = ref(false);
const saving = ref(false);
const novelEnums = reactive({ genres: [], themes: [], audiences: [], lengths: [] });
const editForm = reactive({
  name: '',
  visual_style: '',
  style_layers: {},
  topics: [],
  era_note: '',
  genre_category_id: null,
  genre_subcategory_id: null,
  theme_ids: [],
  length_id: null,
  audience_id: null,
  creative_intent: '',
  summary: '',
});
const topicOptions = ref(TOPIC_OPTIONS);
const topicTags = computed(() => topicsOfProject(detail.value?.project).map(value => {
  const hit = topicOptions.value.find(item => item.value === value);
  return hit || { value, label: value };
}));
const genreChildren = computed(() => {
  const hit = novelEnums.genres.find(item => item.id === editForm.genre_category_id);
  return hit?.children || [];
});

const tabTitle = computed(() => tabs.value.find(item => item.step === tab.value)?.title || '概览');
const mark = computed(() => (detail.value?.project?.name || '漫').trim().slice(0, 1));
const styleLabel = computed(() => composedStyleLabel(
  styles.value,
  styleClasses.value,
  detail.value?.project?.visual_style,
  detail.value?.project?.style_layers,
));
const styleFactEl = ref(null);
const styleFactOverflow = ref(false);
let styleFactObserver;
function measureStyleFact() {
  const el = styleFactEl.value;
  styleFactOverflow.value = !!(el && styleLabel.value && el.scrollHeight > el.clientHeight + 1);
}
watch(styleFactEl, el => {
  styleFactObserver?.disconnect();
  styleFactObserver = null;
  if (!el || typeof ResizeObserver === 'undefined') {
    nextTick(measureStyleFact);
    return;
  }
  styleFactObserver = new ResizeObserver(() => measureStyleFact());
  styleFactObserver.observe(el);
  measureStyleFact();
});
watch(styleLabel, () => nextTick(measureStyleFact));
onBeforeUnmount(() => styleFactObserver?.disconnect());
const liveImports = computed(() => (detail.value?.imports || []).filter(item => !item.deleted_at));
const chapterBodyOpen = ref(false);
const chapterBodyTitle = ref('');
const chapterBodyText = ref('');
const LIVE_TASK = new Set([ 'queued', 'running', 'saving' ]);
function hasScript(item) {
  if (item?.has_script) return true;
  return Boolean(item?.script_data?.scenes?.length);
}
function chapterPreview(body) {
  return String(body || '').replace(/\s+/g, ' ').trim();
}
async function openChapterBody(row) {
  chapterBodyTitle.value = row?.chapter_title || '未命名章节';
  chapterBodyText.value = String(row?.body || row?.body_preview || '');
  chapterBodyOpen.value = true;
  if (!row?.id || row.body) return;
  try {
    const full = await request(`/projects/${projectId.value}/imports/${row.id}`);
    if (chapterBodyOpen.value) chapterBodyText.value = String(full?.body || '');
  } catch (err) {
    ElMessage.error(err.message || '没有读到章节正文');
  }
}
function sceneCount(row) {
  if (Number.isFinite(Number(row?.scene_count))) return Number(row.scene_count);
  const scenes = row?.script_data?.scenes;
  return Array.isArray(scenes) ? scenes.length : 0;
}
function sceneNumber(row) {
  const stored = Number(row?.scene_index);
  if (Number.isInteger(stored) && stored > 0) return stored;
  const matched = String(row?.description || '').match(/第\s*(\d+)\s*场/);
  return matched ? Number(matched[1]) : 0;
}
function sceneCell(row) {
  const chapter = (detail.value?.imports || []).find(item => String(item.id) === String(row?.import_id));
  const scenes = Array.isArray(chapter?.script_data?.scenes) ? chapter.script_data.scenes : [];
  const index = sceneNumber(row);
  const title = index ? String(scenes[index - 1]?.title || '').trim() : '';
  if (index && title) return `第${index}场 · ${title}`;
  if (index) return `第${index}场`;
  return String(row?.scene_label || '').trim() || '—';
}
function shotsOf(row) {
  return (detail.value?.shots || []).filter(shot => String(shot.import_id) === String(row?.id));
}
function shotCountOf(row) {
  if (Number.isFinite(Number(row?.shot_count))) return Number(row.shot_count);
  return shotsOf(row).length;
}
function productRatio(row, kind) {
  if (kind === 'video' && row?.video_ratio) return row.video_ratio;
  if (kind === 'image' && row?.image_ratio) return row.image_ratio;
  const shots = shotsOf(row);
  const covered = new Set();
  const shotIds = new Set(shots.map(shot => String(shot.id)));
  (detail.value?.tasks || []).forEach(task => {
    const shotId = String(task.shot_id || '');
    if (!shotIds.has(shotId)) return;
    const outputs = Array.isArray(task.outputs) ? task.outputs : [];
    const hit = outputs.some(item => item.media_kind === kind && item.file_path);
    if (hit) covered.add(shotId);
  });
  if (kind === 'image') {
    shots.forEach(shot => {
      if (shot.first_frame_path || shot.manual_frame_path) covered.add(String(shot.id));
    });
  }
  return `${covered.size}/${shots.length}`;
}
function runningLabel(row) {
  if (row?.running_label) return row.running_label;
  const shotIds = new Set(shotsOf(row).map(shot => String(shot.id)));
  const tasks = (detail.value?.tasks || []).filter(task => shotIds.has(String(task.shot_id || '')) && LIVE_TASK.has(task.status));
  const parts = [];
  const video = tasks.filter(task => task.kind === 'video' || task.kind === 'i2v').length;
  const image = tasks.filter(task => task.kind === 'image' || task.kind === 'edit').length;
  const other = tasks.length - video - image;
  if (video) parts.push(video > 1 ? `视频执行中 ${video}` : '视频执行中');
  if (image) parts.push(image > 1 ? `图片执行中 ${image}` : '图片执行中');
  if (other > 0) parts.push(other > 1 ? `执行中 ${other}` : '执行中');
  return parts.length ? parts.join('、') : '-';
}
const gaps = computed(() => detail.value?.gaps || []);
const boardItems = computed(() => {
  const imports = detail.value?.imports || [];
  const shots = detail.value?.shots || [];
  const items = imports.map(item => ({
    key: String(item.id),
    importId: item.id,
    title: item.chapter_title || '未命名章节',
    deleted: Boolean(item.deleted_at),
    count: Number.isFinite(Number(item.shot_count)) ? Number(item.shot_count) : shots.filter(shot => String(shot.import_id) === String(item.id)).length,
  }));
  const orphans = shots.filter(shot => shot.import_id == null);
  const orphanCount = Number(detail.value?.orphan_count) || orphans.length;
  if (orphanCount) {
    items.push({ key: 'orphan', importId: null, title: '未关联快照', deleted: false, count: orphanCount });
  }
  return items;
});
const selectedBoard = computed(() => boardItems.value.find(item => item.key === selectedImportKey.value) || null);
const boardPageRows = ref([]);
const boardPage = ref(1);
const boardPageSize = ref(DEFAULT_PAGE_SIZE);
const boardShotTotal = ref(0);
const boardShotLoading = ref(false);
let boardFetchSerial = 0;
function boardImportId() {
  const current = selectedBoard.value;
  if (!current) return '';
  return current.importId == null ? '0' : String(current.importId);
}
async function loadBoardPage(page) {
  const importId = boardImportId();
  const serial = ++boardFetchSerial;
  if (!importId || !projectId.value) {
    boardPageRows.value = [];
    boardShotTotal.value = 0;
    boardShotLoading.value = false;
    return;
  }
  boardShotLoading.value = true;
  try {
    const data = await request(`/projects/${projectId.value}/imports/${importId}/shots`, {
      params: { page: page || boardPage.value || 1, pageSize: boardPageSize.value, view: 'table' },
    });
    if (serial !== boardFetchSerial) return;
    boardPageRows.value = Array.isArray(data?.list) ? data.list : [];
    boardShotTotal.value = Number(data?.total) || 0;
    if (data?.page && Number(data.page) !== boardPage.value) boardPage.value = Number(data.page) || 1;
  } catch (err) {
    if (serial !== boardFetchSerial) return;
    ElMessage.error(err.message || '镜头表没有刷新');
  } finally {
    if (serial === boardFetchSerial) boardShotLoading.value = false;
  }
}
function changeBoardPage(page) {
  boardPage.value = Number(page) || 1;
  loadBoardPage(boardPage.value);
}
function changeBoardSize() {
  boardPage.value = 1;
  loadBoardPage(1);
}
watch(selectedImportKey, () => {
  boardPage.value = 1;
  if (tab.value === 3) loadBoardPage(1);
});
watch(tab, value => {
  if (value === 3) loadBoardPage(boardPage.value);
});

function ensureBoard() {
  const items = boardItems.value;
  if (!items.length) {
    selectedImportKey.value = '';
    return;
  }
  if (!items.some(item => item.key === selectedImportKey.value)) {
    selectedImportKey.value = (items.find(item => !item.deleted) || items[0]).key;
  }
}
function onGenre() {
  if (!genreChildren.value.some(item => item.id === editForm.genre_subcategory_id)) {
    editForm.genre_subcategory_id = null;
  }
}
async function removeProject() {
  const project = detail.value?.project;
  if (!project) return;
  try {
    await ElMessageBox.confirm(
      `删除项目「${project.name}」后，它不再出现在列表里。已经生成的产物会留在产物页。`,
      '删除项目',
      { type: 'warning', confirmButtonText: '删除', cancelButtonText: '取消' },
    );
  } catch {
    return;
  }
  try {
    await request(`/projects/${project.id}`, { method: 'delete' });
    ElMessage.success('项目已删除');
    router.push('/projects');
  } catch (err) {
    ElMessage.error(err.message || '删除失败');
  }
}
async function openEdit() {
  const project = detail.value?.project;
  if (!project) return;
  editForm.name = project.name || '';
  editForm.visual_style = project.visual_style || '';
  editForm.style_layers = { ...(project.style_layers || {}) };
  editForm.topics = topicsOfProject(project);
  editForm.era_note = project.era_note || '';
  const novel = novelBrief.value;
  editForm.genre_category_id = novel?.genre_category_id || null;
  editForm.genre_subcategory_id = novel?.genre_subcategory_id || null;
  editForm.theme_ids = Array.isArray(novel?.theme_ids) ? novel.theme_ids.slice() : [];
  editForm.length_id = novel?.length_id || null;
  editForm.audience_id = novel?.audience_id || null;
  editForm.creative_intent = novel?.creative_intent || '';
  editForm.summary = novel?.summary || '';
  if (!novelEnums.genres.length) {
    try {
      const data = await request('/novel-enums');
      novelEnums.genres = data.genres || [];
      novelEnums.themes = data.themes || [];
      novelEnums.audiences = data.audiences || [];
      novelEnums.lengths = data.lengths || [];
    } catch (err) {
      ElMessage.error(err.message);
    }
  }
  editOpen.value = true;
}
async function saveEdit() {
  const project = detail.value?.project;
  if (!project) return;
  saving.value = true;
  try {
    await request(`/projects/${project.id}`, {
      method: 'put',
      data: {
        name: editForm.name,
        visual_style: editForm.visual_style || '',
        style_layers: editForm.style_layers || {},
        topics: supportsAv(project.content_type) ? editForm.topics : [],
        era_note: editForm.era_note || '',
      },
    });
    if (novelBrief.value?.id) {
      novelBrief.value = await request(`/novel-catalog/${novelBrief.value.id}`, {
        method: 'put',
        data: {
          genre_category_id: editForm.genre_category_id,
          genre_subcategory_id: editForm.genre_subcategory_id,
          theme_ids: editForm.theme_ids,
          length_id: editForm.length_id,
          audience_id: editForm.audience_id,
          creative_intent: editForm.creative_intent,
          summary: editForm.summary,
        },
      });
    }
    editOpen.value = false;
    await load();
    ElMessage.success('已保存');
  } catch (err) {
    ElMessage.error(err.message);
  } finally {
    saving.value = false;
  }
}
function openWorkbench(node, shot, importId) {
  const taskId = detail.value?.episodes?.[0]?.id;
  const query = { node };
  if (shot) query.shot = String(shot);
  if (importId) query.import = String(importId);
  if (!taskId) {
    router.push({ path: `/projects/${projectId.value}/work`, query });
    return;
  }
  router.push({ path: `/projects/${projectId.value}/tasks/${taskId}`, query });
}
function openChapterOutputs(row) {
  openWorkbench('preview', null, row?.id);
}
function openChapterAssets(row) {
  openWorkbench('assets', null, row?.id);
}
function openGenerate(row) {
  openWorkbench('generate', row.id);
}
function openOutputs(row) {
  openWorkbench('preview', row.id);
}
function openReel(card) {
  const taskId = detail.value?.episodes?.[0]?.id;
  const query = card?.shot_id
    ? { node: 'preview', shot: String(card.shot_id), record: String(card.task_id || '') }
    : { node: 'preview', final: String(card.id) };
  const path = taskId
    ? `/projects/${projectId.value}/tasks/${taskId}`
    : `/projects/${projectId.value}/work`;
  router.push({ path, query });
}
async function loadNovel(novelId) {
  novelBrief.value = null;
  if (!novelId) return;
  novelLoading.value = true;
  try {
    novelBrief.value = await request(`/novel-catalog/${novelId}`);
  } finally {
    novelLoading.value = false;
  }
}
async function loadShell() {
  try {
    const data = await request(`/projects/${projectId.value}/shell-members`);
    shellMembers.value = data.rows || [];
    shellNote.value = data.note || '';
  } catch (err) {
    shellMembers.value = [];
    shellNote.value = err.message || '壳上的成员名单暂时读不到';
    ElMessage.error(shellNote.value);
  }
}
async function load() {
  detail.value = await request(`/projects/${projectId.value}/board`);
  ensureBoard();
  await loadNovel(detail.value?.project?.source_novel_id);
  await loadShell();
  if (tab.value === 3) await loadBoardPage(boardPage.value);
}
watch(tab, value => {
  router.replace({ query: { ...route.query, tab: String(value) } });
});
const stage = ref(null);
const booting = ref(true);
onMounted(async () => {
  try {
    await stage.value?.track(async () => {
      booting.value = false;
      const meta = await request('/meta').catch(() => ({ visual_styles: [] }));
      styles.value = meta.visual_styles || [];
      styleClasses.value = meta.style_classes || [];
      if (meta.topic_options?.length) topicOptions.value = meta.topic_options;
      await load();
    });
  } finally {
    booting.value = false;
  }
});
</script>

<style scoped>
.cartoon-overview-stage { height: 100%; min-height: 0; overflow: hidden; }
.cartoon-overview { display: flex; flex-direction: column; height: 100%; min-height: 0; overflow: hidden; padding: 16px 20px 24px; gap: 12px; box-sizing: border-box; }
.cartoon-edit-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0 16px; }
.cartoon-edit-span { grid-column: 1 / -1; }
.cartoon-overview__bar, .cartoon-overview__actions, .cartoon-overview__tags { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.cartoon-overview__style { max-width: 180px; overflow: hidden; }
.cartoon-overview__style :deep(.el-tag__content) {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.cartoon-overview__bar { justify-content: space-between; }
.cartoon-overview__hero { display: flex; gap: 16px; align-items: center; margin-top: 12px; }
.cartoon-overview__hero h1 { margin: 0 0 8px; font-size: 22px; color: #1f3d2c; }
.cartoon-overview__mark {
  width: 64px; height: 84px; border-radius: 10px;
  display: flex; align-items: center; justify-content: center;
  background: rgba(47, 138, 91, 0.16); color: #1f3d2c; font-size: 28px; font-weight: 700;
  border: 1px solid rgba(47, 138, 91, 0.2);
}
.cartoon-overview__body { display: flex; gap: 16px; align-items: stretch; flex: 1; min-height: 0; overflow: hidden; }
.cartoon-overview__nav {
  flex: 0 0 200px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px;
  border-radius: 10px;
  background: rgba(240, 247, 242, 0.72);
  border: 1px solid rgba(47, 138, 91, 0.12);
}
.cartoon-overview__tab {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  padding: 10px 12px;
  border-radius: 6px;
  border: 1px solid rgba(47, 138, 91, 0.12);
  background: transparent;
  cursor: pointer;
  text-align: left;
  color: #5c6b62;
  font-weight: 600;
}
.cartoon-overview__tab span {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  background: rgba(47, 138, 91, 0.1);
}
.cartoon-overview__tab.is-active {
  border-color: rgba(47, 138, 91, 0.32);
  background: rgba(255, 255, 255, 0.86);
  color: #1f3d2c;
  box-shadow: 0 1px 2px rgba(31, 61, 44, 0.04);
}
.cartoon-overview__tab.is-active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 8px;
  bottom: 8px;
  width: 3px;
  border-radius: 2px;
  background: #2f8a5b;
}
.cartoon-overview__tab.is-active span {
  background: rgba(47, 138, 91, 0.22);
}
.cartoon-overview__pane { flex: 1; min-width: 0; min-height: 0; overflow: hidden; display: flex; flex-direction: column; }
.cartoon-overview__pane > .cartoon-module { flex: 1; min-height: 0; overflow: auto; }
.cartoon-overview__pane > .cartoon-module:has(.cartoon-board) { overflow: hidden; display: flex; flex-direction: column; }
.cartoon-overview__nav { min-height: 0; overflow: auto; }
.cartoon-overview__facts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px 16px; margin: 0; }
.cartoon-overview__facts dt { color: #5c6b62; font-size: 12px; }
.cartoon-overview__facts dd { margin: 4px 0 0; }
.cartoon-overview__era { grid-column: 1 / -1; }
.cartoon-overview__era dd { white-space: pre-wrap; line-height: 1.6; }
.cartoon-overview__style-fact {
  display: -webkit-box;
  width: 100%;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  line-height: 1.5;
  word-break: break-word;
}
.cartoon-overview__snap { margin-bottom: 12px; }
.cartoon-overview__snap-body {
  margin-top: 6px;
  max-height: 8.4em;
  overflow: hidden;
}
.cartoon-board { display: flex; gap: 16px; align-items: stretch; width: 100%; min-width: 0; min-height: 0; flex: 1; overflow: hidden; }
.cartoon-board__snaps { flex: 0 0 240px; display: flex; flex-direction: column; gap: 8px; }
.cartoon-board__label { margin: 0; color: #5c6b62; font-size: 13px; }
.cartoon-board__snap {
  display: flex; flex-wrap: wrap; align-items: center; gap: 6px;
  padding: 10px 12px; text-align: left; border: 1px solid rgba(47, 138, 91, 0.25);
  border-radius: 10px; background: rgba(255, 255, 255, 0.72); cursor: pointer;
}
.cartoon-board__snap.is-active { border-color: rgba(47, 138, 91, 0.45); background: rgba(255, 255, 255, 0.92); }
.cartoon-board__snap-title { flex: 1 1 100%; font-weight: 600; }
.cartoon-board__snap-count { color: #5c6b62; font-size: 12px; }
.cartoon-board__main { flex: 1; min-width: 0; min-height: 0; overflow: hidden; display: flex; flex-direction: column; }
.cartoon-shot-table { width: 100%; }
.cartoon-pager { margin-top: 12px; justify-content: flex-end; }
.cartoon-board__main > .cartoon-pager { margin-top: auto; }
.cartoon-snap-table { width: 100%; }
.cartoon-snap-title { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.cartoon-snap__actions { display: flex; flex-wrap: wrap; gap: 8px; }
.cartoon-snap-table :deep(.cartoon-chapter-cell .cell) { overflow: hidden; }
.cartoon-snap-table :deep(.cartoon-ops-cell .cell) { white-space: normal; line-height: 1.4; }
.cartoon-chapter-clamp {
  display: block;
  width: 100%;
  max-width: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  color: #1f3d2c;
  text-align: left;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: pointer;
}
.cartoon-chapter-clamp:hover { color: #2f8a5b; }
.cartoon-col-hint { display: inline-flex; align-items: center; gap: 4px; }
.cartoon-col-hint .el-icon { color: #5c6b62; cursor: help; }
@media (max-width: 900px) {
  .cartoon-overview__body, .cartoon-board { flex-direction: column; }
  .cartoon-overview__nav, .cartoon-board__snaps { flex-basis: auto; width: 100%; }
  .cartoon-overview__facts { grid-template-columns: 1fr; }
}
</style>
