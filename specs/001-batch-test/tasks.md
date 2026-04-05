# 任务清单：设备批量测试

**输入**: 设计文档来自 `/specs/001-batch-test/`  
**前置条件**: plan.md (必需), spec.md (必需), data-model.md  
**测试**: 本任务清单不包含专门的测试任务，采用手动验证方式

**组织方式**: 任务按用户故事分组，支持独立实现和测试每个故事

## 格式说明：`[ID] [P?] [Story] 描述`

- **[P]**: 可并行执行（不同文件，无依赖）
- **[Story]**: 属于哪个用户故事（如 US1, US2, US3）
- 包含精确文件路径

## 路径约定

- 单项目结构：`src/`, `tests/` 在仓库根目录
- 组件：`src/components/`
- 视图：`src/views/`
- Store 模块：`src/store/modules/`
- API 服务：`src/http/api/`

---

## Phase 1: 设置（共享基础设施）

**目的**: 项目初始化和基础结构

- [x] T001 [P] 确认项目结构符合 plan.md 定义
- [x] T002 [P] 确认 Vuex store 模块目录存在 `src/store/modules/`
- [x] T003 [P] 确认 API 服务目录存在 `src/http/api/`

---

## Phase 2: 基础任务（阻塞型前置条件）

**目的**: 所有用户故事开始前必须完成的核心基础设施

**⚠️ 关键**: 在此阶段完成前无法开始任何用户故事工作

- [x] T004 [P] 创建批量测试 API 服务基础结构 `src/http/api/batchTest.js`，导出空函数框架
- [x] T005 [P] 创建 Vuex store 模块骨架 `src/store/modules/batchTest.js`，定义基础 state 结构
- [x] T006 注册 store 模块到 `src/store/index.js`

**检查点**: 基础结构就绪，可以开始用户故事实现

---

## Phase 3: 用户故事 1 - 批量选择设备 (优先级：P1) 🎯 MVP

**目标**: 在设备列表页面添加批量测试 tab，支持通过勾选框选择多台设备

**独立测试**: 用户可以勾选/取消勾选设备，显示已选数量，支持全选/取消全选

### 用户故事 1 实现任务

- [x] T007 [P] [US1] 创建批量测试主组件 `src/components/BatchTestTab.vue` - 基础模板结构
- [x] T008 [P] [US1] 在 BatchTestTab.vue 中集成 Element Plus ElTable 组件显示设备列表
- [x] T009 [P] [US1] 在 ElTable 中添加 ElCheckbox 列支持设备多选
- [x] T010 [P] [US1] 在 ElTable 中添加全选复选框功能
- [x] T011 [US1] 实现设备选择状态管理 - 将 selectedDevices 绑定到 Vuex store
- [x] T012 [US1] 添加已选设备数量计数器显示
- [x] T013 [US1] 实现全选/取消全选按钮及逻辑
- [x] T014 [US1] 在 Devices.vue 中添加批量测试 tab 入口

**检查点**: 用户故事 1 完全独立可用，可演示设备多选功能

---

## Phase 4: 用户故事 2 - 选择测试脚本 (优先级：P1)

**目标**: 提供测试脚本选择器，用户可从现有用例中选择

**独立测试**: 用户可选择测试用例，系统验证脚本存在

### 用户故事 2 实现任务

- [x] T015 [P] [US2] 在 BatchTestTab.vue 中添加测试用例选择区域模板
- [x] T016 [P] [US2] 集成 Element Plus ElSelect 组件实现测试用例下拉选择器
- [x] T017 [P] [US2] 创建测试用例列表 API 调用函数 `src/http/api/batchTest.js` - getTestSuiteList
- [x] T018 [US2] 实现测试用例数据加载逻辑 - 从 API 获取并填充选择器
- [x] T019 [US2] 将 selectedTestSuite 绑定到 Vuex store
- [x] T020 [US2] 实现设备未选择时禁用脚本选择器的逻辑
- [x] T021 [US2] 添加选择器空状态提示文案

