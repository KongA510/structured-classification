// ============================================================
// 分类树
// ============================================================

/** 分类树节点 */
export interface ClassTreeNode {
  id: string
  name: string
  /** 该节点对应的 Aras ItemType 名称，查询时传给后端 */
  itemType?: string
  children?: ClassTreeNode[]
}

// ============================================================
// 表格列定义
// ============================================================

/** 列的数据类型 */
export type ColumnType =
  | 'Item'
  | 'Link'
  | 'Date'
  | 'List'
  | 'f_list'
  | 'string'
  | 'number'

/** 后端返回的列定义 */
export interface ColumnDef {
  /** 列标识 */
  prop: string
  /** 列显示名 */
  label: string
  /** 列排序索引 */
  order: number
  /** 列的数据类型 */
  type: ColumnType
  /** 列宽 */
  width?: number
}

// ============================================================
// 表格数据
// ============================================================

/** 表格中每一行的数据 */
export interface DataRow {
  /** 行 ID */
  id: string
  /** ItemType 名称 */
  itemType: string
  /** 动态字段 */
  [key: string]: unknown
}

// ============================================================
// 分页 + 搜索
// ============================================================

/** 搜索过滤条件 */
export interface SearchFilters {
  [columnProp: string]: string
}

/** 数据查询参数 */
export interface ClassificationQuery {
  /** 当前选中节点及其子节点的所有 ItemType 名称 */
  itemTypes: string[]
  /** 当前页码（1-based） */
  page: number
  /** 每页条数 */
  pageSize: number
  /** 列过滤条件 */
  filters: SearchFilters
}

// ============================================================
// API 响应
// ============================================================

/** 后端分页响应 */
export interface PageResult<T, F = unknown> {
  rows: T[]
  total: number
  filters?: F
}
