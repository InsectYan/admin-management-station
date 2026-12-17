<template>
  <PageShell :title="page.title" :loading="loading">
    <template v-if="route.name === 'assets'" #extra>
      <el-button type="primary" @click="openRegister">新增资产</el-button>
    </template>
    <p class="form-callout">{{ page.hint }}</p>
    <p v-if="route.name === 'assets'" class="cartoon-module__hint">
      <router-link v-for="item in assetLinks" :key="item.kind" :to="`/assets/${item.kind}`">{{ item.label }}</router-link>
    </p>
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
    <el-table v-else :data="rows">
      <template v-for="(column, index) in page.columns" :key="column.prop">
        <el-table-column v-if="column.prop === 'reference_path'" label="参考图" width="88">
          <template #default="{ row }"><span @click.stop><AssetThumb :path="row.reference_path" /></span></template>
        </el-table-column>
        <el-table-column v-else-if="column.prop === 'voice_key'" label="音色" min-width="180">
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
        <el-table-column v-else-if="column.prop === 'project_name'" :label="column.label" min-width="180">
          <template #default="{ row }">
            <el-button v-if="route.name === 'assets'" link type="primary" @click="openBind(row)">
              {{ row.project_name || '未绑定' }}
            </el-button>
            <span v-else>{{ row.project_name }}</span>
          </template>
        </el-table-column>
        <el-table-column
          v-else
          :prop="column.prop"
          :label="column.label"
          :fixed="index === 0 ? 'left' : undefined"
        />
      </template>
      <el-table-column v-if="page.link" :label="route.name === 'assets' ? '打开' : '项目'" width="140" :fixed="page.columns.length ? undefined : 'left'">
        <template #default="{ row }">
          <router-link v-if="route.name === 'assets' && row.projects?.length === 1" :to="`/projects/${row.projects[0].id}`">打开</router-link>
          <router-link v-else-if="route.name !== 'assets' && (row.project_id || route.name === 'versions')" :to="`/projects/${row.project_id || row.id}`">打开</router-link>
          <router-link v-if="route.name === 'reviews'" :to="`/reviews/${row.id}`">记录</router-link>
        </template>
      </el-table-column>
    </el-table>

    <el-drawer v-model="voiceEditOpen" title="选择音色" size="520px" append-to-body>
      <p class="form-callout">{{ voiceEditRow?.name || '人物' }} 的音色。</p>
      <CharacterVoiceField v-model="voiceEditKey" />
      <template #footer>
        <div class="cartoon-drawer-footer__actions">
          <el-button type="primary" :loading="voiceSaving" @click="saveVoice">保存</el-button>
        </div>
      </template>
    </el-drawer>

    <el-drawer v-model="drawerOpen" title="新增资产" size="720px" append-to-body>
      <el-form label-position="top" class="cartoon-entry-form" @submit.prevent="createShared">
        <el-form-item>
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
          project-id="library"
          :parent-options="sceneOptions"
        />
        <p class="form-callout">参考图保存在资产库。图集在绑定到项目后，到对应项目的资产里维护。项目在列表的项目列里多选。</p>
      </el-form>
      <template #footer>
        <div class="cartoon-drawer-footer__actions">
          <el-button type="primary" :loading="saving" @click="createShared">登记</el-button>
        </div>
      </template>
    </el-drawer>

    <el-dialog
      v-model="bindOpen"
      title="绑定项目"
      width="480px"
      append-to-body
      :close-on-click-modal="false"
      @closed="onBindClosed"
    >
      <el-form label-position="top">
        <el-form-item>
          <template #label>
            <span class="form-field-label">项目<FormTip text="可以多选。勾选后，这条资产会自动出现在对应项目的资产列表里。取消勾选只解除该项目的引用。" /></span>
          </template>
          <el-select v-model="bindProjectIds" multiple filterable placeholder="选择项目" style="width: 100%">
            <el-option v-for="item in projects" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="bindOpen = false">取消</el-button>
        <el-button type="primary" :loading="binding" @click="confirmBind">保存</el-button>
      </template>
    </el-dialog>
  </PageShell>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { ElMessage } from 'element-plus';
import PageShell from '../components/PageShell.vue';
import AssetThumb from '../components/AssetThumb.vue';
import CharacterVoiceField from '../components/CharacterVoiceField.vue';
import FormTip from '../components/common/FormTip.vue';
import AssetEntryFields from '../components/workbench/AssetEntryFields.vue';
import { useRegionLoad } from '../lib/useRegionLoad.js';
import { request } from '../services/apiConfig.js';

const route = useRoute();
const rows = ref([]);
const projects = ref([]);
const projectFilter = ref(null);
const drawerOpen = ref(false);
const saving = ref(false);
const binding = ref(false);
const bindOpen = ref(false);
const bindRow = ref(null);
const bindProjectIds = ref([]);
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
    grid_camera_note: '',
    isPublic: kind === 'character' || kind === 'scene',
  };
}
const shared = reactive(blankShared());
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
      hint: '按分类查看资产，也可以在这里新增。点项目列绑定到一个或多个项目，绑定后会出现在对应项目的资产列表。公共资产只有开关：开启后，项目里点删除只解除该项目的引用。',
      api: `/library/assets/${route.params.kind}`,
      link: true,
      columns: [
        { prop: 'name', label: '名称' },
        { prop: 'project_name', label: '项目' },
        { prop: 'reference_path', label: '参考图' },
        { prop: 'voice_key', label: '音色' },
        { prop: 'prop_category', label: '道具分类' },
        { prop: 'voice_lang', label: '语种' },
        { prop: 'speaker_name', label: '发音人' },
        { prop: 'angle_paths', label: '多角度' },
        { prop: 'is_public', label: '公共资产', switch: true },
      ],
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
  bindProjectIds.value = (row.projects || []).map(item => item.id);
  bindOpen.value = true;
}
async function confirmBind() {
  const row = bindRow.value;
  if (!row) return;
  binding.value = true;
  try {
    const url = row.source === 'library'
      ? `/library/shared/${row.id}/projects`
      : `/library/assets/${row.id}/projects`;
    await request(url, { method: 'post', data: { project_ids: bindProjectIds.value } });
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
async function loadSceneOptions() {
  try {
    const list = await request('/library/assets/scenes') || [];
    sceneOptions.value = list
      .filter(item => item.source === 'library')
      .map(item => ({ id: item.id, name: item.name }));
  } catch (err) {
    sceneOptions.value = [];
    ElMessage.error(err.message || '场景列表没有打开');
  }
}
function openRegister() {
  const kind = defaultKind();
  Object.assign(shared, blankShared(kind));
  drawerOpen.value = true;
  if (kind === 'scene') loadSceneOptions();
}
watch(() => shared.kind, kind => {
  if (drawerOpen.value && kind === 'scene') loadSceneOptions();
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
async function createShared() {
  const name = String(shared.name || '').trim();
  if (!name) {
    ElMessage.warning('需要资产名称');
    return;
  }
  saving.value = true;
  try {
    const row = await request('/library/shared', {
      method: 'post',
      data: {
        ...shared,
        name,
        public: shared.isPublic,
      },
    });
    Object.assign(shared, blankShared(shared.kind));
    drawerOpen.value = false;
    ElMessage.success(row?.id ? `已登记，编号 ${row.id}` : '已登记');
    await load();
  } catch (err) {
    ElMessage.error(err.message);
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
  load();
}, { immediate: true });
watch(projectFilter, () => {
  if (route.name === 'assets') load();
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
</style>
