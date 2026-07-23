/**
 * XML 解析器：将分类层级 XML 解析为 ClassTreeNode 数组
 */
import type { ClassTreeNode } from '@/types'

/**
 * 将分类层级 XML 字符串解析为 ClassTreeNode 数组
 */
export function parseClassXml(xml: string): ClassTreeNode[] {
  const parser = new DOMParser()
  const doc = parser.parseFromString(xml, 'text/xml')
  const errorNode = doc.querySelector('parsererror')
  if (errorNode) {
    throw new Error('XML 解析失败: ' + errorNode.textContent)
  }
  const roots = doc.documentElement.children
  const result: ClassTreeNode[] = []
  for (let i = 0; i < roots.length; i++) {
    const node = parseNode(roots[i])
    if (node) result.push(node)
  }
  // 如果只有一个根节点且没有其他顶级节点，直接解析根
  if (result.length === 0 && doc.documentElement.tagName === 'class') {
    const root = parseNode(doc.documentElement)
    if (root) result.push(root)
  }
  return result
}

function parseNode(el: Element): ClassTreeNode | null {
  const id = el.getAttribute('id') || ''
  const name = el.getAttribute('name') || ''
  if (!id) return null

  const children: ClassTreeNode[] = []
  for (let i = 0; i < el.children.length; i++) {
    const child = parseNode(el.children[i])
    if (child) children.push(child)
  }

  return {
    id,
    name: name || id,
    children: children.length > 0 ? children : undefined,
  }
}

/**
 * 递归收集节点自身及所有后代的 ID
 */
export function collectDescendantIds(node: ClassTreeNode): string[] {
  const ids: string[] = [node.id]
  if (node.children) {
    for (const child of node.children) {
      ids.push(...collectDescendantIds(child))
    }
  }
  return ids
}

/**
 * 递归为树节点注入 itemType 映射
 * @param node 树节点
 * @param idToItemType id → itemType 映射表
 */
export function injectItemTypes(
  node: ClassTreeNode,
  idToItemType: Record<string, string>,
): void {
  if (idToItemType[node.id]) {
    node.itemType = idToItemType[node.id]
  }
  if (node.children) {
    for (const child of node.children) {
      injectItemTypes(child, idToItemType)
    }
  }
}

/**
 * 收集节点下所有叶子节点的 itemType（包括自身如果是叶子）
 */
export function collectLeafItemTypes(node: ClassTreeNode): string[] {
  if (!node.children || node.children.length === 0) {
    return node.itemType ? [node.itemType] : []
  }
  const types: string[] = []
  for (const child of node.children) {
    types.push(...collectLeafItemTypes(child))
  }
  return [...new Set(types)]
}
