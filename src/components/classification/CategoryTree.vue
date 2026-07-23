<template>
  <div class="category-tree">
    <div class="tree-header">
      <h3 class="tree-title">
        <el-icon :size="16"><FolderOpened /></el-icon>
        <span>文件分类</span>
      </h3>
    </div>
    <div class="tree-search">
      <el-input
        v-model="filterText"
        :placeholder="t('tree.search')"
        :prefix-icon="Search"
        size="small"
        clearable
      />
    </div>
    <div class="tree-body">
      <el-tree
        ref="treeRef"
        :data="treeData"
        :props="treeProps"
        :filter-node-method="filterNode as any"
        :highlight-current="true"
        :expand-on-click-node="true"
        :default-expand-all="false"
        node-key="id"
        @node-click="handleNodeClick"
      >
        <template #default="{ node, data }">
          <span class="tree-node-label">
            <el-icon :size="14" color="#2563eb" v-if="data.id === '__show_all__'">
              <Collection />
            </el-icon>
            <el-icon :size="14" color="#94a3b8" v-else-if="!data.children">
              <Document />
            </el-icon>
            <el-icon :size="14" color="#64748b" v-else>
              <Folder />
            </el-icon>
            <span class="node-name" :class="{ 'all-node': data.id === '__show_all__' }">{{ node.label }}</span>
          </span>
        </template>
      </el-tree>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, nextTick, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { ElTree, ElMessage } from 'element-plus'
import { Search, FolderOpened, Folder, Document, Collection } from '@element-plus/icons-vue'
import type { ClassTreeNode } from '@/types'
import {
  parseClassXml,
  injectItemTypes,
  collectDescendantIds,
} from '@/utils/xmlParser'
import { getItemTypeMappings } from '@/api'
import { CLASS_XML, setCachedTree } from '@/mock/treeData'

const { t } = useI18n()

// ============================================================
// Props & Emits
// ============================================================

const emit = defineEmits<{
  (e: 'node-click', node: ClassTreeNode, descendantIds: string[]): void
}>()

// ============================================================
// State
// ============================================================

const treeRef = ref<InstanceType<typeof ElTree>>()
const treeData = ref<ClassTreeNode[]>([])
const filterText = ref('')
const allLeafIdsRef = ref<string[]>([])

const treeProps = {
  children: 'children',
  label: 'name',
}

// ============================================================
// Methods
// ============================================================

onMounted(async () => {
  await initTree()
})

async function initTree() {
  try {
    // 1. 解析 XML 为树结构
    const nodes = parseClassXml(CLASS_XML)
    if (nodes.length === 0) {
      ElMessage.warning('分类树解析结果为空')
      return
    }

    // 2. 收集所有叶子节点 ID，请求 Aras 获取 ItemType 映射
    const allLeafIds: string[] = []
    function collectLeafIds(node: ClassTreeNode) {
      if (!node.children || node.children.length === 0) {
        allLeafIds.push(node.id)
      } else {
        for (const child of node.children) {
          collectLeafIds(child)
        }
      }
    }
    for (const node of nodes) {
      collectLeafIds(node)
    }
    allLeafIdsRef.value = allLeafIds

    // 3. 获取 ItemType 映射
    const idToItemType = await getItemTypeMappings(allLeafIds)

    // 4. 注入 itemType 到各节点
    for (const node of nodes) {
      injectItemTypes(node, idToItemType)
    }

    // 5. 收集所有叶子 itemType（供"显示全部"使用）
    const allLeafItemTypes: string[] = []
    for (const leafId of allLeafIds) {
      if (idToItemType[leafId]) {
        allLeafItemTypes.push(idToItemType[leafId])
      }
    }

    // 6. 在顶部添加"显示全部"虚拟根节点（内嵌所有子节点 + itemType 指向全部）
    const showAllNode: ClassTreeNode = {
      id: '__show_all__',
      name: '显示全部',
      itemType: '__all__',
      children: [...nodes], // 内嵌整棵树，方便 el-tree 渲染层级
    }
    // 强制让 showAllNode 的行为像叶子节点一样能收集 allLeafItemTypes：
    // 但这里 children 仅用于展示树结构；点击时的数据查询通过特殊处理
    treeData.value = [showAllNode]

    // 缓存
    if (nodes.length > 0) {
      setCachedTree(showAllNode)
    }

    // 默认选中"显示全部"并加载全部数据
    await nextTick()
    if (showAllNode) {
      treeRef.value?.setCurrentKey('__show_all__')
      handleNodeClick(showAllNode)
    }
  } catch (err) {
    console.error('初始化分类树失败:', err)
    ElMessage.error('分类树加载失败')
  }
}

function filterNode(value: string, data: ClassTreeNode): boolean {
  if (!value) return true
  return data.name.toLowerCase().includes(value.toLowerCase())
}

function handleNodeClick(node: ClassTreeNode) {
  // "显示全部"：收集整棵树所有叶子节点的 ID
  if (node.id === '__show_all__') {
    // 递归收集子孙中所有叶子节点 ID（跳过 showAllNode 自身 ID）
    const allIds = allLeafIdsRef.value
    emit('node-click', node, allIds)
    return
  }
  const descendantIds = collectDescendantIds(node)
  emit('node-click', node, descendantIds)
}

// 监听过滤文本
watch(filterText, (val) => {
  treeRef.value?.filter(val)
})
</script>

<style scoped lang="scss">
.category-tree {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: var(--sc-card);
}

.tree-header {
  padding: var(--sc-spacing-md) var(--sc-spacing-md) 0;
  flex-shrink: 0;
}

.tree-title {
  display: flex;
  align-items: center;
  gap: var(--sc-spacing-sm);
  font-size: var(--sc-font-md);
  font-weight: 600;
  color: var(--sc-text);
  margin: 0;
}

.tree-search {
  padding: var(--sc-spacing) var(--sc-spacing-md);
  flex-shrink: 0;
}

.tree-body {
  flex: 1;
  overflow-y: auto;
  padding: 0 var(--sc-spacing-sm) var(--sc-spacing-md);

  :deep(.el-tree) {
    background: transparent;
  }
}

.tree-node-label {
  display: flex;
  align-items: center;
  gap: var(--sc-spacing-sm);
  flex: 1;
  overflow: hidden;

  .node-name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: var(--sc-font-base);
  }
}
</style>
