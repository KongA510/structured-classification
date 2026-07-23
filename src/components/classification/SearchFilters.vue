<template>
  <div class="search-filters" v-if="columns.length > 0">
    <div
      v-for="col in columns"
      :key="col.prop"
      class="filter-item"
      :style="{ width: col.width ? col.width + 'px' : '150px' }"
    >
      <el-input
        v-model="filterValues[col.prop]"
        :placeholder="col.label"
        size="small"
        clearable
        @input="debouncedEmit"
        @clear="onClear"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, reactive } from 'vue'
import type { ColumnDef } from '@/types'

const props = defineProps<{
  columns: ColumnDef[]
}>()

const emit = defineEmits<{
  (e: 'change', filters: Record<string, string>): void
}>()

// ============================================================
// State
// ============================================================

const filterValues = reactive<Record<string, string>>({})

// 当列变化时重置过滤器
watch(
  () => props.columns,
  () => {
    for (const key of Object.keys(filterValues)) {
      delete filterValues[key]
    }
  },
  { deep: true },
)

// ============================================================
// Debounce
// ============================================================

let timer: ReturnType<typeof setTimeout> | null = null
function debouncedEmit() {
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => {
    emit('change', { ...filterValues })
  }, 350)
}

function onClear() {
  emit('change', { ...filterValues })
}
</script>

<style scoped lang="scss">
.search-filters {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sc-spacing-sm);
  padding: var(--sc-spacing) 0;
}

.filter-item {
  flex-shrink: 0;
}
</style>
