/**
 * 分类查询核心逻辑 composable
 * 管理左侧树 → 右侧表格的完整数据流
 */
import { ref, reactive, watch } from 'vue'
import type {
  ClassTreeNode,
  ColumnDef,
  DataRow,
  SearchFilters,
} from '@/types'
import { getColumnsByItemType, searchClassificationData } from '@/api'
import { collectLeafItemTypes } from '@/utils/xmlParser'

export function useClassification() {
  // ============================================================
  // State
  // ============================================================

  const currentNode = ref<ClassTreeNode | null>(null)
  const columns = ref<ColumnDef[]>([])
  const rows = ref<DataRow[]>([])
  const total = ref(0)
  const currentPage = ref(1)
  const currentPageSize = ref(10)
  const currentFilters = ref<SearchFilters>({})
  const loading = ref(false)
  const currentItemTypes = ref<string[]>([])

  // ============================================================
  // Methods
  // ============================================================

  /**
   * 处理树节点点击
   */
  async function handleNodeClick(
    node: ClassTreeNode,
    descendantIds: string[],
  ) {
    currentNode.value = node
    currentPage.value = 1
    currentFilters.value = {}
    currentItemTypes.value = collectLeafItemTypes(node)

    if (currentItemTypes.value.length === 0) {
      // 非叶子节点可能没有直接的 itemType，收集子孙节点的
      columns.value = []
      rows.value = []
      total.value = 0
      return
    }

    await loadData()
  }

  /**
   * 加载列定义和数据
   */
  async function loadData() {
    if (currentItemTypes.value.length === 0) return

    loading.value = true
    try {
      // 并行加载列定义和数据
      const [cols, pageResult] = await Promise.all([
        getColumnsByItemType(currentItemTypes.value),
        searchClassificationData({
          itemTypes: currentItemTypes.value,
          page: currentPage.value,
          pageSize: currentPageSize.value,
          filters: currentFilters.value,
        }),
      ])

      columns.value = cols.sort((a, b) => a.order - b.order)
      rows.value = pageResult.rows
      total.value = pageResult.total
    } catch (err) {
      console.error('加载数据失败:', err)
      rows.value = []
      total.value = 0
    } finally {
      loading.value = false
    }
  }

  /**
   * 分页变更
   */
  async function handlePageChange(page: number) {
    currentPage.value = page
    await loadData()
  }

  /**
   * 每页条数变更
   */
  async function handleSizeChange(size: number) {
    currentPageSize.value = size
    currentPage.value = 1
    await loadData()
  }

  /**
   * 搜索过滤变更
   */
  async function handleFilterChange(filters: SearchFilters) {
    currentFilters.value = filters
    currentPage.value = 1
    await loadData()
  }

  /**
   * Item 列点击处理（预留）
   */
  function handleItemClick(row: DataRow, prop: string) {
    // TODO: 后续自行维护 — 打开关联 Item 详情
    console.log('[Item Click]', row.id, prop, row[prop])
  }

  return {
    // state
    currentNode,
    columns,
    rows,
    total,
    currentPage,
    currentPageSize,
    currentFilters,
    loading,
    currentItemTypes,
    // methods
    handleNodeClick,
    handlePageChange,
    handleSizeChange,
    handleFilterChange,
    handleItemClick,
  }
}
