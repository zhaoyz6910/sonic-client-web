# 实施方案：设备批量测试

**分支**: `001-batch-test` | **日期**: 2026-04-05 | **规格**: [spec.md](file:///home/zhaoyuze/VsCodeProject/sonic-client-web/specs/001-batch-test/spec.md)  
**输入**: 功能规格说明书 from `/specs/001-batch-test/spec.md`

## 摘要

在设备列表页面添加"批量测试"tab，允许测试工程师选择多台设备并使用配置的账号池并发执行相同的测试脚本。核心需求包括：设备多选 UI、测试脚本选择器、账号池配置、并发执行引擎、实时进度跟踪和测试结果汇总。

## 技术上下文

**语言/版本**: JavaScript (ES6+), Vue 3.2.14  
**主要依赖**: Element Plus 1.1.0-beta.24, Vuex 4.0.2, Axios 0.21.4  
**存储**: 本地存储（账号池配置）, 服务端 API（测试任务管理）  
**测试**: 手动测试验证，浏览器端功能测试  
**目标平台**: Web 浏览器（Chrome, Firefox, Safari）  
**项目类型**: Web 应用（前端 SPA）  
**性能目标**: 支持最多 20 个并发测试任务，UI 响应延迟 < 200ms  
**约束**: 保持与现有设备管理/测试用例模块的兼容性，iOS 和 Android 分开执行  
**规模/范围**: 单个功能模块，影响设备列表页面和测试执行服务

## 宪法检查

*GATE: 必须在 Phase 0 研究前通过。Phase 1 设计后重新检查。*

### 原则合规性验证

| 原则 | 检查项 | 状态 | 说明 |
|------|--------|------|------|
| I. 组件优先架构 | 批量测试功能是否封装为独立组件？ | ✅ 通过 | 新建 BatchTestTab 组件，自包含模板/脚本/样式 |
| II. 响应式状态管理 | 设备选择状态、测试进度是否通过 Vuex 管理？ | ✅ 通过 | 使用 Vuex store 管理批量测试任务状态 |
| III. API 契约一致性 | HTTP 请求是否使用中心化 axios 实例？ | ✅ 通过 | 所有 API 调用通过 src/http/axios.js |
| IV. Element Plus 集成标准 | UI 组件是否使用 Element Plus？ | ✅ 通过 | ElCheckbox, ElTable, ElSelect 等 |
| V. 国际化就绪 | 用户可见文本是否使用 vue-i18n？ | ✅ 通过 | 所有文案使用 t() 函数 |

### 宪法 gates 评估

- **Gate 1: 组件架构** - ✅ 通过（无违反）
- **Gate 2: 状态管理** - ✅ 通过（Vuex 集中管理）
- **Gate 3: 复杂度** - ✅ 通过（无新增项目/依赖）

**结论**: 所有宪法原则均得到遵循，无需复杂度追踪表。

## 项目结构

### 文档（本功能）

```text
specs/001-batch-test/
├── plan.md              # 本文件
├── spec.md              # 功能规格说明书
├── data-model.md        # Phase 1 输出
└── tasks.md             # Phase 2 输出 (/speckit.tasks 命令)
```

### 源代码（仓库根目录）

```text
src/
├── views/
│   └── Devices.vue              # 修改：添加批量测试 tab
├── components/
│   ├── BatchTestTab.vue         # 新建：批量测试主组件
│   ├── DeviceMultiSelect.vue    # 新建：设备多选组件
│   ├── AccountPoolConfig.vue    # 新建：账号池配置组件
│   └── BatchTestProgress.vue    # 新建：批量测试进度组件
├── store/
│   └── modules/
│       └── batchTest.js         # 新建：批量测试 Vuex 模块
└── http/
    └── api/
        └── batchTest.js         # 新建：批量测试 API 服务

```

**结构决策**: 采用单项目结构（默认选项），符合现有 Sonic Client Web 项目架构。新增组件遵循项目约定：共享组件在 `src/components/`，路由特定视图在 `src/views/`。

## 复杂度追踪

> **仅当宪法检查有违反且需要证明合理性时填写**

本功能无宪法违反，无需填写。

## Phase 0: 技术调研

### 需要调研的技术点

1. **并发任务管理**: 前端如何管理多个并发测试任务的状态跟踪
2. **账号池数据结构**: 如何高效存储和分配账号给设备
3. **实时进度更新**: WebSocket 轮询 vs 定时轮询的选择

### 调研发现

#### 并发任务管理

**决策**: 使用 Vuex 模块管理任务状态，每个任务独立 state 对象

**理由**: 
- Vuex 提供响应式状态管理，符合宪法原则 II
- 组件可以订阅任务状态变化自动更新 UI
- 支持多个组件同时访问任务状态（进度条、结果汇总）

**替代方案**:
- 方案 A: 组件本地状态 - 无法跨组件共享
- 方案 B: 事件总线 - 状态流不清晰，难以调试

#### 账号池数据结构

**决策**: 使用数组存储账号对象，支持增删改查操作

```javascript
{
  accounts: [
    { id: 1, username: 'test001', password: '***', status: 'idle' },
    { id: 2, username: 'test002', password: '***', status: 'in-use' }
  ]
}
```

**理由**: 
- 数组结构简单直观
- 支持动态添加/删除账号
- status 字段追踪账号使用状态

#### 实时进度更新

**决策**: 采用定时轮询（每 3 秒）获取任务进度

**理由**: 
- 与现有 Sonic 平台保持一致（现有测试任务使用轮询）
- 实现简单，无需额外 WebSocket 依赖
- 3 秒间隔平衡了实时性和服务器负载

## Phase 1: 设计与契约

### 数据模型

详见 `data-model.md`

### 接口契约

#### 批量测试相关 API

**创建批量测试任务**
```
POST /api/batch-tests
Request: { testSuiteId, deviceIds, accountIds }
Response: { taskId, status: 'pending' }
```

**获取任务进度**
```
GET /api/batch-tests/:taskId/progress
Response: { 
  taskId, 
  status: 'running'|'completed'|'failed',
  devices: [
    { deviceId, status: 'waiting'|'running'|'success'|'failed', progress: 0-100 }
  ]
}
```

**终止任务**
```
POST /api/batch-tests/:taskId/stop
Response: { taskId, status: 'stopped' }
```

#### 前端 Vuex Store 结构

```javascript
// store/modules/batchTest.js
state: {
  currentTab: 'batch',           // 当前 tab
  selectedDevices: [],           // 已选设备 ID 列表
  selectedTestSuite: null,       // 选中的测试套件
  accountPool: [],               // 账号池
  activeTask: null,              // 当前执行任务
  taskProgress: {                // 任务进度
    taskId: null,
    status: 'idle',
    devices: []
  }
}
```

### 快速入门（测试场景）

1. **基本流程**:
   - 进入设备列表 → 点击"批量测试"tab
   - 勾选 3-5 台设备
   - 选择测试套件
   - 配置 3 个测试账号
   - 点击"执行测试"
   - 观察进度条和状态更新
   - 测试完成后查看汇总结果

2. **异常场景**:
   - 设备断连 → 显示"重试中"，3 次后标记失败
   - 用户离开页面 → 任务后台执行，返回后从历史记录恢复
   - 终止测试 → 点击"停止"按钮，所有设备停止执行

## 宪法检查（设计后复核）

| 原则 | 设计复核 | 状态 |
|------|----------|------|
| I. 组件优先架构 | BatchTestTab 等 4 个组件均为独立可复用组件 | ✅ 通过 |
| II. 响应式状态管理 | Vuex 模块管理所有共享状态 | ✅ 通过 |
| III. API 契约一致性 | 使用 axios.js，统一错误处理 | ✅ 通过 |
| IV. Element Plus 集成 | 使用 ElCheckbox/ElTable/ElSelect | ✅ 通过 |
| V. 国际化就绪 | 所有文案使用 t() 函数 | ✅ 通过 |

**最终结论**: 设计方案完全符合宪法要求。
