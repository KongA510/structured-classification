<template>
  <header class="app-header">
    <div class="header-left">
      <div class="brand">
        <el-icon :size="22" color="#2563eb"><FolderOpened /></el-icon>
        <span class="brand-text">结构化分类查询</span>
      </div>
    </div>
    <div class="header-right">
      <el-button
        :type="isZh ? 'primary' : 'default'"
        size="small"
        text
        @click="switchLang('zh-CN')"
      >
        中文
      </el-button>
      <span class="lang-divider">|</span>
      <el-button
        :type="!isZh ? 'primary' : 'default'"
        size="small"
        text
        @click="switchLang('en-US')"
      >
        English
      </el-button>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAppStore } from '@/store/app'

const { locale } = useI18n()
const store = useAppStore()

const isZh = computed(() => locale.value === 'zh-CN')

function switchLang(lang: 'zh-CN' | 'en-US') {
  locale.value = lang
  store.setLocale(lang)
}
</script>

<style scoped lang="scss">
.app-header {
  height: var(--sc-header-height);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--sc-spacing-xl);
  background: var(--sc-card);
  border-bottom: 1px solid var(--sc-border);
  flex-shrink: 0;
  z-index: 100;
}

.header-left {
  display: flex;
  align-items: center;
}

.brand {
  display: flex;
  align-items: center;
  gap: var(--sc-spacing-sm);
  cursor: default;
  user-select: none;

  .brand-text {
    font-size: var(--sc-font-lg);
    font-weight: 600;
    color: var(--sc-text);
    letter-spacing: -0.01em;
  }
}

.header-right {
  display: flex;
  align-items: center;
  gap: var(--sc-spacing-xs);
}

.lang-divider {
  color: var(--sc-text-muted);
  font-size: var(--sc-font-sm);
}
</style>
