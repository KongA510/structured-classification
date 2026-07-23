<template>
  <div class="search-filters" v-if="columns.length > 0">
    <div class="filters-row">
      <div
        v-for="col in columns"
        :key="col.prop"
        class="filter-item"
        :style="{ width: (col.width || 150) + 'px' }"
      >
        <el-input
          v-model="filterValues[col.prop]"
          :placeholder="col.label"
          size="small"
          clearable
          class="filter-input"
        />
      </div>
      <div class="filter-actions">
        <el-button type="primary" size="small" :icon="Search" @click="handleSearch">
          搜索
        </el-button>
        <el-button size="small" :icon="RefreshRight" @click="handleReset">
          重置
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, reactive } from 'vue'
import { Search, RefreshRight } from '@element-plus/icons-vue'
import type { ColumnDef } from '@/types'

const props = defineProps<{
  columns: ColumnDef[]
}>()

const emit = defineEmits<{
  (e: 'change', filters: Record<string, string>): void
}>()

const filterValues = reactive<Record<string, string>>({})

watch(
  () => props.columns,
  () => {
    for (const key of Object.keys(filterValues)) {
      delete filterValues[key]
    }
  },
  { deep: true },
)

function handleSearch() {
  // 过滤掉空值
  const nonEmpty: Record<string, string> = {}
  for (const [k, v] of Object.entries(filterValues)) {
    if (v && v.trim()) nonEmpty[k] = v.trim()
  }
  emit('change', nonEmpty)
}

function handleReset() {
  for (const key of Object.keys(filterValues)) {
    delete filterValues[key]
  }
  emit('change', {})
}
</script>

<style scoped lang="scss">
.search-filters {
  padding: 0 0 var(--sc-spacing-sm) 0;
  border-bottom: 1px solid var(--sc-border-light);
}

.filters-row {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: var(--sc-spacing-sm);
  padding: var(--sc-spacing-sm) 0;
}

.filter-item {
  flex-shrink: 0;
}

.filter-input {
  :deep(.el-input__wrapper) {
    background: #f1f5f9;
    box-shadow: none;
    transition: all var(--sc-transition);

    &:hover {
      background: #e2e8f0;
    }

    &.is-focus {
      background: #ffffff;
      box-shadow: 0 0 0 1px var(--sc-primary) inset;
    }
  }
}

.filter-actions {
  display: flex;
  gap: var(--sc-spacing-sm);
  flex-shrink: 0;
}
</style>
