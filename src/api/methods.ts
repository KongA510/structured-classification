export const ARAS_METHODS = {
  /** 根据分类 ID 查询对应的 ItemType */
  getItemTypeByClassId: 'IC_getItemTypeByClassId',
  /** 根据 ItemType 查询其属性列表（即表格列定义） */
  getColumnsByItemType: 'IC_getColumnsByItemType',
  /** 分页搜索分类数据 */
  searchClassificationData: 'IC_searchClassificationData',
  /** 获取分类树 XML */
  getClassificationTree: 'IC_getClassificationTree',
} as const

export type ArasMethod =
  (typeof ARAS_METHODS)[keyof typeof ARAS_METHODS]
