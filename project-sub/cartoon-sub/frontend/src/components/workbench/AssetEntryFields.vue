<script setup>
import AssetImageField from '../AssetImageField.vue';
import CharacterVoiceField from '../CharacterVoiceField.vue';
import FormTip from '../common/FormTip.vue';

defineProps({
  form: { type: Object, required: true },
  sceneTypes: { type: Array, default: () => [] },
  propCategories: { type: Array, default: () => [] },
  projectId: { type: [ String, Number ], default: '' },
  parentOptions: { type: Array, default: () => [] },
  kinds: { type: Array, default: () => [] },
  showCharacterId: { type: Boolean, default: false },
});
</script>

<template>
  <div class="cartoon-entry-grid">
    <el-form-item label="名称"><el-input v-model="form.name" /></el-form-item>
    <el-form-item label="类型">
      <el-select v-model="form.kind" style="width: 100%">
        <el-option v-for="item in kinds" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
    </el-form-item>
    <el-form-item class="is-wide">
      <template #label>
        <span class="form-field-label">{{ form.kind === 'scene' ? '母镜头提示词' : '描述' }}<FormTip v-if="[ 'character', 'scene', 'prop' ].includes(form.kind)" :text="form.kind === 'scene' ? '母镜头提示词按项目画风生成，只写这一空间的单张全景。同时会写出九宫格提示词和俯视图说明。场景提示词不能有人物相关描述，禁止人物出现。生图和生视频的场景外观按顺序四选一：先用这一镜选中的图集；没有图集时把母镜头参考图写入图集；再没有才用母镜头提示词；最后用场景设定。生成提示词时，母镜头提示词和九宫格提示词用来定机位和物品方位。俯视图片只存档。' : (form.kind === 'character' ? '描述是正面图生成需要的说明，可以有一行身份。名字仍是名称，章节里的称呼写在身份里。男女都按脸、头发、身材、服装、鞋袜和饰品写满。一致性备注是视角图提示词，包含面部特写和三视图。三视图是 16:9 设定图：左侧大幅面部特写，右侧正面、侧面、背面全身。自动化勾选资产生图时，RefMod 最少要有面部特写和三视图这两张。' : '描述按项目画风生成，这段文字就是生图提示词。')" /></span>
      </template>
      <el-input v-model="form.description" type="textarea" :rows="6" :placeholder="form.kind === 'scene' ? '这段文字就是母镜头生图提示词' : (form.kind === 'character' ? '这段文字就是正面图生图提示词' : '这段文字就是生图提示词')" />
    </el-form-item>
    <template v-if="form.kind === 'character'">
      <p class="cartoon-entry-label">角色</p>
      <el-form-item v-if="showCharacterId" label="人物编号"><el-input v-model="form.character_id" /></el-form-item>
      <el-form-item class="is-wide">
        <template #label>
          <span class="form-field-label">一致性备注<FormTip text="视角图的提示词。先写【面部特写】，再写【三视图】。三视图按 16:9 写：左侧大幅面部特写，右侧正面全身、标准90度侧面全身、标准180度背面全身。有需要时可以根据三视图这一段生成三视图。自动化勾选资产生图时，RefMod 最少需要面部特写和三视图这两张。" /></span>
        </template>
        <el-input v-model="form.consistency_note" type="textarea" :rows="6" placeholder="【面部特写】&#10;【三视图】" />
      </el-form-item>
      <el-form-item label="正面图"><AssetImageField v-model="form.front_path" :project-id="projectId" /></el-form-item>
      <el-form-item label="侧面图"><AssetImageField v-model="form.side_path" :project-id="projectId" /></el-form-item>
      <el-form-item label="背面图"><AssetImageField v-model="form.back_path" :project-id="projectId" /></el-form-item>
      <el-form-item class="is-wide" label="参考图">
        <AssetImageField v-model="form.reference_path" :project-id="projectId" />
      </el-form-item>
      <el-form-item class="is-wide" label="音色">
        <CharacterVoiceField v-model="form.voice_key" />
      </el-form-item>
      <el-form-item label="表情"><el-input v-model="form.expression_note" /></el-form-item>
      <el-form-item label="服装"><el-input v-model="form.costume_note" /></el-form-item>
      <el-form-item class="is-wide" label="LoRA 引用"><el-input v-model="form.lora_ref" /></el-form-item>
    </template>
    <template v-else-if="form.kind === 'scene'">
      <p class="cartoon-entry-label">场景</p>
      <el-form-item class="is-wide" label="设定说明">
        <el-input v-model="form.consistency_note" type="textarea" :rows="3" />
      </el-form-item>
      <el-form-item label="场景类型">
        <el-select v-model="form.scene_type" clearable placeholder="选择类型" style="width: 100%">
          <el-option v-for="item in sceneTypes" :key="item" :label="item" :value="item" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <template #label>
          <span class="form-field-label">上级场景<FormTip text="关联后，这一条成为上级场景的子空间。例如套房是上级，客厅和卧室是子空间。套房俯视图看整套布局，客厅俯视图只看这一间的摆放。" /></span>
        </template>
        <el-select v-model="form.parent_asset_id" clearable filterable placeholder="不关联" style="width: 100%">
          <el-option v-for="item in parentOptions" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item class="is-wide">
        <template #label>
          <span class="form-field-label">俯视图说明<FormTip text="正交俯视下的空间关系和物品位置。上级场景写整套空间的总地图。子空间只写这一间的家具位置、数量和朝向。不能有人物相关描述，禁止人物出现。" /></span>
        </template>
        <el-input v-model="form.overhead_note" type="textarea" :rows="4" placeholder="例如：入户在右侧，沙发靠左墙，茶几在沙发前方，落地窗在正前方" />
      </el-form-item>
      <el-form-item class="is-wide">
        <template #label>
          <span class="form-field-label">九宫格提示词<FormTip text="这一空间内部的机位提示词。写清摄影机在哪、朝向哪、画面里必须留下哪些锚点。不能有人物相关描述，禁止人物出现。生成图片和视频的提示词时，和母镜头提示词一起交给模型，用来定机位和物品方位。生图和生视频提交时不把这段写进提示词。" /></span>
        </template>
        <el-input v-model="form.grid_camera_note" type="textarea" :rows="6" placeholder="1. 入户方向看向落地窗&#10;2. 沙发位置看向落地窗" />
      </el-form-item>
      <el-form-item>
        <template #label>
          <span class="form-field-label">母镜头<FormTip text="绑定镜头和生成视频时，默认只勾这一张全景。图集里的其他图默认不勾，需要时可以再勾，和角色的参考图一样。" /></span>
        </template>
        <AssetImageField v-model="form.reference_path" :project-id="projectId" />
      </el-form-item>
      <el-form-item>
        <template #label>
          <span class="form-field-label">俯视图<FormTip text="只保存这张俯视图片，放在母镜头旁边。不写入图集，不参与绑定镜头，也不参与生成图和视频。" /></span>
        </template>
        <AssetImageField v-model="form.overhead_path" :project-id="projectId" />
      </el-form-item>
    </template>
    <template v-else-if="form.kind === 'prop'">
      <p class="cartoon-entry-label">道具</p>
      <el-form-item label="道具分类">
        <el-select v-model="form.prop_category" clearable placeholder="选择分类" style="width: 100%">
          <el-option v-for="item in propCategories" :key="item" :label="item" :value="item" />
        </el-select>
      </el-form-item>
    </template>
    <template v-else-if="form.kind === 'voice'">
      <p class="cartoon-entry-label">配音</p>
      <el-form-item label="音色标识"><el-input v-model="form.voice_key" /></el-form-item>
      <el-form-item label="语速"><el-input v-model="form.speech_rate" /></el-form-item>
      <el-form-item label="情绪"><el-input v-model="form.emotion" /></el-form-item>
      <el-form-item label="语种"><el-input v-model="form.voice_lang" /></el-form-item>
      <el-form-item label="发音人"><el-input v-model="form.speaker_name" /></el-form-item>
    </template>
    <template v-else-if="form.kind === 'bgm' || form.kind === 'sfx'">
      <el-form-item class="is-wide" label="文件路径"><el-input v-model="form.reference_path" /></el-form-item>
    </template>
  </div>
</template>
