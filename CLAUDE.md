# Sonic Client Web 项目开发规范

## Speckit 文档语言规范

**所有 Speckit 生成的文档必须使用中文**，包括：

- `spec.md` - 功能规格说明书
- `plan.md` - 实施方案设计
- `tasks.md` - 任务分解清单
- `research.md` - 技术调研报告
- `data-model.md` - 数据模型设计
- `quickstart.md` - 快速入门指南
- `checklists/*.md` - 质量检查清单
- `contracts/*.md` - 接口契约文档

## 项目技术栈

- **框架**: Vue 3.2.14 + Vuex 4.0.2 + Vue Router 4.0.10
- **UI 库**: Element Plus 1.1.0-beta.24
- **构建工具**: Vite 2.5.10
- **代码规范**: ESLint + Prettier + AirBNB 配置
- **国际化**: vue-i18n (支持 en_US, zh_CN, zh_TW, ja_JP)
- **HTTP 客户端**: Axios 0.21.4
- **图表**: ECharts 5.3.0
- **代码编辑器**: CodeMirror 6 + vue-codemirror

## 项目核心原则 (宪法 v2.7.2)

### I. 组件优先架构
每个功能都构建为可复用的 Vue 3 组件；组件必须自包含（模板、脚本、样式集中放置）；每个组件职责单一，具有清晰的 props/emits 接口；避免深层组件嵌套（>3 层）；优先使用组合而非继承。

### II. 响应式状态管理 (不可协商)
所有共享状态通过 Vuex 管理；仅限 UI 相关的状态使用组件内部状态；永远不要直接修改 props - 使用 emits 与父组件通信；使用计算属性而非方法处理派生状态；监听器必须有明确的用途说明。

### III. API 契约一致性
所有 HTTP 请求使用 `src/http/axios.js` 中的中心化 axios 实例；请求/响应拦截器统一处理认证和错误；API 调用返回 Promise 并具有一致的错误处理；查询参数正确编码（尤其是日期时间）；响应数据结构在组件契约中记录。

### IV. Element Plus 集成标准
一致使用 Element Plus 组件（ElDialog, ElSwitch, ElTable 等）；遵循 Element Plus 属性约定（如 v-model 使用 `modelValue` 而非 `value`）；避免混用不同版本的 Element Plus；仅通过 `@element-plus/icons` 使用图标；自定义样式扩展 Element Plus 主题变量，不直接覆盖。

### V. 国际化就绪
所有用户可见文本使用 vue-i18n；永远不要在模板中硬编码文本；`src/locales/lang/` 中的语言文件支持 en_US, zh_CN, zh_TW, ja_JP；新功能同时为所有语言环境添加翻译；使用 `t()` 组合式 API 模式。

## 开发工作流

### 代码规范
- 提交前运行 `npm run eslint`
- Husky pre-commit hook 强制执行
- 单一职责函数；最多 3 个参数
- 使用命名导出而非默认导出
- 导入顺序：Vue → 第三方库 → 配置 → 组件 → 样式

### 组件开发流程
1. **创建**: 共享组件放在 `src/components/`，路由特定组件放在 `src/views/`
2. **Props 接口**: 使用 `defineProps` 明确定义类型
3. **Emits 接口**: 使用 `defineEmits` 定义所有发往父组件的事件
4. **模板**: 仅使用语义化 HTML + Element Plus 组件
5. **样式**: 使用 `<style lang="less" scoped>`
6. **测试**: 手动验证每个 props/emits 场景

## Speckit 命令参考

| 命令 | 说明 |
|------|------|
| `/speckit-constitution` | 创建或更新项目宪法 |
| `/speckit-specify` | 从自然语言描述创建功能规格书 |
| `/speckit-clarify` | 识别并澄清规格书模糊点 |
| `/speckit-plan` | 执行实施规划工作流 |
| `/speckit-tasks` | 生成任务分解清单 |
| `/speckit-implement` | 执行任务实施 |
| `/speckit-checklist` | 生成质量检查清单 |
| `/speckit-analyze` | 跨文档一致性分析 |
| `/speckit-taskstoissues` | 将任务转换为 GitHub Issues |

## 常用命令

```bash
# 开发环境
npm run dev

# 构建
npm run build

# 代码检查
npm run eslint
npm run eslint:quiet

# 预览构建
npm run serve
```
