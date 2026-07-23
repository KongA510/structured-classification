<template>
  <div class="classification-view">
    <!-- 左侧分类树 -->
    <aside class="view-sidebar sc-card">
      <CategoryTree @node-click="onTreeNodeClick" />
    </aside>

    <!-- 右侧主内容 -->
    <section class="view-main sc-card">
      <div class="main-header">
        <div class="breadcrumb" v-if="classification.currentNode.value">
          <el-icon :size="14" color="#64748b"><Location /></el-icon>
          <span class="breadcrumb-text">
            {{ classification.currentNode.value.name }}
          </span>
          <el-tag
            v-if="classification.currentItemTypes.value.length > 0"
            size="small"
            type="info"
            class="item-count-tag"
          >
            {{ classification.currentItemTypes.value.length }} 个子分类
          </el-tag>
        </div>
        <div class="breadcrumb-placeholder" v-else>
          <span class="breadcrumb-hint">← 请从左侧选择文件分类</span>
        </div>
        <div class="header-actions" v-if="classification.currentNode.value">
          <el-button type="primary" size="small" :icon="Search" @click="classification.handleFilterChange({})">
            搜索
          </el-button>
          <el-button size="small" :icon="RefreshRight" @click="classification.handleFilterChange({})">
            重置
          </el-button>
          <el-button type="success" size="small" :icon="Plus" @click="handleAddNew">
            新增
          </el-button>
          <el-button size="small" :icon="Download" @click="exportCurrentPage" :disabled="!classification.rows.value.length">
            导出当前页
          </el-button>
        </div>
      </div>

      <DataTable
        :columns="classification.columns.value"
        :rows="classification.rows.value"
        :total="classification.total.value"
        :loading="classification.loading.value"
        :selected-node="classification.currentNode.value"
        @page-change="classification.handlePageChange"
        @size-change="classification.handleSizeChange"
        @filter-change="classification.handleFilterChange"
        @item-click="classification.handleItemClick"
      />
    </section>
  </div>
</template>

<script setup lang="ts">
import { Location, Search, RefreshRight, Download, Plus } from '@element-plus/icons-vue'
import CategoryTree from '@/components/classification/CategoryTree.vue'
import DataTable from '@/components/classification/DataTable.vue'
import { useClassification } from '@/composables/useClassification'
import { exportToExcel } from '@/utils/exportExcel'
import type { ClassTreeNode } from '@/types'

// ============================================================
// Composables
// ============================================================

const classification = useClassification()

// ============================================================
// Tree node click → load data
// ============================================================

function onTreeNodeClick(node: ClassTreeNode, descendantIds: string[]) {
  classification.handleNodeClick(node, descendantIds)
}

function exportCurrentPage() {
  const cols = classification.columns.value.map(c => ({ label: c.label, prop: c.prop }))
  const filename = `分类数据_${new Date().toISOString().slice(0, 10)}`
  exportToExcel(filename, cols, classification.rows.value as Record<string, unknown>[])
}

function handleAddNew() {
  // TODO: 打开新增对话框
  console.log('新增按钮点击')
}
</script>

<style scoped lang="scss">
.classification-view {
  display: flex;
  height: calc(100vh - var(--sc-header-height));
  padding: var(--sc-spacing-md);
  gap: var(--sc-spacing-md);
  overflow: hidden;
}

/* ---- Sidebar ---- */
.view-sidebar {
  width: var(--sc-sidebar-width);
  flex-shrink: 0;
  overflow: hidden;
}

/* ---- Main ---- */
.view-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  min-width: 0;
}

.main-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--sc-spacing-md) var(--sc-spacing-md) 0;
  flex-shrink: 0;
}

.header-actions {
  display: flex;
  gap: var(--sc-spacing-sm);
  flex-shrink: 0;
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: var(--sc-spacing-sm);

  .breadcrumb-text {
    font-size: var(--sc-font-md);
    font-weight: 600;
    color: var(--sc-text);
  }
}

.item-count-tag {
  font-size: var(--sc-font-xs);
}

.breadcrumb-placeholder {
  .breadcrumb-hint {
    font-size: var(--sc-font-base);
    color: var(--sc-text-muted);
    font-style: italic;
  }
}
</style>
