import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { ClassTreeNode } from '@/types'

export const useAppStore = defineStore('app', () => {
  // ---- 当前选中的分类树节点 ----
  const currentNode = ref<ClassTreeNode | null>(null)

  // ---- 语言 ----
  const locale = ref<'zh-CN' | 'en-US'>('zh-CN')

  const isZh = computed(() => locale.value === 'zh-CN')

  // ---- Actions ----
  function setCurrentNode(node: ClassTreeNode | null) {
    currentNode.value = node
  }

  function setLocale(lang: 'zh-CN' | 'en-US') {
    locale.value = lang
  }

  return {
    currentNode,
    locale,
    isZh,
    setCurrentNode,
    setLocale,
  }
})
