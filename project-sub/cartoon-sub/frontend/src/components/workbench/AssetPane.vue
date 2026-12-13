<script setup>
import { inject } from 'vue';
import { canMake } from '../../lib/appAccess.js';
import RefModPacks from '../RefModPacks.vue';
import AssetImageField from '../AssetImageField.vue';
import AssetThumb from '../AssetThumb.vue';
import CharacterVoiceField from '../CharacterVoiceField.vue';
import FormTip from '../common/FormTip.vue';
import RegionLoad from '../RegionLoad.vue';
const api = inject('cartoonWorkbench');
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
            <el-button type="primary" @click="api.openAssetCreate">新增</el-button>
            <el-button type="danger" plain :disabled="!api.assets.length" @click="api.clearAssets">一键清除</el-button>
          </div>
        </div>
        <p class="form-callout">自动生成只补还没有参考图的人物和场景。人物出面部特写和全身全景两张，场景出一张全景，都写入 RefMod，说明分别是【人脸、面部细节参考图】【全景人像参考图】【场景参考图】。重置会重画这一章的全部参考图并覆盖 RefMod。全流程不会重画已有图。点一行打开编辑。</p>
        <el-tabs v-model="api.assetTab" class="cartoon-asset-tabs">
          <el-tab-pane label="资产清单" name="list">
        <el-empty v-if="!api.assets.length" description="还没有资产" />
        <el-table v-else :data="api.assets" size="small" highlight-current-row class="cartoon-asset-table" @row-click="api.openAssetEdit">
          <el-table-column label="类型" width="80" fixed="left">
            <template #default="{ row }">{{ api.assetKind(row.kind) }}</template>
          </el-table-column>
          <el-table-column prop="name" label="名称" width="140" />
          <el-table-column prop="description" label="描述" min-width="220" show-overflow-tooltip />
          <el-table-column prop="consistency_note" label="设定说明" min-width="220" show-overflow-tooltip />
          <el-table-column prop="character_id" label="人物编号" width="120" />
          <el-table-column prop="scene_type" label="场景类型" width="100" />
          <el-table-column prop="angle_paths" label="多角度" min-width="140" />
          <el-table-column prop="prop_category" label="道具分类" width="100" />
          <el-table-column prop="voice_lang" label="语种" width="80" />
          <el-table-column prop="speaker_name" label="发音人" width="100" />
          <el-table-column label="三视图" min-width="160">
            <template #default="{ row }">{{ [ row.front_path, row.side_path, row.back_path ].filter(Boolean).join(' / ') }}</template>
          </el-table-column>
          <el-table-column label="参考图" width="88">
            <template #default="{ row }"><span @click.stop><AssetThumb :path="row.reference_path" /></span></template>
          </el-table-column>
          <el-table-column label="音色" min-width="160" show-overflow-tooltip>
            <template #default="{ row }">{{ api.voiceLabel(row.voice_key) }}</template>
          </el-table-column>
          <el-table-column label="状态" width="90">
            <template #default="{ row }">{{ row.disabled ? '已停用' : '使用中' }}</template>
          </el-table-column>
          <el-table-column label="" width="120">
            <template #default="{ row }">
              <el-button v-if="!row.disabled" link type="danger" @click.stop="api.disableAsset(row)">停用</el-button>
              <el-button link type="danger" @click.stop="api.removeAsset(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        <p v-if="api.staleShots.length" class="cartoon-module__hint is-warning">资产已更新，这些镜头已经出过画面，不会自动重跑：{{ api.staleShots.map(item => item.shot_code || item.id).join('、') }}</p>
          </el-tab-pane>
          <el-tab-pane label="镜头绑定" name="bind">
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
          </el-tab-pane>
        </el-tabs>
        <el-drawer v-model="api.assetDrawerOpen" :title="api.editingAssetId ? '编辑资产' : '新增资产'" size="640px" append-to-body>
        <RegionLoad pane>
        <el-form label-position="top" class="cartoon-entry-form" @submit.prevent="api.editingAssetId ? api.saveAsset() : api.createAsset()">
          <div class="cartoon-entry-grid">
            <el-form-item label="名称"><el-input v-model="api.assetForm.name" /></el-form-item>
            <el-form-item label="类型">
              <el-select v-model="api.assetForm.kind" style="width: 100%">
                <el-option label="角色" value="character" />
                <el-option label="场景" value="scene" />
                <el-option label="道具" value="prop" />
                <el-option label="配音" value="voice" />
                <el-option label="背景音乐" value="bgm" />
                <el-option label="音效" value="sfx" />
                <el-option label="字幕样式" value="subtitle_style" />
                <el-option label="转场" value="transition" />
              </el-select>
            </el-form-item>
            <el-form-item class="is-wide">
              <template #label>
                <span class="form-field-label">描述<FormTip v-if="[ 'character', 'scene', 'prop' ].includes(api.assetForm.kind)" text="描述按项目画风生成，不写多视角。人物会另出两张：面部特写【人脸、面部细节参考图】、全身全景【全景人像参考图】。场景只出一张全景【场景参考图】，画面里不出现人物。" /></span>
              </template>
              <el-input v-model="api.assetForm.description" type="textarea" :rows="6" placeholder="这段文字就是生图提示词" />
            </el-form-item>
            <template v-if="api.assetForm.kind === 'character'">
              <p class="cartoon-entry-label">角色</p>
              <el-form-item v-if="api.editingAssetId" label="人物编号"><el-input v-model="api.assetForm.character_id" /></el-form-item>
              <el-form-item label="一致性备注"><el-input v-model="api.assetForm.consistency_note" /></el-form-item>
              <el-form-item label="正面图"><AssetImageField v-model="api.assetForm.front_path" :project-id="api.projectId" /></el-form-item>
              <el-form-item label="侧面图"><AssetImageField v-model="api.assetForm.side_path" :project-id="api.projectId" /></el-form-item>
              <el-form-item label="背面图"><AssetImageField v-model="api.assetForm.back_path" :project-id="api.projectId" /></el-form-item>
              <el-form-item class="is-wide" label="参考图">
                <AssetImageField v-model="api.assetForm.reference_path" :project-id="api.projectId" />
              </el-form-item>
              <el-form-item class="is-wide" label="音色">
                <CharacterVoiceField v-model="api.assetForm.voice_key" />
              </el-form-item>
              <el-form-item label="表情"><el-input v-model="api.assetForm.expression_note" /></el-form-item>
              <el-form-item label="服装"><el-input v-model="api.assetForm.costume_note" /></el-form-item>
              <el-form-item class="is-wide" label="LoRA 引用"><el-input v-model="api.assetForm.lora_ref" /></el-form-item>
            </template>
            <template v-else-if="api.assetForm.kind === 'scene'">
              <p class="cartoon-entry-label">场景</p>
              <el-form-item class="is-wide" label="设定说明">
                <el-input v-model="api.assetForm.consistency_note" type="textarea" :rows="3" />
              </el-form-item>
              <el-form-item label="场景类型">
                <el-select v-model="api.assetForm.scene_type" placeholder="选择类型" style="width: 100%">
                  <el-option v-for="item in api.sceneTypes" :key="item" :label="item" :value="item" />
                </el-select>
              </el-form-item>
              <el-form-item class="is-wide" label="参考图">
                <AssetImageField v-model="api.assetForm.reference_path" :project-id="api.projectId" />
              </el-form-item>
            </template>
            <template v-else-if="api.assetForm.kind === 'prop'">
              <p class="cartoon-entry-label">道具</p>
              <el-form-item label="道具分类">
                <el-select v-model="api.assetForm.prop_category" placeholder="选择分类" style="width: 100%">
                  <el-option v-for="item in api.propCategories" :key="item" :label="item" :value="item" />
                </el-select>
              </el-form-item>
            </template>
            <template v-else-if="api.assetForm.kind === 'voice'">
              <p class="cartoon-entry-label">配音</p>
              <el-form-item label="音色标识"><el-input v-model="api.assetForm.voice_key" /></el-form-item>
              <el-form-item label="语速"><el-input v-model="api.assetForm.speech_rate" /></el-form-item>
              <el-form-item label="情绪"><el-input v-model="api.assetForm.emotion" /></el-form-item>
              <el-form-item label="语种"><el-input v-model="api.assetForm.voice_lang" /></el-form-item>
              <el-form-item label="发音人"><el-input v-model="api.assetForm.speaker_name" /></el-form-item>
            </template>
            <template v-else-if="api.assetForm.kind === 'bgm' || api.assetForm.kind === 'sfx'">
              <el-form-item class="is-wide" label="文件路径"><el-input v-model="api.assetForm.reference_path" /></el-form-item>
            </template>
          </div>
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
            >生成描述</el-button>
            <el-button v-if="!api.editingAssetId" type="primary" :disabled="!canMake()" @click="api.createAsset">创建</el-button>
            <el-button v-else type="primary" :disabled="!canMake()" @click="api.saveAsset">保存</el-button>
          </div>
        </template>
        </el-drawer>
      </section>
</template>
