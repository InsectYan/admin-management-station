<template>
  <PageShell title="工作流" table-layout>
    <template #extra>
      <el-button type="primary" @click="router.push('/workflows/new')">导入工作流</el-button>
    </template>
    <div class="precheck-module precheck-table-page">
      <div class="precheck-table-page__bar">
        <el-input v-model="keyword" clearable placeholder="搜索名称" style="width: 240px" />
        <el-select v-model="kind" clearable placeholder="全部类型" style="width: 180px">
          <el-option v-for="item in WORKFLOW_KINDS" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </div>
      <div v-if="filtered.length" class="precheck-table-page__body">
        <el-table :key="tableKey" :data="pageRows" row-key="id" height="100%">
          <el-table-column prop="name" label="名称" min-width="180" fixed="left" />
          <el-table-column label="分类" width="140">
            <template #default="{ row }">{{ listKindLabel(row) }}</template>
          </el-table-column>
          <el-table-column label="建议显存" width="120">
            <template #default="{ row }">{{ row.suggested_vram_gb == null ? '—' : `${row.suggested_vram_gb} GB` }}</template>
          </el-table-column>
          <el-table-column label="操作" width="140" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" @click="router.push(`/workflows/${row.id}`)">详情</el-button>
              <el-button link type="primary" @click="router.push(`/workflows/${row.id}/edit`)">编辑</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <p v-if="loadError" class="precheck-module__hint">{{ loadError }}</p>
      <p v-else-if="loadingList" class="precheck-module__hint">正在读取工作流。</p>
      <el-empty v-else-if="!filtered.length" description="这个类型还没有工作流" />
      <el-pagination
        v-if="filtered.length"
        v-model:current-page="page"
        v-model:page-size="pageSize"
        class="precheck-pager"
        :total="filtered.length"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next"
      />
    </div>
  </PageShell>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import PageShell from '../components/PageShell.vue';
import { request } from '../services/apiConfig.js';
import { WORKFLOW_KINDS, listKindLabel, workflowKind } from '../lib/workflowCategory.js';

const route = useRoute();
const router = useRouter();
const rows = ref([]);
const loadingList = ref(true);
const loadError = ref('');
const kind = ref('');
const keyword = ref('');
const page = ref(1);
const pageSize = ref(10);
const filtered = computed(() => {
  const text = keyword.value.trim().toLowerCase();
  return rows.value.filter(item => {
    if (kind.value && workflowKind(item) !== kind.value) return false;
    if (text && !String(item.name || '').toLowerCase().includes(text)) return false;
    return true;
  });
});
const pageRows = computed(() => filtered.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value));
const tableKey = computed(() => `${kind.value}|${keyword.value}|${page.value}|${pageSize.value}`);
watch([ kind, keyword, pageSize ], () => { page.value = 1; });
watch(filtered, list => {
  const max = Math.max(1, Math.ceil(list.length / pageSize.value));
  if (page.value > max) page.value = max;
});
onMounted(async () => {
  if (route.query.id) {
    router.replace(`/workflows/${route.query.id}`);
    return;
  }
  try {
    rows.value = await request('/workflows') || [];
  } catch (err) {
    loadError.value = err.message || '读取工作流失败';
  } finally {
    loadingList.value = false;
  }
});
</script>
