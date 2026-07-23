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
          <!-- 冻结列：序号 -->
          <el-table-column
            type="index"
            :label="'#'"
            width="52"
            fixed="left"
            align="center"
          >
            <template #header>
              <div class="column-header">
                <span>#</span>
                <span class="column-search-placeholder"></span>
              </div>
            </template>
          </el-table-column>

          <!-- 动态列 -->
          <el-table-column
            v-for="(col, idx) in columns"
            :key="col.prop"
            :prop="col.prop"
            :width="col.width || 150"
            :min-width="col.type === 'Item' ? 160 : col.width || 120"
            :fixed="idx < 2 ? true : false"
            :show-overflow-tooltip="col.type !== 'Date' && col.type !== 'List' && col.type !== 'f_list'"
          >
            <template #header>
              <div class="column-header">
                <span>{{ col.label }}</span>
                <el-input
                  v-model="filterValues[col.prop]"
                  :placeholder="col.label"
                  size="small"
                  class="column-search"
                  clearable
                  @keyup.enter="handleSearch"
                />
              </div>
            </template>
            <template #default="{ row }">
              <!-- Item 类型：超链接样式 -->
              <span
                v-if="col.type === 'Item'"
                class="item-link"
                @click="handleItemClick(row, col.prop)"
              >
                {{ row[col.prop] || '-' }}
              </span>

              <!-- Link 类型 -->
              <a
                v-else-if="col.type === 'Link'"
                :href="String(row[col.prop] || '#')"
                target="_blank"
                class="external-link"
                @click.stop
              >
                <el-icon :size="13"><Link /></el-icon>
                <span>打开</span>
              </a>

              <!-- Date 类型 -->
              <span v-else-if="col.type === 'Date'">
                {{ formatDate(row[col.prop]) }}
              </span>

              <!-- List / f_list 类型 -->
              <el-tag
                v-else-if="col.type === 'List'"
                size="small"
                type="info"
                class="list-tag"
              >
                {{ row[col.prop] || '-' }}
              </el-tag>

              <el-tag
                v-else-if="col.type === 'f_list'"
                size="small"
                type=""
                class="flist-tag"
              >
                {{ row[col.prop] || '-' }}
              </el-tag>

              <!-- 默认文本 -->
              <span v-else class="cell-text">{{ row[col.prop] ?? '-' }}</span>
            </template>
          </el-table-column>
        </el-table>
      </template>
    </div>

    <!-- 底部工具栏：搜索按钮 + 导出 + 分页 -->
    <div class="table-footer" v-if="selectedNode">
      <div class="footer-left">
        <el-button type="primary" size="small" :icon="Search" @click="handleSearch">
          搜索
        </el-button>
        <el-button size="small" :icon="RefreshRight" @click="handleReset">
          重置
        </el-button>
      </div>
      <div class="footer-right">
        <el-button
          size="small"
          :icon="Download"
          @click="handleExport"
          :disabled="!rows.length"
        >
          {{ t('table.export') }}
        </el-button>
        <el-pagination
          v-if="total > 0"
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
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  Download,
  FolderOpened,
  DocumentRemove,
  Link,
  Search,
  RefreshRight,
} from '@element-plus/icons-vue'
import type { ColumnDef, DataRow, ClassTreeNode } from '@/types'
import { exportToExcel } from '@/utils/exportExcel'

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
const currentPage = ref(1)
const currentPageSize = ref(10)
const filterValues = reactive<Record<string, string>>({})

const hasActiveFilters = computed(() => {
  return Object.values(filterValues).some(v => v && v.trim())
})

watch(
  () => props.selectedNode,
  () => {
    currentPage.value = 1
    for (const key of Object.keys(filterValues)) {
      delete filterValues[key]
    }
  },
)

const headerCellStyle = {
  background: '#f8fafc',
  color: '#475569',
  fontWeight: '600',
  fontSize: '13px',
}

function formatDate(value: unknown): string {
  if (!value) return '-'
  try {
    const d = new Date(value as string | number)
    if (isNaN(d.getTime())) return String(value)
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${y}/${m}/${day}`
  } catch {
    return String(value)
  }
}

function handleItemClick(row: DataRow, prop: string) {
  emit('item-click', row, prop)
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
  for (const key of Object.keys(filterValues)) {
    delete filterValues[key]
  }
  currentPage.value = 1
  emit('filter-change', {})
}

function handlePageChange(page: number) {
  currentPage.value = page
  emit('page-change', page)
}

function handleSizeChange(size: number) {
  currentPageSize.value = size
  currentPage.value = 1
  emit('size-change', size)
}

function handleExport() {
  const exportCols = props.columns.map((c) => ({
    label: c.label,
    prop: c.prop,
  }))
  const filename = `分类数据_${new Date().toISOString().slice(0, 10)}`
  exportToExcel(filename, exportCols, props.rows as Record<string, unknown>[])
}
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
  overflow: auto;
  min-height: 0;
}

/* ---- 列头搜索框 ---- */
.column-header {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 2px 0;

  .column-search {
    width: 100%;

    :deep(.el-input__wrapper) {
      background: #f1f5f9;
      border-radius: 4px;
      box-shadow: none;
      font-weight: 400;

      &:hover {
        background: #e2e8f0;
      }

      &.is-focus {
        background: #ffffff;
        box-shadow: 0 0 0 1px var(--sc-primary) inset;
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
}

.column-search-placeholder {
  height: 24px;
}

/* ---- 底部工具栏 ---- */
.table-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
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

/* ---- Empty state ---- */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 300px;
  gap: var(--sc-spacing);

  .empty-text {
    font-size: var(--sc-font-md);
    color: var(--sc-text-muted);
  }
}

/* ---- Column type styles ---- */
.item-link {
  color: var(--sc-primary);
  cursor: pointer;
  font-weight: 500;
  transition: color var(--sc-transition);

  &:hover {
    color: var(--sc-primary-dark);
    text-decoration: underline;
  }
}

.external-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--sc-accent);
  font-size: var(--sc-font-sm);
  cursor: pointer;

  &:hover {
    color: #0891b2;
    text-decoration: underline;
  }
}

.list-tag,
.flist-tag {
  font-size: var(--sc-font-xs);
}

.cell-text {
  font-size: var(--sc-font-sm);
  color: var(--sc-text-primary);
}
</style>
