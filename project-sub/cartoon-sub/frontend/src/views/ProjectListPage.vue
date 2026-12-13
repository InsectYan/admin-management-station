<template>
  <PageShell title="AI 视频" :loading="loading">
    <template #extra>
      <el-button type="primary" :disabled="!canMake()" @click="openCreate">新建项目</el-button>
    </template>

    <div class="cartoon-module cartoon-summary">
      <span>生成中 {{ summary.generating }}</span>
      <a class="cartoon-summary__link" :href="opsHref">今日失败 {{ summary.failed }}</a>
      <span>待钉扎 {{ summary.unpinned }}</span>
      <span>今日新建 {{ summary.created_today }}</span>
      <span>近 24 小时成功率 {{ summary.success_rate_24h == null ? '—' : `${summary.success_rate_24h}%` }}</span>
    </div>

    <div class="cartoon-module">
      <el-table class="cartoon-project-table" :data="rows" @row-click="open">
        <el-table-column prop="name" label="名称" min-width="160" fixed="left" />
        <el-table-column label="类型" width="90">
          <template #default="{ row }">{{ typeLabel(row.content_type) }}</template>
        </el-table-column>
        <el-table-column label="来源小说" min-width="160">
          <template #default="{ row }">{{ novelTitle(row.source_novel_id) }}</template>
        </el-table-column>
        <el-table-column label="画面风格" width="600" class-name="cartoon-style-col" show-overflow-tooltip>
          <template #default="{ row }">
            <span class="cartoon-style-text">{{ projectStyleLabel(row) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100" />
        <el-table-column label="操作" width="88" fixed="right">
          <template #default="{ row }">
            <el-button link type="danger" :disabled="!canMake()" @click.stop="removeProject(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-empty v-if="!loading && !rows.length" :description="loadError || '还没有视频项目'" />
    </div>

    <el-dialog v-model="visible" title="新建项目" width="480px">
      <el-form label-position="top">
        <el-form-item label="项目名称">
          <el-input v-model="form.name" placeholder="例如 第一章试拍" />
        </el-form-item>
        <el-form-item label="内容类型">
          <el-select v-model="form.content_type" style="width: 100%" @change="onType">
            <el-option v-for="item in contentTypes" :key="item.id" :label="item.label" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item v-if="!isLocalType(form.content_type)">
          <template #label>
            <span class="form-field-label">来源小说<FormTip :text="isOptionalType(form.content_type) ? '可以不选。歌词写在面板里。' : ''" /></span>
          </template>
          <el-select v-model="form.source_novel_id" filterable clearable placeholder="从小说平台选择" style="width: 100%">
            <el-option v-for="item in novels" :key="item.id" :label="item.title" :value="String(item.id)" />
          </el-select>
        </el-form-item>
        <el-form-item v-if="supportsAv(form.content_type)">
          <template #label>
            <span class="form-field-label">专题<FormTip text="可多选。选了的专题都会在常规提示词之后各走一次收口。AV 仍要求双方写明满二十一岁才写亲密内容。" /></span>
          </template>
          <el-select v-model="form.topics" multiple clearable placeholder="可不选" style="width: 100%">
            <el-option v-for="item in topicOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <template #label>
            <span class="form-field-label">画面风格<FormTip :text="selectedStyleNote" /></span>
          </template>
          <el-select v-model="form.visual_style" filterable placeholder="选择风格" style="width: 100%">
            <el-option-group v-for="group in styleGroups" :key="group.label" :label="group.label">
              <el-option v-for="item in group.options" :key="item.value" :label="item.label" :value="item.value" />
            </el-option-group>
            </el-select>
        </el-form-item>
        <StyleClassFields v-model="form.style_layers" :classes="styleClasses" />
      </el-form>
      <template #footer>
        <el-button @click="visible = false">取消</el-button>
        <el-button type="primary" :disabled="!canMake()" :loading="saving" @click="create">创建并进入</el-button>
      </template>
    </el-dialog>
  </PageShell>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import PageShell from '../components/PageShell.vue';
import { request } from '../services/apiConfig.js';
import { canMake } from '../lib/appAccess.js';
import { CONTENT_TYPES, isLocalType as localTypeOf, isOptionalType as optionalTypeOf, supportsAv, TOPIC_OPTIONS, typeLabel as labelOf } from '../lib/contentTypes.js';
import StyleClassFields from '../components/StyleClassFields.vue';
import FormTip from '../components/common/FormTip.vue';
import { composedStyleLabel, groupVisualStyles } from '../utils/visualStyles.js';

const router = useRouter();
const rows = ref([]);
const novels = ref([]);
const styles = ref([]);
const styleClasses = ref([]);
const contentTypes = ref(CONTENT_TYPES);
const topicOptions = ref(TOPIC_OPTIONS);
const styleGroups = computed(() => groupVisualStyles(styles.value));
const selectedStyleNote = computed(() => {
  const hit = styles.value.find(item => item.value === form.visual_style);
  return hit ? `${hit.name || hit.label}：${hit.note || hit.prompt || ''}` : '';
});
const loading = ref(true);
const loadError = ref('');
const saving = ref(false);
const visible = ref(false);
const summary = reactive({ generating: 0, failed: 0, unpinned: 0, created_today: 0, success_rate_24h: null });
const form = reactive({ name: '', content_type: 'ai_comic', source_novel_id: '', visual_style: '', style_layers: {}, topics: [] });
const opsHref = computed(() => {
  const path = '/media/ops/overview';
  const port = window.location.port;
  if (!port || port === '5100') return path;
  return `http://${window.location.hostname}:5103${path}`;
});

function isLocalType(value) {
  const hit = contentTypes.value.find(item => item.id === value);
  return hit ? hit.bind === 'local' : localTypeOf(value);
}
function isOptionalType(value) {
  const hit = contentTypes.value.find(item => item.id === value);
  return hit ? hit.bind === 'optional' : optionalTypeOf(value);
}
function typeLabel(value) {
  return contentTypes.value.find(item => item.id === value)?.label || labelOf(value);
}
function projectStyleLabel(row) {
  return composedStyleLabel(styles.value, styleClasses.value, row?.visual_style, row?.style_layers) || '—';
}
function novelTitle(id) {
  if (!id) return '—';
  return novels.value.find(item => String(item.id) === String(id))?.title || `小说 #${id}`;
}
async function load() {
  loading.value = true;
  loadError.value = '';
  try {
    const [projects, catalog, meta, dash] = await Promise.all([
      request('/projects'),
      request('/novel-catalog').catch(() => []),
      request('/meta').catch(() => ({ visual_styles: [] })),
      request('/summary').catch(() => null),
    ]);
    rows.value = projects || [];
    novels.value = catalog || [];
    styles.value = meta.visual_styles || [];
    styleClasses.value = meta.style_classes || [];
    if (meta.content_types?.length) contentTypes.value = meta.content_types;
    if (meta.topic_options?.length) topicOptions.value = meta.topic_options;
    if (dash) Object.assign(summary, dash);
  } catch (err) {
    rows.value = [];
    loadError.value = err.message || '项目列表加载失败';
    ElMessage.error(loadError.value);
  } finally {
    loading.value = false;
  }
}
function onType(value) {
  if (isLocalType(value)) form.source_novel_id = '';
  if (!supportsAv(value)) form.topics = [];
}
function openCreate() {
  form.name = '';
  form.content_type = 'ai_comic';
  form.source_novel_id = '';
  form.visual_style = styles.value[0]?.value || '';
  form.style_layers = {};
  form.topics = [];
  visible.value = true;
}
async function create() {
  if (!form.name.trim()) {
    ElMessage.warning('请填写项目名称');
    return;
  }
  saving.value = true;
  try {
    const row = await request('/projects', {
      method: 'post',
      data: {
        name: form.name.trim(),
        content_type: form.content_type,
        source_novel_id: isLocalType(form.content_type) ? null : (form.source_novel_id || null),
        visual_style: form.visual_style || '',
        style_layers: form.style_layers || {},
        topics: supportsAv(form.content_type) ? form.topics : [],
      },
    });
    visible.value = false;
    router.push(`/projects/${row.id}`);
  } catch (err) {
    ElMessage.error(err.message);
  } finally {
    saving.value = false;
  }
}
function open(row) { router.push(`/projects/${row.id}`); }
async function removeProject(row) {
  try {
    await ElMessageBox.confirm(
      `删除项目「${row.name}」后，它不再出现在列表里。已经生成的产物会留在产物页。`,
      '删除项目',
      { type: 'warning', confirmButtonText: '删除', cancelButtonText: '取消' },
    );
  } catch {
    return;
  }
  try {
    await request(`/projects/${row.id}`, { method: 'delete' });
    ElMessage.success('项目已删除');
    await load();
  } catch (err) {
    ElMessage.error(err.message || '删除失败');
  }
}
onMounted(load);
</script>

<style scoped>
.cartoon-summary {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 12px;
}
.cartoon-summary__link {
  color: inherit;
  text-decoration: underline;
}
.cartoon-project-table :deep(.el-table__body tr) {
  cursor: pointer;
}
.cartoon-project-table :deep(.cartoon-style-col .cell) {
  white-space: nowrap;
}
.cartoon-style-text {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
