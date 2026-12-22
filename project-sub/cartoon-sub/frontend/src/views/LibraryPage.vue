<template>
  <PageShell :title="page.title" :loading="loading">
    <template v-if="route.name === 'assets'" #extra>
      <el-button type="primary" @click="openRegister">新增资产</el-button>
    </template>
    <p class="form-callout">{{ page.hint }}</p>
    <el-tabs
      v-if="route.name === 'assets'"
      class="cartoon-library-tabs"
      :model-value="String(route.params.kind || 'characters')"
      @tab-change="onKindTab"
    >
      <el-tab-pane v-for="item in assetLinks" :key="item.kind" :label="item.label" :name="item.kind" />
    </el-tabs>
    <div v-if="route.name === 'assets'" class="cartoon-toolbar">
      <el-select
        v-model="projectFilter"
        clearable
        filterable
        placeholder="按项目筛选"
        style="width: 240px"
      >
        <el-option v-for="item in projects" :key="item.id" :label="item.name" :value="item.id" />
      </el-select>
    </div>
    <el-empty v-if="!rows.length" :description="emptyText" />
    <el-table v-else :data="tableRows">
      <template v-for="(column, index) in page.columns" :key="column.prop">
        <el-table-column v-if="column.thumb" :label="column.label" width="88">
          <template #default="{ row }"><span @click.stop><AssetThumb :path="row[column.prop]" /></span></template>
        </el-table-column>
        <el-table-column v-else-if="column.prop === 'project_name' && route.name === 'assets'" :label="column.label" :width="column.width" :min-width="column.width ? undefined : 220" class-name="cartoon-clamp-col">
          <template #default="{ row }">
            <el-tooltip placement="top" :show-after="300" :disabled="!(row.projects || []).length" popper-class="cartoon-tip-pop">
              <template #content>
                <div v-for="item in row.projects || []" :key="item.asset_id || item.id">{{ item.name }}-{{ item.asset_name || row.name }}</div>
              </template>
              <button type="button" class="cartoon-project-lines" @click="openBind(row)">
                <span v-if="!(row.projects || []).length">未绑定</span>
                <span v-for="item in row.projects || []" :key="item.asset_id || item.id">{{ item.name }}-{{ item.asset_name || row.name }}</span>
              </button>
            </el-tooltip>
          </template>
        </el-table-column>
        <el-table-column v-else-if="column.prop === 'parent_name'" label="上级场景" :width="column.width || 108" class-name="cartoon-clamp-col">
          <template #default="{ row }">
            <el-tooltip :content="parentName(row)" placement="top" :show-after="300" :disabled="!parentName(row)" popper-class="cartoon-tip-pop">
              <span class="cartoon-clamp">{{ parentName(row) || '—' }}</span>
            </el-tooltip>
          </template>
        </el-table-column>
        <el-table-column v-else-if="column.prop === 'kind'" label="类型" width="110">
          <template #default="{ row }">{{ materialLabel(row.kind) }}</template>
        </el-table-column>
        <el-table-column v-else-if="column.prop === 'voice_key' && column.voicePicker" :label="column.label" min-width="180">
          <template #default="{ row }">
            <span>{{ voiceName(row.voice_key) }}</span>
            <el-button
              v-if="row.kind === 'character' && voiceLink(row)"
              link
              type="primary"
              @click="openVoiceEdit(row)"
            >选择</el-button>
          </template>
        </el-table-column>
        <el-table-column v-else-if="column.switch" :label="column.label" width="120">
          <template #default="{ row }">
            <el-switch :model-value="!!row.is_public" :before-change="() => onPublicSwitch(row)" />
          </template>
        </el-table-column>
        <el-table-column
          v-else
          :prop="column.prop"
          :label="column.label"
          :width="column.width"
          :min-width="column.minWidth"
          :fixed="index === 0 ? 'left' : undefined"
          :class-name="column.clamp ? 'cartoon-clamp-col' : undefined"
          :show-overflow-tooltip="column.clamp ? { popperClass: 'cartoon-tip-pop', showAfter: 300, placement: 'top' } : false"
        />
      </template>
      <el-table-column v-if="page.link" :label="route.name === 'assets' ? '操作' : '项目'" :width="route.name === 'assets' ? 160 : 140" :fixed="page.columns.length ? undefined : 'left'">
        <template #default="{ row }">
          <div v-if="route.name === 'assets'" class="cartoon-library-actions">
            <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
            <router-link v-if="row.projects?.length === 1" :to="`/projects/${row.projects[0].id}`">打开</router-link>
          </div>
          <template v-else>
            <router-link v-if="row.project_id || route.name === 'versions'" :to="`/projects/${row.project_id || row.id}`">打开</router-link>
            <router-link v-if="route.name === 'reviews'" :to="`/reviews/${row.id}`">记录</router-link>
          </template>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination
      v-if="route.name === 'assets' && rows.length"
      v-model:current-page="listPage"
      v-model:page-size="listPageSize"
      class="cartoon-pager cartoon-library-pager"
      :page-sizes="PAGE_SIZES"
      :total="rows.length"
      :layout="PAGER_LAYOUT"
      background
      @size-change="listPage = 1"
    />

    <el-drawer v-model="voiceEditOpen" title="选择音色" size="520px" append-to-body>
      <p class="form-callout">{{ voiceEditRow?.name || '人物' }} 的音色。</p>
      <CharacterVoiceField v-model="voiceEditKey" />
      <template #footer>
        <div class="cartoon-drawer-footer__actions">
          <el-button type="primary" :loading="voiceSaving" @click="saveVoice">保存</el-button>
        </div>
      </template>
    </el-drawer>

    <el-drawer v-model="drawerOpen" :title="editing ? '编辑资产' : '新增资产'" size="720px" append-to-body>
      <el-form label-position="top" class="cartoon-entry-form" @submit.prevent="saveShared">
        <el-form-item v-if="editing?.source !== 'asset'">
          <template #label>
            <span class="form-field-label">公共资产<FormTip text="只切换开关，不弹出绑定。开启后，各项目不能删除这条资产本身。项目里点删除，只解除该项目的引用，资产页的项目列会去掉这个项目。" /></span>
          </template>
          <div class="cartoon-public-switch">
            <el-switch v-model="shared.isPublic" />
            <span>{{ shared.isPublic ? '开启后，项目里只能解除引用' : '关闭后，项目里可以删除这条资产' }}</span>
          </div>
        </el-form-item>
        <AssetEntryFields
          :form="shared"
          :kinds="registerKinds"
          :scene-types="sceneTypes"
          :prop-categories="propCategories"
          :project-id="editing?.source === 'asset' ? editingProject.projectId : 'library'"
          :parent-options="sceneOptions"
          :show-character-id="editing?.source === 'asset' && shared.kind === 'character'"
        />
        <el-form-item v-if="visualKind" class="is-wide" label="RefMod 图集">
          <RefModPacks
            v-if="editingProject"
            :ref="el => { galleryEditor = el }"
            variant="editor"
            :project-id="editingProject.projectId"
            :asset-id="editingProject.assetId"
            :asset-name="shared.name"
            :asset-kind="shared.kind"
          />
          <LibraryGallery v-else v-model="shared.gallery" :unlimited="shared.kind === 'scene'" />
        </el-form-item>
        <p v-if="!editingProject" class="form-callout">参考图和俯视图保存在资产库。俯视图不进入图集。图集在登记时先写在资产库，绑定到项目时写入该项目的 RefMod。场景图集不限张数。项目在列表的项目列里多选。</p>
      </el-form>
      <template #footer>
        <div class="cartoon-drawer-footer__actions">
          <el-button type="primary" :loading="saving" @click="saveShared">{{ editing ? '保存' : '登记' }}</el-button>
        </div>
      </template>
    </el-drawer>

    <el-dialog
      v-model="bindOpen"
      title="挂到项目"
      width="640px"
      append-to-body
      :close-on-click-modal="false"
      @closed="onBindClosed"
    >
      <p class="form-callout">每个项目单独写名称。这个名称只属于对应项目，不改资产库里的原名。</p>
      <div v-for="(item, index) in bindLinks" :key="item.projectId" class="cartoon-bind-row">
        <span>{{ projectTitle(item.projectId) }}</span>
        <el-input v-model="item.name" placeholder="这个项目里的名称" />
        <el-button link type="danger" @click="bindLinks.splice(index, 1)">移除</el-button>
      </div>
      <el-select v-model="bindAddId" filterable placeholder="添加项目" style="width: 100%" @change="addBindProject">
        <el-option
          v-for="item in projects"
          :key="item.id"
          :label="item.name"
          :value="item.id"
          :disabled="bindLinks.some(row => row.projectId === item.id)"
        />
      </el-select>
      <template #footer>
        <el-button @click="bindOpen = false">取消</el-button>
        <el-button type="primary" :loading="binding" @click="confirmBind">保存</el-button>
      </template>
    </el-dialog>
  </PageShell>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import PageShell from '../components/PageShell.vue';
