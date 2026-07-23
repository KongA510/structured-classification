import type {
  ClassTreeNode,
  ColumnDef,
  ClassificationQuery,
  PageResult,
  DataRow,
} from '@/types'
import { callArasMethod } from '../client'
import { ARAS_METHODS } from '../methods'

/**
 * 根据分类 XML 树获取各节点的 ItemType 映射。
 * 实际通过 Aras Method 查询，mock 模式返回 static 映射。
 */
export function getItemTypeMappings(
  classIds: string[],
): Promise<Record<string, string>> {
  return callArasMethod<Record<string, string>>(
    ARAS_METHODS.getItemTypeByClassId,
    { classIds },
  )
}

/**
 * 根据 ItemType 名称获取列定义。
 * 支持多个 ItemType（点击非叶子节点时合并所有子节点的列）。
 */
export function getColumnsByItemType(
  itemTypes: string[],
): Promise<ColumnDef[]> {
  return callArasMethod<ColumnDef[]>(
    ARAS_METHODS.getColumnsByItemType,
    { itemTypes },
  )
}

/**
 * 分页搜索分类数据。
 */
export function searchClassificationData(
  query: ClassificationQuery,
): Promise<PageResult<DataRow>> {
  return callArasMethod<PageResult<DataRow>>(
    ARAS_METHODS.searchClassificationData,
    query as unknown as Record<string, unknown>,
  )
}

/**
 * 获取分类树结构 XML。
 */
export function getClassificationTree(): Promise<string> {
  return callArasMethod<string>(ARAS_METHODS.getClassificationTree, {})
}