**检查点**: 用户故事 1 和 2 均可独立工作和测试

---

## Phase 5: 用户故事 3 - 执行批量测试 (优先级：P1) 🎯 MVP 完成

**目标**: 点击执行按钮后，在选中设备上并发执行测试，显示实时进度

**独立测试**: 用户点击执行后看到测试进度和完成后的结果汇总

### 用户故事 3 实现任务

- [x] T022 [P] [US3] 在 BatchTestTab.vue 中添加执行按钮和账号池配置区域
- [x] T023 [P] [US3] 创建账号池配置组件 `src/components/AccountPoolConfig.vue`
- [x] T024 [P] [US3] 实现账号列表 API 调用 `src/http/api/batchTest.js` - getAccountList
- [x] T025 [P] [US3] 实现创建批量任务 API 调用 `src/http/api/batchTest.js` - createBatchTask
- [x] T026 [US3] 实现账号选择和管理逻辑 - 用户可选择多个账号
- [x] T027 [US3] 实现执行按钮点击处理函数 - 调用 createBatchTask API
- [x] T028 [P] [US3] 创建批量测试进度组件 `src/components/BatchTestProgress.vue`
- [x] T029 [P] [US3] 在 BatchTestProgress.vue 中实现设备状态列表显示（等待中/执行中/成功/失败）
- [x] T030 [P] [US3] 实现任务进度 API 轮询函数 `src/http/api/batchTest.js` - getTaskProgress
- [x] T031 [US3] 实现进度轮询逻辑 - 每 3 秒调用 getTaskProgress 更新 Vuex state
- [x] T032 [US3] 实现执行汇总显示（成功数、失败数、总数）
- [x] T033 [US3] 实现终止测试功能 - 调用 stop API 并更新状态
- [x] T034 [US3] 实现设备断连重试逻辑显示（重试计数 0-3）

**检查点**: MVP 完成 - 用户可以选择设备、选择脚本、配置账号、执行测试并查看进度

---

## Phase 6: 用户故事 4 - 查看批量测试报告 (优先级：P2)

**目标**: 测试完成后可查看详细的批量测试报告和单设备日志

**独立测试**: 用户点击某台设备查看详细执行日志

### 用户故事 4 实现任务

- [x] T035 [P] [US4] 在 BatchTestProgress.vue 中添加完成状态的结果汇总面板
- [x] T036 [P] [US4] 实现失败设备高亮显示和错误信息展示
- [x] T037 [P] [US4] 创建设备详情对话框组件用于显示单设备报告
- [x] T038 [P] [US4] 实现获取设备执行日志 API 调用 `src/http/api/batchTest.js` - getDeviceLog
- [x] T039 [US4] 实现点击设备查看详细报告交互逻辑
- [x] T040 [US4] 实现测试报告弹窗展示 - 包含设备信息、执行步骤、耗时、截图链接
- [x] T041 [US4] 实现历史记录入口 - 在 Devices.vue 或单独页面查看历史批量任务

**检查点**: 所有用户故事独立可用

---

## Phase 7: 完善与跨模块关注

**目的**: 改进和跨用户故事的优化

- [x] T042 [P] 添加国际化文案到 `src/locales/lang/zh_CN.js`, `src/locales/lang/en_US.js` 等
- [ ] T043 [P] 实现用户离开页面后任务后台执行的持久化逻辑（localStorage 存储 taskId）
- [ ] T044 实现页面恢复时从历史记录恢复任务进度的逻辑
- [ ] T045 代码审查和 ESLint 检查修复
- [ ] T046 手动测试完整流程并修复发现的问题
- [ ] T047 性能优化 - 大量设备时的列表渲染优化

---

## 依赖与执行顺序

### Phase 依赖

- **Phase 1 (Setup)**: 无依赖 - 可立即开始
- **Phase 2 (Foundational)**: 依赖 Phase 1 完成 - 阻塞所有用户故事
- **Phase 3-6 (用户故事)**: 均依赖 Phase 2 完成
  - 用户故事可按优先级顺序执行（P1 → P1 → P1 → P2）
  - 或团队有足够人手时可并行开发（不同开发者负责不同故事）
