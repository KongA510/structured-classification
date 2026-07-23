# 开发日志

## 2024-07-24

### 新增功能

#### 1. 新增按钮
- 在右上角操作栏"重置"按钮右侧添加"新增"按钮（绿色，Plus 图标）
- 文件：`src/views/ClassificationView.vue`
- 点击事件：`handleAddNew()` — 预留 TODO，后续接入新增对话框

#### 2. 状态颜色区分
- 状态列（`f_list` 类型）现在根据状态值显示不同颜色：
  - **新建立** — 蓝色（蓝底蓝字）
  - **审核中** — 橙色（橙底橙字）+ Element Plus `warning` 类型
  - **已发行** — 绿色（绿底绿字）+ Element Plus `success` 类型
  - **停用** — 红色（红底红字）+ Element Plus `danger` 类型
- 文件：`src/components/classification/DataTable.vue`
- 使用 `getStatusType()` 映射 Element Plus Tag type，`getStatusClass()` 映射自定义 CSS 类名
- 通过 `--el-tag-bg-color`、`--el-tag-border-color`、`--el-tag-text-color` CSS 变量实现精细颜色控制

#### 3. 状态值更新
- Mock 数据状态选项更新为：`新建立`、`审核中`、`已发行`、`停用`
- 文件：`src/mock/data.ts`
- i18n 国际化同步更新（zh-CN / en-US）
- 文件：`src/locales/zh-CN.ts`, `src/locales/en-US.ts`

### 修改文件清单
| 文件 | 改动 |
|------|------|
| `src/views/ClassificationView.vue` | 新增 Plus 图标导入 + 新增按钮 + handleAddNew 方法 |
| `src/components/classification/DataTable.vue` | f_list 列颜色映射逻辑 + 自定义 CSS |
| `src/mock/data.ts` | STATUS_OPTIONS 改为新状态值 |
| `src/locales/zh-CN.ts` | 状态 i18n key 更新 |
| `src/locales/en-US.ts` | 状态 i18n key 更新 |
