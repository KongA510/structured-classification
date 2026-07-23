# 结构化分类查询界面

基于 Vue3 + Vite + TypeScript + Element Plus 构建的结构化文件分类查询系统。

## 功能特性

- 左侧分类树：多层级分类结构，点击节点查询对应数据
- 动态列定义：根据分类类型动态加载显示列
- 列头搜索：支持多列组合搜索
- 分页查询：支持 10/25/50/100 条每页
- 列冻结：默认冻结最左侧 2 列
- Excel 导出：支持导出当前页数据
- 列类型适配：Item 超链接、List 标签、Date 格式化

## 技术栈

- Vue 3.5 + Composition API
- TypeScript 5.8
- Vite 6
- Element Plus 2.10
- Pinia 3
- Vue Router 4
- vue-i18n 11
- SheetJS (xlsx)

## 开发

```bash
npm install
npm run dev      # 启动开发服务器 (port 5190)
npm run build    # 构建生产版本
npm run preview  # 预览构建结果
```

## 分支说明

- `main`：主分支，稳定版本
- `develop`：开发分支
