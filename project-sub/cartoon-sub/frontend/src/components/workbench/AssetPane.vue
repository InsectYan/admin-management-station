<script setup>
import { computed, inject, ref } from 'vue';
import { canMake } from '../../lib/appAccess.js';
import RefModPacks from '../RefModPacks.vue';
import AssetThumb from '../AssetThumb.vue';
import AssetEntryFields from './AssetEntryFields.vue';
import RegionLoad from '../RegionLoad.vue';
const api = inject('cartoonWorkbench');
const pane = ref('character');
const kindTabs = [
  { name: 'character', label: '角色' },
  { name: 'scene', label: '场景' },
  { name: 'prop', label: '道具' },
  { name: 'voice', label: '配音' },
  { name: 'material', label: '素材' },
  { name: 'brand', label: '品牌' },
];
const materialKinds = [ 'bgm', 'sfx', 'subtitle_style', 'transition' ];
const assetKinds = [
  { label: '角色', value: 'character' },
  { label: '场景', value: 'scene' },
  { label: '道具', value: 'prop' },
  { label: '配音', value: 'voice' },
  { label: '背景音乐', value: 'bgm' },
  { label: '音效', value: 'sfx' },
  { label: '字幕样式', value: 'subtitle_style' },
  { label: '转场', value: 'transition' },
  { label: '品牌', value: 'brand' },
];
const shownAssets = computed(() => {
  const rows = api.assets || [];
  if (pane.value === 'material') return rows.filter(row => materialKinds.includes(row.kind));
  return rows.filter(row => row.kind === pane.value);
});
function materialLabel(kind) {
  return assetKinds.find(item => item.value === kind)?.label || kind || '';
}
function openCreate() {
  api.openAssetCreate();
  api.assetForm.kind = pane.value === 'material' ? 'bgm' : pane.value;
}
const sceneParents = computed(() => (api.assets || [])
  .filter(item => item.kind === 'scene' && item.id !== api.editingAssetId)
  .map(item => ({ id: item.id, name: item.name })));
function parentName(row) {
  const hit = (api.assets || []).find(item => item.id === row.parent_asset_id);
  return hit?.name || '';
}
</script>

