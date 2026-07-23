<template>
  <div class="data-table-container">
    <!-- 数据表格 -->
    <div class="table-content" v-loading="loading">
      <template v-if="!selectedNode">
        <div class="empty-state">
          <el-icon :size="48" color="#cbd5e1"><FolderOpened /></el-icon>
          <p class="empty-text">{{ t('table.noSelectNode') }}</p>
        </div>
      </template>

      <template v-else-if="!loading && rows.length === 0 && !hasActiveFilters">
        <div class="empty-state">
          <el-icon :size="48" color="#cbd5e1"><DocumentRemove /></el-icon>
          <p class="empty-text">{{ t('table.noData') }}</p>
        </div>
      </template>

      <template v-else>
        <!-- 搜索栏：与表格列宽对齐 -->
        <div class="search-bar">
          <div class="search-bar-inner" ref="searchBarInner">
            <span class="search-slot" :style="{ width: '52px', flexShrink: '0' }"></span>
            <span
              v-for="col in columns"
              :key="col.prop"
              class="search-slot"
              :style="{ width: (col.width || 150) + 'px', flexShrink: '0' }"
            >
              <el-input
                v-model="filterValues[col.prop]"
                :placeholder="col.label"
                size="small"
                class="search-input"
                clearable
                @keyup.enter="handleSearch"
              />
            </span>
          </div>
        </div>

        <!-- 数据表格 -->
        <el-table
          ref="tableRef"
          :data="rows"
          :border="true"
          :stripe="false"
          style="width: 100%"
          row-key="id"
          size="small"
          :header-cell-style="headerCellStyle"
        >
          <el-table-column
            type="index"
            :label="'#'"
            width="52"
            fixed="left"
            align="center"
          />

          <el-table-column
            v-for="(col, idx) in columns"
            :key="col.prop"
            :prop="col.prop"
            :label="col.label"
            :width="col.width || 150"
            :min-width="col.type === 'Item' ? 160 : col.width || 120"
            :fixed="idx < 2 ? true : false"
            :show-overflow-tooltip="col.type !== 'Date' && col.type !== 'List' && col.type !== 'f_list'"
          >
            <template #default="{ row }">
              <span v-if="col.type === 'Item'" class="item-link" @click="handleItemClick(row, col.prop)">
                {{ row[col.prop] || '-' }}
              </span>
              <a v-else-if="col.type === 'Link'" :href="String(row[col.prop] || '#')" target="_blank" class="external-link" @click.stop>
                <el-icon :size="13"><Link /></el-icon>
                <span>打开</span>
              </a>
              <span v-else-if="col.type === 'Date'">{{ formatDate(row[col.prop]) }}</span>
              <el-tag v-else-if="col.type === 'List'" size="small" type="info">{{ row[col.prop] || '-' }}</el-tag>
              <el-tag
                v-else-if="col.type === 'f_list'"
                size="small"
                :type="getStatusType(row[col.prop])"
                :class="['status-tag', getStatusClass(row[col.prop])]"
              >{{ row[col.prop] || '-' }}</el-tag>
              <span v-else class="cell-text">{{ row[col.prop] ?? '-' }}</span>
            </template>
          </el-table-column>
        </el-table>
      </template>
    </div>

    <!-- 底部工具栏：只保留分页 -->
    <div class="table-footer" v-if="selectedNode && total > 0">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="currentPageSize"
        :page-sizes="[10, 25, 50, 100]"
        :total="total"
        :background="true"
        layout="total, sizes, prev, pager, next, jumper"
        :pager-count="7"
        size="small"
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import { FolderOpened, DocumentRemove, Link } from '@element-plus/icons-vue'
import type { ColumnDef, DataRow, ClassTreeNode } from '@/types'

const { t } = useI18n()

const props = defineProps<{
  columns: ColumnDef[]
  rows: DataRow[]
  total: number
  loading: boolean
  selectedNode: ClassTreeNode | null
}>()

const emit = defineEmits<{
  (e: 'page-change', page: number): void
  (e: 'size-change', size: number): void
  (e: 'filter-change', filters: Record<string, string>): void
  (e: 'item-click', row: DataRow, prop: string): void
}>()

const tableRef = ref()
const searchBarInner = ref<HTMLElement>()
const currentPage = ref(1)
const currentPageSize = ref(10)
const filterValues = reactive<Record<string, string>>({})

const hasActiveFilters = computed(() =>
  Object.values(filterValues).some(v => v && v.trim()),
)

watch(() => props.selectedNode, () => {
  currentPage.value = 1
  for (const key of Object.keys(filterValues)) delete filterValues[key]
})

const headerCellStyle = { background: '#f8fafc', color: '#475569', fontWeight: '600', fontSize: '13px' }

