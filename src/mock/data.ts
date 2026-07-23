/**
 * Mock 数据层
 * 模拟 Aras 后端响应，包含 mockDispatch + 确定性随机数生成
 */
import type {
  ColumnDef,
  ClassificationQuery,
  PageResult,
  DataRow,
  SearchFilters,
} from '@/types'
import { CLASS_TO_ITEMTYPE } from './treeData'

// ============================================================
// 确定性随机数生成（种子 hash）
// ============================================================

function hashStr(s: string): number {
  let h = 0
  for (let i = 0; i < s.length; i++) {
    h = (Math.imul(31, h) + s.charCodeAt(i)) | 0
  }
  return h
}

function seededRand(seed: number): () => number {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) | 0
    return (s >>> 0) / 4294967296
  }
}

// ============================================================
// Mock Dispatch 入口
// ============================================================

export function mockDispatch(
  method: string,
  payload: Record<string, unknown>,
): unknown {
  switch (method) {
    case 'IC_getItemTypeByClassId': {
      const classIds = payload.classIds as string[]
      const result: Record<string, string> = {}
      for (const id of classIds) {
        result[id] = CLASS_TO_ITEMTYPE[id] || id
      }
      return result
    }

    case 'IC_getColumnsByItemType': {
      const itemTypes = payload.itemTypes as string[]
      // "显示全部"使用全量列定义，其他情况按 itemType 生成列
      const base = itemTypes.length > 10
        ? BASE_COLUMNS
        : generateMockColumns(itemTypes)
      return base
    }

    case 'IC_searchClassificationData': {
      return generateMockRows(payload as unknown as ClassificationQuery)
    }

    case 'IC_getClassificationTree': {
      // 返回空字符串，tree 由前端直接从 treeData.ts 解析
      return ''
    }

    default:
      throw new Error(`Mock: unknown method "${method}"`)
  }
}

// ============================================================
// 模拟列定义
// ============================================================

const BASE_COLUMNS: ColumnDef[] = [
  { prop: 'name', label: '名称', order: 1, type: 'string', width: 200 },
  { prop: 'code', label: '编号', order: 2, type: 'string', width: 160 },
  {
    prop: 'relatedItem',
    label: '关联 Item',
    order: 3,
    type: 'Item',
    width: 180,
  },
  { prop: 'category', label: '类别', order: 4, type: 'List', width: 150 },
  { prop: 'status', label: '状态', order: 5, type: 'f_list', width: 130 },
  {
    prop: 'createDate',
    label: '创建日期',
    order: 6,
    type: 'Date',
    width: 130,
  },
  { prop: 'creator', label: '创建人', order: 7, type: 'string', width: 120 },
  { prop: 'owner', label: '负责人', order: 8, type: 'string', width: 120 },
  {
    prop: 'externalLink',
    label: '外部链接',
    order: 9,
    type: 'Link',
    width: 160,
  },
  { prop: 'version', label: '版本号', order: 10, type: 'string', width: 100 },
  { prop: 'remark', label: '备注', order: 11, type: 'string', width: 240 },
]

function generateMockColumns(itemTypes: string[]): ColumnDef[] {
  // 根据 itemType 的第一个字母做种，不同分类可得到微调的列定义
  const seed = hashStr(itemTypes.join(','))
  const rng = seededRand(seed)

  // 从基础列中选取 8-11 列
  const count = 8 + Math.floor(rng() * 4)
  const shuffled = [...BASE_COLUMNS].sort(() => rng() - 0.5)
  const selected = shuffled.slice(0, count)

  // 重新排序
  return selected
    .map((col, i) => ({ ...col, order: i }))
    .sort((a, b) => a.order - b.order)
}

// ============================================================
// 模拟数据行
// ============================================================

const STATUS_OPTIONS = ['草稿', '审核中', '已发布', '已归档']
const CATEGORY_OPTIONS = ['A类', 'B类', 'C类', '紧急']
const CREATOR_NAMES = ['张三', '李四', '王五', '赵六', '陈七', '刘八']
const VERSIONS = ['1.0', '1.1', '2.0', '2.1', '3.0']

function generateMockRows(query: ClassificationQuery): PageResult<DataRow> {
  const { itemTypes, page, pageSize, filters } = query
  const seed = hashStr(itemTypes.join(',') + JSON.stringify(filters))
  const rng = seededRand(seed)

  // 模拟总条数（基于 itemTypes 数量，让不同分类有不同数据量）
  const totalCount = 15 + itemTypes.length * 8 + Math.floor(rng() * 20)
  const totalPages = Math.ceil(totalCount / pageSize)

  // 如果请求页超过总页数，返回空
  const actualPage = Math.min(page, totalPages)
  const startIdx = (actualPage - 1) * pageSize
  const actualCount = Math.min(pageSize, totalCount - startIdx)

  const rows: DataRow[] = []
  for (let i = 0; i < actualCount; i++) {
    const idx = startIdx + i
    const rowRng = seededRand(seed + idx * 9973)

    // 随机选择一个 itemType
    const itemType = itemTypes[Math.floor(rowRng() * itemTypes.length)] || ''

    // 生成日期（2023-2026 年范围）
    const year = 2023 + Math.floor(rowRng() * 4)
    const month = String(Math.floor(rowRng() * 12) + 1).padStart(2, '0')
    const day = String(Math.floor(rowRng() * 28) + 1).padStart(2, '0')
    const dateStr = `${year}/${month}/${day}`

    const row: DataRow = {
      id: `${itemType}_${idx + 1}`,
      itemType,
      name: `【${itemType}】第 ${idx + 1} 号文件`,
      code: `DOC-${itemType.slice(0, 4).toUpperCase()}-${String(idx + 1).padStart(4, '0')}`,
      relatedItem: `REF-ITEM-${idx + 1}`,
      category: CATEGORY_OPTIONS[Math.floor(rowRng() * CATEGORY_OPTIONS.length)],
      status: STATUS_OPTIONS[Math.floor(rowRng() * STATUS_OPTIONS.length)],
      createDate: dateStr,
      creator: CREATOR_NAMES[Math.floor(rowRng() * CREATOR_NAMES.length)],
      owner: CREATOR_NAMES[Math.floor(rowRng() * CREATOR_NAMES.length)],
      externalLink: `https://example.com/doc/${idx + 1}`,
      version: VERSIONS[Math.floor(rowRng() * VERSIONS.length)],
      remark: `这是第 ${idx + 1} 条模拟数据，属于 ${itemType} 分类。`,
    }

    rows.push(row)
  }

  return { rows, total: totalCount }
}
