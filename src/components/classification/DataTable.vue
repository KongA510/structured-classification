<template>
  <div class="data-table-container">
    <!-- 列头搜索栏 -->
    <div class="table-toolbar">
      <SearchFilters
        :columns="columns"
        @change="handleFilterChange"
      />
      <div class="toolbar-actions">
        <el-button
          type="primary"
          size="small"
          :icon="Download"
          @click="handleExport"
          :disabled="!rows.length"
        >
          {{ t('table.export') }}
        </el-button>
      </div>
    </div>

    <!-- 数据表格 -->
    <div class="table-content" v-loading="loading">
      <template v-if="!selectedNode">
        <div class="empty-state">
          <el-icon :size="48" color="#cbd5e1"><FolderOpened /></el-icon>
          <p class="empty-text">{{ t('table.noSelectNode') }}</p>
        </div>
      </template>

      <template v-else-if="!loading && rows.length === 0">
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
          @sort-change="() => {}"
        >
          <!-- 冻结列：序号 -->
          <el-table-column
            type="index"
            :label="'#'"
            width="52"
            fixed="left"
            align="center"
          />

          <!-- 动态列 -->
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
              <!-- Item 类型：超链接样式，点击预留方法 -->
              <span
                v-if="col.type === 'Item'"
                class="item-link"
                @click="handleItemClick(row, col.prop)"
              >
                {{ row[col.prop] || '-' }}
              </span>

              <!-- Link 类型：外部超链接 -->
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

              <!-- Date 类型：格式化 yyyy/MM/dd -->
              <span
                v-else-if="col.type === 'Date'"
              >
                {{ formatDate(row[col.prop]) }}
              </span>

              <!-- List 类型：标签展示 -->
              <el-tag
                v-else-if="col.type === 'List'"
                size="small"
                type="info"
                class="list-tag"
              >
                {{ row[col.prop] || '-' }}
              </el-tag>

              <!-- f_list 类型：标签展示（预留区分） -->
              <el-tag
                v-else-if="col.type === 'f_list'"
                size="small"
                type="info"
                class="flist-tag"
              >
                {{ row[col.prop] || '-' }}
              </el-tag>

              <!-- 默认：纯文本 -->
              <span v-else class="cell-text">
                {{ row[col.prop] ?? '-' }}
              </span>
            </template>
          </el-table-column>
        </el-table>
      </template>
    </div>

    <!-- 分页 -->
    <div class="table-pagination" v-if="selectedNode && total > 0">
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
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  Download,
  FolderOpened,
  DocumentRemove,
  Link,
} from '@element-plus/icons-vue'
import type { ColumnDef, DataRow, ClassTreeNode } from '@/types'
import { exportToExcel } from '@/utils/exportExcel'
import SearchFilters from './SearchFilters.vue'

const { t } = useI18n()

// ============================================================
// Props & Emits
// ============================================================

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

// ============================================================
// State
// ============================================================

const tableRef = ref()
const currentPage = ref(1)
const currentPageSize = ref(10)
const currentFilters = ref<Record<string, string>>({})

// 监听外部 pagination 状态重置
watch(
  () => props.selectedNode,
  () => {
    currentPage.value = 1
    currentFilters.value = {}
  },
)

// ============================================================
// Computed
// ============================================================

const headerCellStyle = {
  background: '#f8fafc',
  color: '#475569',
  fontWeight: '600',
  fontSize: '13px',
  height: '44px',
}

// ============================================================
// Column type rendering helpers
// ============================================================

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
  // 预留方法：点击 Item 类型列
  // 后续自行维护 openItem(row, prop)
  emit('item-click', row, prop)
}

// ============================================================
// Filters
// ============================================================

function handleFilterChange(filters: Record<string, string>) {
  currentFilters.value = filters
  currentPage.value = 1
  emit('filter-change', filters)
}

// ============================================================
// Pagination
// ============================================================

function handlePageChange(page: number) {
  currentPage.value = page
  emit('page-change', page)
}

function handleSizeChange(size: number) {
  currentPageSize.value = size
  currentPage.value = 1
  emit('size-change', size)
}

// ============================================================
// Export
// ============================================================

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
}

.table-toolbar {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--sc-spacing);
  flex-shrink: 0;
}

.toolbar-actions {
  display: flex;
  gap: var(--sc-spacing-sm);
  flex-shrink: 0;
  padding-bottom: var(--sc-spacing-sm);
}

.table-content {
  flex: 1;
  overflow: auto;
  min-height: 0;
}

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

.list-tag {
  font-size: var(--sc-font-xs);
}

.flist-tag {
  font-size: var(--sc-font-xs);
}

.cell-text {
  font-size: var(--sc-font-sm);
  color: var(--sc-text-primary);
}

/* ---- Pagination ---- */
.table-pagination {
  display: flex;
  justify-content: flex-end;
  padding: var(--sc-spacing-md) 0 0;
  flex-shrink: 0;
  border-top: 1px solid var(--sc-border-light);
  margin-top: var(--sc-spacing-sm);
}
</style>
