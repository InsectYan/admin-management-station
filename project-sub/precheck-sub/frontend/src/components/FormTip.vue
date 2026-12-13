<script setup>
import { QuestionFilled } from '@element-plus/icons-vue';

defineProps({
  text: { type: String, default: '' },
});
</script>

<template>
  <el-tooltip v-if="text" :content="text" placement="top" :show-after="200" popper-class="form-tip-pop">
    <el-icon class="form-tip-icon"><QuestionFilled /></el-icon>
  </el-tooltip>
</template>
