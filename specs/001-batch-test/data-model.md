# 数据模型：设备批量测试

**版本**: 1.0  
**创建日期**: 2026-04-05  
**关联文档**: [spec.md](./spec.md), [plan.md](./plan.md)

## 实体定义

### 1. 批量测试任务 (BatchTestTask)

代表一次批量测试执行实例。

| 字段 | 类型 | 说明 |
|------|------|------|
| taskId | String | 任务唯一标识（UUID） |
| testSuiteId | Number | 测试套件 ID |
| testSuiteName | String | 测试套件名称 |
| deviceIds | Array<Number> | 选中的设备 ID 列表 |
| accountIds | Array<Number> | 使用的账号 ID 列表 |
| status | String | 任务状态：pending/running/completed/failed/stopped |
| createdAt | Date | 任务创建时间 |
| startedAt | Date | 任务开始执行时间 |
| completedAt | Date | 任务完成时间 |
| createdBy | Number | 创建用户 ID |
| deviceType | String | 设备类型：android/ios |
| totalDevices | Number | 设备总数 |
| successCount | Number | 成功设备数 |
| failedCount | Number | 失败设备数 |
| stoppedCount | Number | 停止设备数 |

**状态流转**:
```
pending → running → completed
                     → failed
                     → stopped
```

### 2. 设备执行记录 (DeviceExecutionRecord)

批量测试任务中单台设备的执行详情。

| 字段 | 类型 | 说明 |
|------|------|------|
| recordId | String | 记录唯一标识 |
| taskId | String | 所属任务 ID |
| deviceId | Number | 设备 ID |
| deviceName | String | 设备名称 |
| accountId | Number | 分配的账号 ID |
| status | String | 执行状态：waiting/running/success/failed/retrying/stopped |
| progress | Number | 执行进度（0-100） |
| retryCount | Number | 重试次数（0-3） |
| errorMessage | String | 错误信息（如有） |
| startedAt | Date | 开始执行时间 |
| completedAt | Date | 完成时间 |
| duration | Number | 执行耗时（毫秒） |
| logUrl | String | 执行日志 URL |
| reportUrl | String | 测试报告 URL |

**状态流转**:
```
waiting → running → success
                → failed → retrying → running (最多 3 次)
                → stopped
```

### 3. 测试账号 (TestAccount)

用于批量测试的账号配置。

| 字段 | 类型 | 说明 |
|------|------|------|
| id | Number | 账号 ID |
| username | String | 账号用户名 |
| password | String | 账号密码（加密存储） |
| status | String | 状态：idle/in-use/error |
| deviceType | String | 适用设备类型：android/ios/all |
| description | String | 账号描述/备注 |
| createdAt | Date | 创建时间 |
| lastUsedAt | Date | 最后使用时间 |
| usageCount | Number | 使用次数统计 |

### 4. 账号池 (AccountPool)

用户配置的账号集合。

| 字段 | 类型 | 说明 |
|------|------|------|
| id | Number | 账号池 ID |
| name | String | 账号池名称 |
| accountIds | Array<Number> | 包含的账号 ID 列表 |
| deviceType | String | 适用设备类型 |
| createdBy | Number | 创建用户 ID |
| createdAt | Date | 创建时间 |

## 关系定义

```
BatchTestTask (1) ─────< (N) DeviceExecutionRecord
                        │
                        │ (references)
                        ▼
AccountPool (1) ────────< (N) TestAccount
```

- **任务与执行记录**: 一对多关系，一个批量测试任务包含多条设备执行记录
- **账号池与账号**: 一对多关系，一个账号池包含多个测试账号
- **任务与账号池**: 多对一关系，任务引用账号池中的账号

## 前端状态模型 (Vuex)

```javascript
{
  // 批量测试模块
  batchTest: {
    // UI 状态
    currentTab: 'batch',              // 当前激活的 tab
    
    // 选择状态
    selectedDevices: [],              // Array<Number> 已选设备 ID
    selectedTestSuite: null,          // Number 选中的测试套件 ID
    selectedAccountPool: null,        // Number 选中的账号池 ID
    
    // 账号池
    accountPool: {                    // TestAccount[] 当前账号列表
      accounts: [],
      concurrentLimit: 0              // 并发数 = accounts.length
    },
    
    // 任务状态
    activeTask: null,                 // BatchTestTask 当前执行任务
    taskProgress: {                   // 实时进度
      taskId: null,
      status: 'idle',                 // idle/pending/running/completed
      deviceRecords: [],              // DeviceExecutionRecord[]
      summary: {
        total: 0,
        waiting: 0,
        running: 0,
        success: 0,
        failed: 0,
        stopped: 0
      }
    },
    
    // 历史记录
    historyTasks: []                  // BatchTestTask[] 历史任务列表
  }
}
```

## API 响应模型

### 创建任务响应
```json
{
  "code": 0,
  "data": {
    "taskId": "uuid-string",
    "status": "pending"
  }
}
```

### 任务进度响应
```json
{
  "code": 0,
  "data": {
    "taskId": "uuid-string",
    "status": "running",
    "summary": {
      "total": 10,
      "success": 3,
      "failed": 1,
      "running": 6
    },
    "deviceRecords": [
      {
        "deviceId": 1001,
        "deviceName": "iPhone 12",
        "status": "running",
        "progress": 45,
        "retryCount": 0
      }
    ]
  }
}
```

### 账号列表响应
```json
{
  "code": 0,
  "data": {
    "accounts": [
      {
        "id": 1,
        "username": "test001",
        "deviceType": "android",
        "status": "idle"
      }
    ]
  }
}
```