function formatDate(value: unknown): string {
  if (!value) return '-'
  try {
    const d = new Date(value as string | number)
    if (isNaN(d.getTime())) return String(value)
    return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`
  } catch { return String(value) }
}

function handleItemClick(row: DataRow, prop: string) { emit('item-click', row, prop) }

// ============================================================
// 状态颜色映射
// ============================================================

/** 状态 → Element Plus Tag type */
const STATUS_TYPE_MAP: Record<string, '' | 'success' | 'warning' | 'danger' | 'info'> = {
  '新建立': '',
  '审核中': 'warning',
  '已发行': 'success',
  '停用': 'danger',
}

function getStatusType(value: unknown): '' | 'success' | 'warning' | 'danger' | 'info' {
  if (typeof value !== 'string') return 'info'
  return STATUS_TYPE_MAP[value] || 'info'
}

/** 状态 → 自定义 CSS 类名 */
function getStatusClass(value: unknown): string {
  if (typeof value !== 'string') return ''
  const classMap: Record<string, string> = {
    '新建立': 'status-new',
    '审核中': 'status-reviewing',
    '已发行': 'status-published',
    '停用': 'status-disabled',
  }
  return classMap[value] || ''
}

function handleSearch() {
  const nonEmpty: Record<string, string> = {}
  for (const [k, v] of Object.entries(filterValues)) {
    if (v && v.trim()) nonEmpty[k] = v.trim()
  }
  currentPage.value = 1
  emit('filter-change', nonEmpty)
}

function handleReset() {
  for (const key of Object.keys(filterValues)) delete filterValues[key]
  currentPage.value = 1
  emit('filter-change', {})
}

function handlePageChange(page: number) { currentPage.value = page; emit('page-change', page) }
function handleSizeChange(size: number) { currentPageSize.value = size; currentPage.value = 1; emit('size-change', size) }
</script>

<style scoped lang="scss">
.data-table-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: var(--sc-spacing-md);
  gap: 0;
  overflow: hidden;
}

.table-content {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

/* ---- 搜索栏 ---- */
.search-bar {
  overflow-x: auto;
  overflow-y: hidden;
  flex-shrink: 0;
  border: 1px solid var(--sc-border);
  border-bottom: none;
  border-radius: var(--sc-radius) var(--sc-radius) 0 0;
  background: #fafbfc;

  // 隐藏滚动条
  &::-webkit-scrollbar { height: 0; }
}

.search-bar-inner {
  display: flex;
  align-items: center;
  padding: 8px 0;
  min-width: max-content;
}

.search-slot {
  display: flex;
  align-items: center;
  padding: 0 8px;
  box-sizing: border-box;
}

.search-input {
  width: 100%;

  :deep(.el-input__wrapper) {
    background: #ffffff;
    border-radius: 4px;
    box-shadow: 0 0 0 1px var(--sc-border);
    font-weight: 400;

    &:hover {
      box-shadow: 0 0 0 1px #94a3b8;
    }

    &.is-focus {
      box-shadow: 0 0 0 1px var(--sc-primary);
    }
  }

  :deep(.el-input__inner) {
    font-size: 12px;
    &::placeholder {
      color: #94a3b8;
      font-size: 12px;
    }
  }
}

/* ---- 表格滚动同步 ---- */
:deep(.el-table) {
  border-radius: 0 0 var(--sc-radius) var(--sc-radius);
}

:deep(.el-table__header-wrapper) {
  border-radius: 0;
}

/* ---- 底部工具栏 ---- */
.table-footer {
  display: flex;
  justify-content: flex-end;
  padding-top: var(--sc-spacing-md);
  border-top: 1px solid var(--sc-border-light);
  margin-top: var(--sc-spacing-sm);
  flex-shrink: 0;
  gap: var(--sc-spacing);
}

.footer-left {
  display: flex;
  gap: var(--sc-spacing-sm);
  flex-shrink: 0;
}

.footer-right {
  display: flex;
  align-items: center;
  gap: var(--sc-spacing);
  flex-shrink: 0;
}

/* ---- Empty ---- */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 300px;
  gap: var(--sc-spacing);
  .empty-text { font-size: var(--sc-font-md); color: var(--sc-text-muted); }
}

/* ---- Types ---- */
.item-link { color: var(--sc-primary); cursor: pointer; font-weight: 500;
  &:hover { color: var(--sc-primary-dark); text-decoration: underline; }
}
.external-link { display: inline-flex; align-items: center; gap: 4px; color: var(--sc-accent); font-size: var(--sc-font-sm);
  &:hover { color: #0891b2; text-decoration: underline; }
}
.cell-text { font-size: var(--sc-font-sm); color: var(--sc-text-primary); }

/* ---- Status tags ---- */
.status-tag {
  font-weight: 500;
}

/* 新建立 - 蓝色 */
.status-new {
  --el-tag-bg-color: #eff6ff;
  --el-tag-border-color: #bfdbfe;
  --el-tag-text-color: #2563eb;
}

/* 审核中 - 橙色 */
.status-reviewing {
  --el-tag-bg-color: #fffbeb;
  --el-tag-border-color: #fde68a;
  --el-tag-text-color: #d97706;
}

/* 已发行 - 绿色 */
.status-published {
  --el-tag-bg-color: #f0fdf4;
  --el-tag-border-color: #bbf7d0;
  --el-tag-text-color: #16a34a;
}

/* 停用 - 红色 */
.status-disabled {
  --el-tag-bg-color: #fef2f2;
  --el-tag-border-color: #fecaca;
  --el-tag-text-color: #dc2626;
}
</style>