<template>
<section class="cartoon-module cartoon-asset-page">
        <div class="cartoon-asset-head">
          <h3 class="cartoon-module__title">资产</h3>
          <div class="cartoon-asset-head__actions">
            <el-button-group>
              <el-button type="primary" plain @click="api.startAssetProfiles">生成资产描述</el-button>
              <el-button type="danger" plain :disabled="!api.profilesLive" @click="api.stopAssetProfiles">停止</el-button>
            </el-button-group>
            <el-button-group>
              <el-button type="primary" plain :disabled="!api.scriptImport" @click="api.openAssetGenerate(false)">自动生成</el-button>
              <el-button type="primary" plain :disabled="!api.scriptImport" @click="api.openAssetGenerate(true)">重置</el-button>
              <el-button type="danger" plain :disabled="!api.assetsLive" @click="api.stopAssetPictures">停止</el-button>
            </el-button-group>
            <el-button type="primary" @click="openCreate">新增</el-button>
            <el-button type="danger" plain :disabled="!api.assets.length" @click="api.clearAssets">一键清除</el-button>
          </div>
        </div>
        <p class="form-callout">改名称、说明、图片、图集和音色，都点「编辑」。自动生成会补人物正面图，并把面部特写和三视图写入 RefMod，这两张是最少需要的。三视图是 16:9 设定图：左侧大幅面部特写，右侧正面、侧面、背面全身。男女都按同一套外形细稿写。场景写出母镜头提示词、九宫格提示词和俯视图说明，母镜头出一张全景，画面里禁止人物出现。场景图集不限张数。绑定镜头和生成视频时，场景默认只勾母镜头，图集里的其他图可以再勾。公共资产在这里点删除，只解除本项目的引用。</p>
        <el-tabs v-model="pane" class="cartoon-asset-kind-tabs">
          <el-tab-pane v-for="tab in kindTabs" :key="tab.name" :label="tab.label" :name="tab.name" />
          <el-tab-pane label="镜头绑定" name="bind" />
        </el-tabs>
        <div v-if="pane !== 'bind'" class="cartoon-asset-kind-body">
        <el-empty v-if="!shownAssets.length" description="这个分类还没有资产" />
        <el-table v-else :data="shownAssets" size="small" class="cartoon-asset-table">
          <el-table-column v-if="pane === 'material'" label="类型" width="110">
            <template #default="{ row }">{{ materialLabel(row.kind) }}</template>
          </el-table-column>
          <el-table-column label="名称" prop="name" width="160" show-overflow-tooltip class-name="cartoon-clamp-col" />
          <el-table-column :label="pane === 'scene' ? '母镜头提示词' : '描述'" prop="description" min-width="220" show-overflow-tooltip class-name="cartoon-clamp-col" />
          <el-table-column v-if="pane === 'character'" label="一致性备注" prop="consistency_note" min-width="220" show-overflow-tooltip class-name="cartoon-clamp-col" />
          <el-table-column v-if="pane === 'scene'" label="设定说明" prop="consistency_note" min-width="300" show-overflow-tooltip class-name="cartoon-clamp-col" />
          <el-table-column v-if="pane === 'scene'" label="九宫格提示词" prop="grid_camera_note" min-width="240" show-overflow-tooltip class-name="cartoon-clamp-col" />
          <el-table-column v-if="pane === 'character'" label="人物编号" prop="character_id" width="140" show-overflow-tooltip class-name="cartoon-clamp-col" />
          <el-table-column v-if="pane === 'scene'" label="场景类型" prop="scene_type" width="120" show-overflow-tooltip class-name="cartoon-clamp-col" />
          <el-table-column v-if="pane === 'scene'" label="上级场景" width="108" show-overflow-tooltip class-name="cartoon-clamp-col">
            <template #default="{ row }">{{ parentName(row) || '—' }}</template>
          </el-table-column>
          <el-table-column v-if="pane === 'scene'" label="俯视图说明" prop="overhead_note" min-width="300" show-overflow-tooltip class-name="cartoon-clamp-col" />
          <el-table-column v-if="pane === 'prop'" label="道具分类" prop="prop_category" width="120" show-overflow-tooltip class-name="cartoon-clamp-col" />
          <el-table-column v-if="pane === 'voice'" label="音色标识" prop="voice_key" width="140" show-overflow-tooltip class-name="cartoon-clamp-col" />
          <el-table-column v-if="pane === 'voice'" label="语种" prop="voice_lang" width="100" show-overflow-tooltip class-name="cartoon-clamp-col" />
          <el-table-column v-if="pane === 'voice'" label="发音人" prop="speaker_name" width="120" show-overflow-tooltip class-name="cartoon-clamp-col" />
          <el-table-column v-if="pane === 'character'" label="参考图" width="88">
            <template #default="{ row }"><AssetThumb :path="row.reference_path" /></template>
          </el-table-column>
          <el-table-column v-if="pane === 'character'" label="音色" min-width="160" show-overflow-tooltip>
            <template #default="{ row }">{{ api.voiceLabel(row.voice_key) }}</template>
          </el-table-column>
          <el-table-column v-if="pane === 'scene'" label="母镜头" width="88">
            <template #default="{ row }"><AssetThumb :path="row.reference_path" /></template>
          </el-table-column>
          <el-table-column v-if="pane === 'scene'" label="俯视图" width="88">
            <template #default="{ row }"><AssetThumb :path="row.overhead_path" /></template>
          </el-table-column>
          <el-table-column v-if="pane === 'prop'" label="参考图" width="88">
            <template #default="{ row }"><AssetThumb :path="row.reference_path" /></template>
          </el-table-column>
          <el-table-column v-if="pane === 'material'" label="文件" min-width="180" show-overflow-tooltip>
            <template #default="{ row }">{{ row.reference_path || '—' }}</template>
          </el-table-column>
          <el-table-column label="状态" width="90">
            <template #default="{ row }">{{ row.disabled ? '已停用' : '使用中' }}</template>
          </el-table-column>
          <el-table-column label="操作" width="160" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" @click.stop="api.openAssetEdit(row)">编辑</el-button>
              <el-button v-if="!row.disabled" link type="danger" @click.stop="api.disableAsset(row)">停用</el-button>
              <el-button link type="danger" @click.stop="api.removeAsset(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        <p v-if="api.staleShots.length" class="cartoon-module__hint is-warning">资产已更新，这些镜头已经出过画面，不会自动重跑：{{ api.staleShots.map(item => item.shot_code || item.id).join('、') }}</p>
        </div>
        <div v-else class="cartoon-asset-kind-body">
        <div class="cartoon-toolbar">
          <el-input v-model="api.sharedAssetId" placeholder="共享资产编号" style="width: 180px" />
          <el-button @click="api.linkShared">引用共享资产</el-button>
          <el-button @click="api.matchAssets">同名匹配</el-button>
          <el-button @click="api.suggestAssets">请技能建议</el-button>
          <el-button type="primary" :disabled="!api.assetSuggestions.length" @click="api.applyAssets">写入绑定</el-button>
        </div>
        <el-table :data="api.bindingRows" size="small">
          <el-table-column prop="shot_code" label="镜头" width="120" fixed="left" />
          <el-table-column prop="asset_name" label="资产名称" width="160" />
          <el-table-column prop="asset_kind" label="类型" width="90" />
          <el-table-column prop="reason" label="原因" />
        </el-table>
        <el-table v-if="api.suggestionRows.length" :data="api.suggestionRows" size="small">
          <el-table-column prop="shot_code" label="镜头" width="120" fixed="left" />
          <el-table-column prop="asset_name" label="资产名称" width="160" />
          <el-table-column prop="reason" label="原因" />
        </el-table>
        </div>
        <el-drawer v-model="api.assetDrawerOpen" :title="api.editingAssetId ? '编辑资产' : '新增资产'" size="640px" append-to-body>
        <RegionLoad pane>
        <el-form label-position="top" class="cartoon-entry-form" @submit.prevent="api.editingAssetId ? api.saveAsset() : api.createAsset()">
          <AssetEntryFields
            :form="api.assetForm"
            :kinds="assetKinds"
            :scene-types="api.sceneTypes"
            :prop-categories="api.propCategories"
            :project-id="api.projectId"
            :parent-options="sceneParents"
            :show-character-id="Boolean(api.editingAssetId)"
          />
          <el-form-item v-if="[ 'character', 'scene', 'prop' ].includes(api.assetForm.kind)" class="is-wide" label="RefMod 图集">
            <RefModPacks
              :ref="el => { api.refmodEditor = el }"
              variant="editor"
              :project-id="api.projectId"
              :asset-id="api.editingAssetId"
              :asset-name="api.assetForm.name"
              :asset-kind="api.assetForm.kind"
            />
          </el-form-item>
        </el-form>
        </RegionLoad>
        <template #footer>
          <div class="cartoon-drawer-footer__actions">
            <el-button
              v-if="[ 'character', 'scene', 'prop' ].includes(api.assetForm.kind)"
              :disabled="!canMake() || !api.assetForm.name.trim()"
              :loading="api.describing"
              @click="api.describeAsset"
            >{{ api.assetForm.kind === 'scene' ? '生成母镜头提示词' : '生成描述' }}</el-button>
            <el-button v-if="!api.editingAssetId" type="primary" :disabled="!canMake()" @click="api.createAsset">创建</el-button>
            <el-button v-else type="primary" :disabled="!canMake()" @click="api.saveAsset">保存</el-button>
          </div>
        </template>
        </el-drawer>
      </section>
</template>

<style scoped>
.cartoon-asset-kind-tabs :deep(.el-tabs__content) { display: none; }
.cartoon-asset-kind-tabs :deep(.el-tabs__header) { margin-bottom: 8px; }
.cartoon-asset-table :deep(.cartoon-clamp-col .cell) {
  white-space: nowrap;
  word-break: normal;
}
</style>