- **Phase 7 (完善)**: 依赖所有用户故事完成

### 用户故事依赖

- **用户故事 1 (P1)**: Phase 2 完成后可开始 - 无其他故事依赖
- **用户故事 2 (P1)**: Phase 2 完成后可开始 - 可并行 US1
- **用户故事 3 (P1)**: 依赖 US1 和 US2 完成（需要设备选择和脚本选择）
- **用户故事 4 (P2)**: 依赖 US3 完成（需要先有执行结果）

### 各阶段内部

- 标记 [P] 的任务可并行执行
- 同故事内的任务按顺序执行（依赖前序任务输出）
- 不同故事间无文件冲突的任务可并行

### 并行机会示例

**用户故事 1 并行任务**:
```bash
# 可同时执行
T007 - 创建 BatchTestTab.vue 基础结构
T008 - 集成 ElTable 组件
T009 - 添加 ElCheckbox 列
T014 - 在 Devices.vue 添加 tab 入口
```

**用户故事 2 并行任务**:
```bash
# 可同时执行
T015 - 添加测试用例选择区域模板
T016 - 集成 ElSelect 组件
T017 - 创建 API 调用函数
```

**用户故事 3 并行任务**:
```bash
# 可同时执行
T023 - 创建 AccountPoolConfig.vue
T028 - 创建 BatchTestProgress.vue
T029 - 实现设备状态列表
T024/T025 - API 函数实现
```

---

## 实现策略

### MVP 优先（用户故事 1+2+3）

1. 完成 Phase 1: Setup
2. 完成 Phase 2: Foundational
3. 完成 Phase 3: 用户故事 1（设备多选）
4. 完成 Phase 4: 用户故事 2（脚本选择）
5. 完成 Phase 5: 用户故事 3（执行 + 进度）
6. **停止并验证**: 测试 MVP 完整流程
7. 部署/演示 MVP

### 增量交付

1. Phase 1 + Phase 2 → 基础就绪
2. + 用户故事 1 → 设备选择可用（部分价值）
3. + 用户故事 2 → 脚本选择可用（部分价值）
4. + 用户故事 3 → 完整 MVP → 部署/演示
5. + 用户故事 4 → 报告功能 → 完整功能

### 并行团队策略

多开发者场景：
- 开发者 A: Phase 2 + 用户故事 1
- 开发者 B: 用户故事 2
- 开发者 C: 用户故事 3（需等待 US1/US2 基础组件）
- 开发者 D: 用户故事 4（最后介入）

---

## 注释

- [P] 任务 = 不同文件，无依赖
- [Story] 标签用于追踪任务到具体用户故事
- 每个用户故事应独立可完成和测试
- 每个任务或逻辑分组后提交代码
- 在任何检查点停止验证用户故事独立性

---

## 任务统计

| 阶段 | 任务数 | 说明 |
|------|--------|------|
| Phase 1: Setup | 3 | 项目结构确认 |
| Phase 2: Foundational | 3 | 基础架构 |
| Phase 3: US1 | 8 | 批量选择设备 |
| Phase 4: US2 | 7 | 选择测试脚本 |
| Phase 5: US3 | 13 | 执行批量测试 |
| Phase 6: US4 | 7 | 查看测试报告 |
| Phase 7: Polish | 6 | 完善优化 |
| **总计** | **47** | |

### 并行机会

- Phase 1: 3 个任务全部可并行
- Phase 2: T004/T005 可并行，T006 需等待
- Phase 3: T007-T010 可并行，T011-T014 需等待
- Phase 4: T015-T017 可并行
- Phase 5: T023/T024/T025/T028/T029 可并行
- Phase 6: T035-T038 可并行

### MVP 范围

最小可行产品包含 Phase 1 → Phase 5，共 34 个任务，交付：
- 设备多选功能
- 测试脚本选择
- 账号池配置
- 批量执行 + 实时进度
