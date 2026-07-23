/**
 * Excel 导出工具
 * 基于 SheetJS (xlsx)，参考 Kong_A_Hours 项目的 exportExcel.ts
 */
import * as XLSX from 'xlsx'

export interface ExportColumn {
  label: string
  prop: string
}

/**
 * 将表格数据导出为 Excel 文件
 */
export function exportToExcel(
  filename: string,
  columns: ExportColumn[],
  rows: Record<string, unknown>[],
): void {
  // 构建表头
  const header = columns.map((c) => c.label)

  // 构建数据行
  const data = rows.map((row) =>
    columns.map((c) => {
      const v = row[c.prop]
      if (v === null || v === undefined) return ''
      return String(v)
    }),
  )

  // 创建工作簿
  const worksheet = XLSX.utils.aoa_to_sheet([header, ...data])

  // 设置列宽
  worksheet['!cols'] = columns.map(() => ({ wch: 20 }))

  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, '分类数据')

  // 写入文件
  XLSX.writeFile(workbook, `${filename}.xlsx`)
}