import AssetThumb from '../components/AssetThumb.vue';
import CharacterVoiceField from '../components/CharacterVoiceField.vue';
import FormTip from '../components/common/FormTip.vue';
import AssetEntryFields from '../components/workbench/AssetEntryFields.vue';
import LibraryGallery from '../components/LibraryGallery.vue';
import RefModPacks from '../components/RefModPacks.vue';
import { useRegionLoad } from '../lib/useRegionLoad.js';
import { request } from '../services/apiConfig.js';
import { DEFAULT_PAGE_SIZE, PAGE_SIZES, PAGER_LAYOUT } from '../lib/pager.js';

const route = useRoute();
const router = useRouter();
const rows = ref([]);
const listPage = ref(1);
const listPageSize = ref(DEFAULT_PAGE_SIZE);
const tableRows = computed(() => {
  if (route.name !== 'assets') return rows.value;
  const start = (listPage.value - 1) * listPageSize.value;
  return rows.value.slice(start, start + listPageSize.value);
});
const projects = ref([]);
const projectFilter = ref(null);
const drawerOpen = ref(false);
const saving = ref(false);
const binding = ref(false);
const bindOpen = ref(false);
const bindRow = ref(null);
const bindLinks = ref([]);
const bindAddId = ref(null);
const sceneOptions = ref([]);
const sceneTypes = [ '室内', '室外', '城市', '自然', '古风', '品牌' ];
const propCategories = [ '服饰', '器物', '食物', '文书', '交通', '其他' ];
const registerKinds = [
  { label: '角色', value: 'character' },
  { label: '场景', value: 'scene' },
  { label: '道具', value: 'prop' },
  { label: '配音', value: 'voice' },
  { label: '品牌', value: 'brand' },
];
const voiceCatalog = ref([]);
const voiceEditOpen = ref(false);
const voiceEditRow = ref(null);
const voiceEditKey = ref('');
const voiceSaving = ref(false);
function blankShared(kind = 'character') {
  return {
    name: '',
    kind,
    description: '',
    reference_path: '',
    voice_key: '',
    speech_rate: '',
    emotion: '',
    consistency_note: '',
    scene_type: '',
    front_path: '',
    side_path: '',
    back_path: '',
    expression_note: '',
    costume_note: '',
    lora_ref: '',
    angle_paths: '',
    prop_category: '',
    voice_lang: '',
    speaker_name: '',
    parent_asset_id: null,
    overhead_note: '',
    overhead_path: '',
    grid_camera_note: '',
    character_id: '',
    gallery: [],
    isPublic: kind === 'character' || kind === 'scene',
  };
}
const editing = ref(null);
const galleryEditor = ref(null);
const editingProject = computed(() => {
  const row = editing.value;
  if (!row?.projectId || !row?.assetId) return null;
  return { projectId: row.projectId, assetId: row.assetId };
});
const shared = reactive(blankShared());
const visualKind = computed(() => [ 'character', 'scene', 'prop' ].includes(shared.kind));
const assetLinks = [
  { kind: 'characters', label: '角色' },
  { kind: 'scenes', label: '场景' },
  { kind: 'props', label: '道具' },
  { kind: 'voices', label: '配音' },
  { kind: 'materials', label: '素材' },
  { kind: 'brands', label: '品牌' },
];
const titles = {
  characters: '角色',
  scenes: '场景',
  props: '道具',
  voices: '配音',
  materials: '素材',
  brands: '品牌',
};
function assetColumns(kind) {
  const shared = { prop: 'is_public', label: '公共资产', switch: true };
  const project = { prop: 'project_name', label: '项目' };
  const name = { prop: 'name', label: '名称' };
  if (kind === 'scenes') {
    return [
      name,
      { ...project, width: 128 },
      { prop: 'reference_path', label: '母镜头', thumb: true },
      { prop: 'overhead_path', label: '俯视图', thumb: true },
      { prop: 'scene_type', label: '场景类型', width: 96 },
      { prop: 'parent_name', label: '上级场景', width: 108 },
      { prop: 'description', label: '母镜头提示词', minWidth: 220, clamp: true },
      { prop: 'consistency_note', label: '设定说明', minWidth: 300, clamp: true },
      { prop: 'grid_camera_note', label: '九宫格提示词', minWidth: 240, clamp: true },
      { prop: 'overhead_note', label: '俯视图说明', minWidth: 300, clamp: true },
      shared,
    ];
  }
  if (kind === 'props') {
    return [ name, project, { prop: 'reference_path', label: '参考图', thumb: true }, { prop: 'prop_category', label: '道具分类' }, shared ];
  }
  if (kind === 'voices') {
    return [ name, project, { prop: 'voice_key', label: '音色标识' }, { prop: 'voice_lang', label: '语种' }, { prop: 'speaker_name', label: '发音人' }, shared ];
  }
  if (kind === 'materials') {
    return [ name, { prop: 'kind', label: '类型' }, project, { prop: 'reference_path', label: '文件' }, shared ];
  }
  if (kind === 'brands') {
    return [ name, project, { prop: 'description', label: '描述' }, shared ];
  }
  return [
    name,
    project,
    { prop: 'reference_path', label: '参考图', thumb: true },
    { prop: 'voice_key', label: '音色', voicePicker: true },
    { prop: 'character_id', label: '人物编号' },
    shared,
  ];
}
function materialLabel(kind) {
  return {
    bgm: '背景音乐',
    sfx: '音效',
    subtitle_style: '字幕样式',
    transition: '转场',
    character: '角色',
    scene: '场景',
    prop: '道具',
    voice: '配音',
    brand: '品牌',
  }[kind] || kind || '';
}
function parentName(row) {
  if (!row?.parent_asset_id) return '';
  const hit = rows.value.find(item => item.source === 'library' && item.id === row.parent_asset_id)
    || rows.value.find(item => item.id === row.parent_asset_id);
  return hit?.name || '';
}
const kindByRoute = {
  characters: 'character',
  scenes: 'scene',
  props: 'prop',
  voices: 'voice',
  brands: 'brand',
};
const page = computed(() => {
  if (route.name === 'assets') {
    return {
      title: titles[route.params.kind] || '资产',
      hint: '按分类查看资产，也可以在这里新增。项目列写成「项目-这个项目里的名称」，一行一个项目。挂到项目时要另写名称，这个名称只属于那个项目。',
      api: `/library/assets/${route.params.kind}`,
      link: true,
      columns: assetColumns(route.params.kind),
    };
  }
  if (route.name === 'batches') {
    return {
      title: '批量',
      hint: '各项目的选题批次。推进仍在项目里进行。',
      api: '/library/batches',
      link: true,
      columns: [
        { prop: 'project_name', label: '项目' },
        { prop: 'status', label: '状态' },
        { prop: 'success_count', label: '成功' },
        { prop: 'failed_count', label: '失败' },
      ],
    };
  }
  if (route.name === 'reviews') {
    return {
      title: '审核',
      hint: '通过和驳回记录。处理仍回到对应项目。',
      api: '/library/reviews',
      link: true,
      columns: [
        { prop: 'project_name', label: '项目' },
        { prop: 'decision', label: '结果' },
        { prop: 'node', label: '节点' },
        { prop: 'note', label: '原因' },
      ],
    };
  }
  if (route.name === 'versions') {
    return {
      title: '版本',
      hint: '每个视频项目钉扎的故事包版本。旧项目保持未钉扎。',
      api: '/library/versions',
      link: true,
      columns: [
        { prop: 'name', label: '项目' },
        { prop: 'content_type', label: '类型' },
        { prop: 'pin_mode', label: '钉扎' },
        { prop: 'package_version', label: '版本' },
        { prop: 'stage_summary', label: '成片阶段' },
      ],
    };
  }
  return {
    title: '导出',
    hint: '已有成片工程，以及只登记、不重新编码的导出规格。',
    api: '/library/exports',
    link: true,
    columns: [
      { prop: 'project_name', label: '项目' },
      { prop: 'title', label: '成片' },
      { prop: 'status', label: '状态' },
      { prop: 'width', label: '宽' },
      { prop: 'height', label: '高' },
    ],
  };
});
const emptyText = computed(() => (
  route.name === 'assets' && projectFilter.value ? '这个项目下还没有资产' : '还没有记录'
));
function onBindClosed() {
  bindRow.value = null;
}
async function ensureProjects() {
  if (projects.value.length) return projects.value;
  projects.value = await request('/projects') || [];
  return projects.value;
}
async function openBind(row) {
  try {
    await ensureProjects();
  } catch (err) {
    ElMessage.error(err.message);
    return;
  }
  if (!projects.value.length) {
    ElMessage.warning('还没有可绑定的项目');
    return;
  }
  bindRow.value = row;
  bindLinks.value = (row.projects || []).map(item => ({
    projectId: item.id,
    name: item.asset_name || row.name || '',
  }));
  bindAddId.value = null;
  bindOpen.value = true;
}
function projectTitle(id) {
  return projects.value.find(item => item.id === id)?.name || `项目 ${id}`;
}
function addBindProject(id) {
  if (!id || bindLinks.value.some(item => item.projectId === id)) {
    bindAddId.value = null;
    return;
  }
  bindLinks.value.push({ projectId: id, name: '' });
  bindAddId.value = null;
}
async function confirmBind() {
  const row = bindRow.value;
  if (!row) return;
  if (bindLinks.value.some(item => !String(item.name || '').trim())) {
    ElMessage.warning('每个项目都要写这个项目里的名称');
    return;
  }
  binding.value = true;
  try {
    const url = row.source === 'library'
      ? `/library/shared/${row.id}/projects`
      : `/library/assets/${row.id}/projects`;
    await request(url, {
      method: 'post',
      data: {
        links: bindLinks.value.map(item => ({ project_id: item.projectId, name: String(item.name).trim() })),
      },
    });
    bindOpen.value = false;
    ElMessage.success('项目绑定已更新');
    await load();
  } catch (err) {
    ElMessage.error(err.message || '没有绑定');
  } finally {
    binding.value = false;
  }
}
function voiceLink(row) {
  const linked = row?.projects || [];
  return linked.length === 1 ? linked[0] : null;
}
function voiceName(key) {
  if (!key) return '—';
  const item = voiceCatalog.value.find(row => row.voice_key === key);
  if (!item) return '已选音色';
  return item.folder ? `${item.folder} / ${item.name}` : item.name;
}
function openVoiceEdit(row) {
  const link = voiceLink(row);
  if (!link) return;
  voiceEditRow.value = { ...row, project_id: link.id, asset_id: link.asset_id };
  voiceEditKey.value = row.voice_key || '';
  voiceEditOpen.value = true;
}
async function saveVoice() {
  const row = voiceEditRow.value;
  if (!row?.project_id || !(row.asset_id || row.id)) return;
  voiceSaving.value = true;
  try {
    await request(`/projects/${row.project_id}/assets/${row.asset_id || row.id}`, {
      method: 'put',
      data: {
        name: row.name,
        kind: row.kind || 'character',
        description: row.description || '',
        reference_path: row.reference_path || '',
        character_id: row.character_id || '',
        voice_key: voiceEditKey.value || '',
        speech_rate: row.speech_rate || '',
        emotion: row.emotion || '',
        consistency_note: row.consistency_note || '',
        scene_type: row.scene_type || '',
        front_path: row.front_path || '',
        side_path: row.side_path || '',
        back_path: row.back_path || '',
        expression_note: row.expression_note || '',
        costume_note: row.costume_note || '',
        lora_ref: row.lora_ref || '',
        angle_paths: row.angle_paths || '',
        prop_category: row.prop_category || '',
        voice_lang: row.voice_lang || '',
        speaker_name: row.speaker_name || '',
      },
    });
    voiceEditOpen.value = false;
    ElMessage.success('音色已保存');
    await load();
  } catch (err) {
    ElMessage.error(err.message || '音色没有保存');
  } finally {
    voiceSaving.value = false;
  }
}
function defaultKind() {
  return kindByRoute[route.params.kind] || 'character';
}
async function loadSceneOptions(row) {
  try {
    if (row?.source === 'asset' && row.project_id) {
      const data = await request(`/projects/${row.project_id}`);
      sceneOptions.value = (data?.assets || [])
        .filter(item => item.kind === 'scene' && item.id !== row.id)
        .map(item => ({ id: item.id, name: item.name }));
      return;
    }
    const selfId = row?.source === 'library' ? row.id : editing.value?.libraryId;
    const list = await request('/library/assets/scenes') || [];
    sceneOptions.value = list
      .filter(item => item.source === 'library' && item.id !== selfId)
      .map(item => ({ id: item.id, name: item.name }));
  } catch (err) {
    sceneOptions.value = [];
    ElMessage.error(err.message || '场景列表没有打开');
  }
}
function onKindTab(kind) {
  if (!kind || kind === route.params.kind) return;
  router.push(`/assets/${kind}`);
}
function openRegister() {
  const kind = defaultKind();
  editing.value = null;
  galleryEditor.value = null;
  Object.assign(shared, blankShared(kind));
  drawerOpen.value = true;
  if (kind === 'scene') loadSceneOptions();
}
function openEdit(row) {
  const project = row.source === 'asset'
    ? { projectId: row.project_id, assetId: row.id }
    : ((row.projects || []).length === 1
      ? { projectId: row.projects[0].id, assetId: row.projects[0].asset_id }
      : null);
  editing.value = {
    source: row.source,
    libraryId: row.source === 'library' ? row.id : null,
    projectId: project?.projectId || null,
    assetId: project?.assetId || null,
  };
  galleryEditor.value = null;
  Object.assign(shared, blankShared(row.kind || defaultKind()), {
    name: row.name || '',
    kind: row.kind || defaultKind(),
    description: row.description || '',
    reference_path: row.reference_path || '',
    voice_key: row.voice_key || '',
    speech_rate: row.speech_rate || '',
    emotion: row.emotion || '',
    consistency_note: row.consistency_note || '',
    scene_type: row.scene_type || '',
    front_path: row.front_path || '',
    side_path: row.side_path || '',
    back_path: row.back_path || '',
    expression_note: row.expression_note || '',
    costume_note: row.costume_note || '',
    lora_ref: row.lora_ref || '',
    angle_paths: row.angle_paths || '',
    prop_category: row.prop_category || '',
    voice_lang: row.voice_lang || '',
    speaker_name: row.speaker_name || '',
    parent_asset_id: row.parent_asset_id || null,
    overhead_note: row.overhead_note || '',
    overhead_path: row.overhead_path || '',
    grid_camera_note: row.grid_camera_note || '',
    character_id: row.character_id || '',
    gallery: Array.isArray(row.gallery) ? row.gallery.map(item => ({ path: item.path, note: item.note || '' })) : [],
    isPublic: row.is_public !== false,
  });
  drawerOpen.value = true;
  if (shared.kind === 'scene') loadSceneOptions(row);
}
watch(() => shared.kind, kind => {
  if (!drawerOpen.value || kind !== 'scene') return;
  const current = editing.value;
  if (current?.source === 'asset') {
    loadSceneOptions({ source: 'asset', project_id: current.projectId, id: current.assetId });
    return;
  }
  loadSceneOptions(current?.libraryId ? { source: 'library', id: current.libraryId } : null);
});
async function onPublicSwitch(row) {
  const next = !row.is_public;
  try {
    if (row.source === 'library') {
      await request(`/library/shared/${row.id}/visibility`, { method: 'post', data: { public: next } });
    } else {
      await request(`/library/assets/${row.id}/visibility`, { method: 'post', data: { public: next } });
    }
    ElMessage.success(next ? '已开启公共资产，项目里只能解除引用' : '已关闭公共资产');
    await load();
  } catch (err) {
    ElMessage.error(err.message);
  }
  return false;
}
function sharedPayload(name) {
  return {
    ...shared,
    name,
    public: shared.isPublic,
    gallery: visualKind.value && !editingProject.value ? shared.gallery : undefined,
  };
}
async function saveShared() {
  const name = String(shared.name || '').trim();
  if (!name) {
    ElMessage.warning('需要资产名称');
    return;
  }
  saving.value = true;
  try {
    const current = editing.value;
    if (!current) {
      const row = await request('/library/shared', { method: 'post', data: sharedPayload(name) });
      ElMessage.success(row?.id ? `已登记，编号 ${row.id}` : '已登记');
    } else if (current.libraryId) {
      await request(`/library/shared/${current.libraryId}`, { method: 'put', data: sharedPayload(name) });
      if (editingProject.value) await galleryEditor.value?.flush?.(editingProject.value.assetId);
      ElMessage.success('资产已保存');
    } else if (editingProject.value) {
      await request(`/projects/${editingProject.value.projectId}/assets/${editingProject.value.assetId}`, {
        method: 'put',
        data: sharedPayload(name),
      });
      await galleryEditor.value?.flush?.(editingProject.value.assetId);
      ElMessage.success('资产已保存');
    }
    Object.assign(shared, blankShared(shared.kind));
    editing.value = null;
    drawerOpen.value = false;
    await load();
  } catch (err) {
    ElMessage.error(err.message || '没有保存');
  } finally {
    saving.value = false;
  }
}
const { loading, run } = useRegionLoad({ immediate: true });
async function load() {
  await run(async () => {
    try {
      if (route.name === 'assets') {
        try {
          projects.value = await request('/projects') || [];
        } catch (err) {
          projects.value = [];
          ElMessage.error(err.message);
        }
        try {
          const voices = await request('/voice-library');
          voiceCatalog.value = voices?.rows || [];
        } catch (err) {
          voiceCatalog.value = [];
          ElMessage.error(err.message || '音色库没有打开');
        }
      }
      const projectId = route.name === 'assets' ? (Number(projectFilter.value) || null) : null;
      rows.value = await request(page.value.api, { params: projectId ? { project_id: projectId } : {} }) || [];
    } catch (err) {
      rows.value = [];
      ElMessage.error(err.message);
    }
  });
}
watch(() => route.fullPath, () => {
  listPage.value = 1;
  load();
}, { immediate: true });
watch(projectFilter, () => {
  if (route.name === 'assets') {
    listPage.value = 1;
    load();
  }
});
watch(rows, list => {
  const pages = Math.max(1, Math.ceil(list.length / listPageSize.value) || 1);
  if (listPage.value > pages) listPage.value = pages;
});
</script>

<style scoped>
.cartoon-public-switch {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 32px;
  color: var(--cartoon-color-muted);
  font-size: 13px;
}
.cartoon-library-pager {
  flex: none;
  margin-top: 12px;
  justify-content: flex-end;
}
.cartoon-library-tabs :deep(.el-tabs__header) { margin-bottom: 12px; }
.cartoon-library-tabs :deep(.el-tabs__content) { display: none; }
.cartoon-library-actions { display: flex; gap: 8px; align-items: center; }
.cartoon-library-actions a { color: var(--el-color-primary); }
.cartoon-project-lines {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  width: 100%;
  min-width: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--el-color-primary);
  cursor: pointer;
  text-align: left;
}
.cartoon-project-lines span,
.cartoon-clamp {
  display: block;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
:deep(.cartoon-clamp-col .cell) {
  white-space: nowrap;
  word-break: normal;
}
.cartoon-bind-row {
  display: grid;
  grid-template-columns: 140px minmax(0, 1fr) auto;
  gap: 8px;
  align-items: center;
  margin-bottom: 8px;
}
</style>
