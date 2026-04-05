<template>
  <div class="batch-test-tab">
    <!-- 设备列表区域 -->
    <el-card class="device-list-card">
      <template #header>
        <div class="card-header">
          <span>{{ t('batchTest.deviceList') }}</span>
          <div class="header-actions">
            <el-button
              size="small"
              @click="toggleSelectAll"
            >
              {{ isAllSelected ? t('batchTest.deselectAll') : t('batchTest.selectAll') }}
            </el-button>
            <el-tag type="info">
              {{ t('batchTest.selectedCount', { count: selectedDevices.length }) }}
            </el-tag>
          </div>
        </div>
      </template>

      <el-table
        ref="deviceTableRef"
        :data="deviceList"
        @selection-change="handleSelectionChange"
        border
        stripe
        style="width: 100%"
      >
        <el-table-column
          type="selection"
          width="55"
        />
        <el-table-column
          prop="id"
          :label="t('devices.id')"
          width="80"
        />
        <el-table-column
          prop="name"
          :label="t('devices.name')"
        />
        <el-table-column
          prop="platform"
          :label="t('devices.type')"
          width="100"
        >
          <template #default="{ row }">
            <el-tag :type="row.platform === 1 ? 'success' : 'primary'" size="small">
              <span v-if="row.platform === 1">{{ t('devices.filter.platform.ANDROID') }}</span>
              <span v-else-if="row.platform === 2">{{ t('devices.filter.platform.IOS') }}</span>
              <span v-else-if="row.platform === 3">{{ t('devices.filter.platform.HARMONY') }}</span>
              <span v-else>{{ row.platform }}</span>
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column
          prop="status"
          :label="t('devices.statusLabel')"
          width="100"
        >
          <template #default="{ row }">
            <el-tag :type="getStatusLabelType(row.status)" size="small">
              {{ getStatusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column
          prop="version"
          :label="t('devices.version')"
          width="100"
        />
        <el-table-column
          prop="manufacturer"
          :label="t('devices.manufacturer')"
          width="120"
        />
      </el-table>
    </el-card>

    <!-- 测试脚本选择区域 -->
    <el-card class="test-suite-card mt-4">
      <template #header>
        <div class="card-header">
          <span>{{ t('batchTest.testSuiteSelect') }}</span>
        </div>
      </template>

      <el-select
        v-model="selectedTestSuiteId"
        :placeholder="t('batchTest.testSuitePlaceholder')"
        :disabled="selectedDevices.length === 0 || isExecuting"
        filterable
        style="width: 100%"
        @change="handleTestSuiteChange"
      >
        <el-option
          v-for="suite in testSuiteList"
          :key="suite.id"
          :label="suite.name"
          :value="suite.id"
        >
          <span style="float: left">{{ suite.name }}</span>
          <span style="float: right; color: #8492a6; font-size: 13px">
            {{ suite.caseCount }} {{ t('suite.selectedCase') }}
          </span>
        </el-option>
      </el-select>
    </el-card>

    <!-- 账号池配置区域 -->
    <el-card class="account-pool-card mt-4">
      <template #header>
        <div class="card-header">
          <span>{{ t('batchTest.accountPool') }}</span>
          <el-tag type="warning">
            {{ t('batchTest.selectedCount', { count: selectedAccountIds.length }) }}
          </el-tag>
        </div>
      </template>

      <el-select
        v-model="selectedAccountIds"
        :placeholder="t('batchTest.accountPlaceholder')"
        :disabled="isExecuting"
        multiple
        collapse-tags
        collapse-tags-tooltip
        style="width: 100%"
      >
        <el-option
          v-for="account in accountList"
          :key="account.id"
          :label="account.username"
          :value="account.id"
        >
          <span>{{ account.username }}</span>
          <el-tag v-if="account.deviceType" size="small" style="margin-left: 8px">
            {{ account.deviceType }}
          </el-tag>
        </el-option>
      </el-select>

      <el-alert
        v-if="selectedAccountIds.length > 0"
        :title="t('batchTest.concurrentTip', { count: selectedAccountIds.length })"
        type="warning"
        show-icon
        class="mt-4"
        :closable="false"
      />
    </el-card>

    <!-- 执行按钮区域 -->
    <div class="action-bar mt-4">
      <el-button
        type="primary"
        size="large"
        :disabled="!canExecute"
        :loading="isExecuting"
        @click="handleExecute"
      >
        {{ isExecuting ? t('batchTest.executing') : t('batchTest.executeButton') }}
      </el-button>

      <el-button
        v-if="isExecuting"
        type="danger"
        size="large"
        @click="handleStop"
      >
        {{ t('batchTest.stopButton') }}
      </el-button>
    </div>

    <!-- 执行进度区域 -->
    <el-card v-if="isExecuting || taskCompleted" class="progress-card mt-4">
      <template #header>
        <div class="card-header">
          <span>{{ t('batchTest.progress') }}</span>
          <el-tag :type="getProgressTagType">
            {{ getProgressStatusText }}
          </el-tag>
        </div>
      </template>

      <!-- 执行汇总 -->
      <div class="summary-bar">
        <el-tag type="info">{{ t('batchTest.total') }}: {{ taskSummary.total }}</el-tag>
        <el-tag type="success">{{ t('batchTest.success') }}: {{ taskSummary.success }}</el-tag>
        <el-tag type="danger">{{ t('batchTest.failed') }}: {{ taskSummary.failed }}</el-tag>
        <el-tag type="warning">{{ t('batchTest.running') }}: {{ taskSummary.running }}</el-tag>
        <el-tag type="info">{{ t('batchTest.waiting') }}: {{ taskSummary.waiting }}</el-tag>
      </div>

      <!-- 设备进度列表 -->
      <el-table :data="deviceRecords" style="margin-top: 16px" border stripe @row-click="handleRowClick">
        <el-table-column prop="deviceName" :label="t('devices.name')" />
        <el-table-column prop="status" :label="t('batchTest.deviceStatus')" width="100">
          <template #default="{ row }">
            <el-tag :type="getDeviceStatusTagType(row.status)" size="small">
              {{ getDeviceStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="progress" :label="t('batchTest.progress')" width="150">
          <template #default="{ row }">
            <el-progress
              :percentage="row.progress"
              :status="row.status === 'success' ? 'success' : row.status === 'failed' ? 'exception' : ''"
            />
          </template>
        </el-table-column>
        <el-table-column prop="retryCount" :label="t('batchTest.retryCount')" width="80">
          <template #default="{ row }">
            <span v-if="row.retryCount > 0">{{ row.retryCount }}/3</span>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column :label="t('batchTest.operations')" width="100" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.status === 'success' || row.status === 'failed'"
              type="primary"
              size="small"
              @click.stop="viewDeviceReport(row)"
            >
              {{ t('batchTest.viewReport') }}
            </el-button>
            <span v-else>-</span>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>

  <!-- 设备详情对话框 -->
  <el-dialog
    v-model="deviceDialogVisible"
    :title="t('batchTest.deviceReportTitle')"
    width="800px"
    :close-on-click-modal="false"
  >
    <div v-loading="dialogLoading" class="dialog-loading" style="min-height: 200px">
      <p>{{ t('batchTest.loadingReport') }}</p>
    </div>
    <div v-if="!dialogLoading" class="device-report">
      <!-- 设备基本信息 -->
      <el-descriptions :title="t('batchTest.deviceInfo')" :column="2" border>
        <el-descriptions-item :label="t('devices.id')">{{ currentDevice?.deviceId }}</el-descriptions-item>
        <el-descriptions-item :label="t('devices.name')">{{ currentDevice?.deviceName }}</el-descriptions-item>
        <el-descriptions-item :label="t('devices.type')">{{ currentDevice?.deviceType }}</el-descriptions-item>
        <el-descriptions-item :label="t('batchTest.execStatus')">{{ getDeviceStatusText(currentDevice?.status) }}</el-descriptions-item>
        <el-descriptions-item :label="t('batchTest.progress')">{{ currentDevice?.progress }}%</el-descriptions-item>
        <el-descriptions-item :label="t('batchTest.retryCount')">
          {{ currentDevice?.retryCount > 0 ? currentDevice.retryCount + '/3' : '-' }}
        </el-descriptions-item>
      </el-descriptions>

      <!-- 执行步骤 -->
      <div class="report-section">
        <h4>{{ t('batchTest.execSteps') }}</h4>
        <el-timeline>
          <el-timeline-item
            v-for="(step, index) in executionSteps"
            :key="index"
            :type="step.status === 'success' ? 'success' : step.status === 'failed' ? 'danger' : 'primary'"
            :timestamp="step.time"
            placement="top"
          >
            <el-card>
              <p>{{ step.description }}</p>
              <el-tag v-if="step.status" :type="step.status === 'success' ? 'success' : 'danger'" size="small">
                {{ step.status === 'success' ? t('batchTest.success') : t('batchTest.failed') }}
              </el-tag>
            </el-card>
          </el-timeline-item>
        </el-timeline>
      </div>

      <!-- 错误信息 -->
      <el-alert
        v-if="currentDevice?.errorMessage"
        :title="t('batchTest.errorInfo')"
        type="error"
        :closable="false"
        show-icon
      >
        <pre class="error-message">{{ currentDevice.errorMessage }}</pre>
      </el-alert>

      <!-- 截图链接 -->
      <div v-if="currentDevice?.screenshots && currentDevice.screenshots.length > 0" class="report-section">
        <h4>{{ t('batchTest.screenshots') }}</h4>
        <el-row :gutter="16">
          <el-col v-for="(screenshot, index) in currentDevice.screenshots" :key="index" :span="6">
            <el-image
              :src="screenshot.url"
              :preview-src-list="[screenshot.url]"
              fit="cover"
              style="width: 100%; height: 120px; cursor: pointer"
            >
              <template #placeholder>
                <div style="display: flex; justify-content: center; align-items: center; height: 120px; background: #f5f7fa">
                  {{ t('batchTest.loading') }}
                </div>
              </template>
            </el-image>
            <p style="text-align: center; font-size: 12px; margin-top: 4px;">{{ screenshot.name }}</p>
          </el-col>
        </el-row>
      </div>
    </div>

    <template #footer>
      <el-button @click="deviceDialogVisible = false">
        {{ t('common.close') }}
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';
import { useStore } from 'vuex';
import { useI18n } from 'vue-i18n';
import $http from '@/http/axios';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getDeviceLog } from '@/http/api/batchTest';

const store = useStore();
const { t } = useI18n();

// 设备列表
const deviceList = ref([]);
const deviceTableRef = ref(null);

// 测试套件相关
const testSuiteList = ref([]);
const selectedTestSuiteId = ref(null);
const currentTestSuiteName = ref('');

// 账号池相关
const accountList = ref([]);
const selectedAccountIds = ref([]);

// 执行状态
const isExecuting = ref(false);
const taskCompleted = ref(false);
const pollingTimer = ref(null);

// 任务进度
const taskSummary = ref({
  total: 0,
  waiting: 0,
  running: 0,
  success: 0,
  failed: 0,
  stopped: 0,
});
const deviceRecords = ref([]);

// 设备详情对话框
const deviceDialogVisible = ref(false);
const dialogLoading = ref(false);
const currentDevice = ref(null);
const executionSteps = ref([]);

// 计算属性
const selectedDevices = computed(() => store.state.batchTest.selectedDevices);
const isAllSelected = computed(() => {
  return deviceList.value.length > 0 &&
         selectedDevices.value.length === deviceList.value.length;
});

const canExecute = computed(() => {
  return selectedDevices.value.length > 0 &&
         selectedTestSuiteId.value &&
         selectedAccountIds.value.length > 0 &&
         !isExecuting.value;
});

const getProgressTagType = computed(() => {
  if (taskSummary.value.failed > 0) return 'danger';
  if (taskSummary.value.running > 0) return 'warning';
  if (taskSummary.value.success === taskSummary.value.total) return 'success';
  return 'info';
});

const getProgressStatusText = computed(() => {
  if (taskSummary.value.running > 0) return t('batchTest.executing');
  if (taskSummary.value.success === taskSummary.value.total && taskSummary.value.total > 0) {
    return t('batchTest.success');
  }
  if (taskSummary.value.failed > 0) return t('batchTest.failed');
  return t('batchTest.waiting');
});

// 获取设备列表
const fetchDeviceList = async () => {
  try {
    const response = await $http.get('/controller/devices/list', {
      params: {
        page: 1,
        pageSize: 1000, // 获取所有设备
      },
    });
    if (response.code === 2000) {
      // 如果是分页返回，取 content 数组；如果直接返回数组，直接使用
      deviceList.value = response.data?.content || response.data || [];
    }
  } catch (error) {
    ElMessage.error(t('batchTest.fetchDeviceError'));
  }
};

// 获取测试套件列表
const fetchTestSuiteList = async () => {
  try {
    const response = await $http.get('/controller/testSuites/list');
    if (response.code === 2000) {
      testSuiteList.value = response.data || [];
    }
  } catch (error) {
    ElMessage.error(t('suite.fetch.error'));
  }
};

// 获取账号列表
const fetchAccountList = async () => {
  try {
    const response = await $http.get('/controller/accountBooks/list');
    if (response.code === 2000) {
      accountList.value = response.data || [];
    }
  } catch (error) {
    ElMessage.error(t('accountPool.fetch.error'));
  }
};

// 处理选择变化
const handleSelectionChange = (selection) => {
  const deviceIds = selection.map(device => device.id);
  store.dispatch('batchTest/updateSelectedDevices', deviceIds);
};

// 处理测试套件选择
const handleTestSuiteChange = (value) => {
  const selectedSuite = testSuiteList.value.find(suite => suite.id === value);
  if (selectedSuite) {
    currentTestSuiteName.value = selectedSuite.name;
    store.dispatch('batchTest/selectTestSuite', selectedSuite);
  }
};

// 监听设备选择，清空测试套件选择
watch(selectedDevices, (newVal) => {
  if (newVal.length === 0) {
    selectedTestSuiteId.value = null;
    currentTestSuiteName.value = '';
    store.dispatch('batchTest/selectTestSuite', null);
  }
});

// 全选/取消全选
const toggleSelectAll = () => {
  if (!deviceTableRef.value) return;

  if (isAllSelected.value) {
    deviceTableRef.value.clearSelection();
  } else {
    deviceList.value.forEach((row) => {
      deviceTableRef.value.toggleRowSelection(row, true);
    });
  }
};

// 获取状态标签
const getStatusLabel = (status) => {
  const statusMap = {
    ONLINE: t('devices.status.online'),
    DEBUGGING: t('devices.status.debugging'),
    TESTING: t('devices.status.testing'),
    ERROR: t('devices.status.error'),
    OFFLINE: t('devices.status.offline'),
    DISCONNECTED: t('devices.status.disconnected'),
    UNAUTHORIZED: t('devices.status.unauthorized'),
  };
  return statusMap[status] || status;
};

// 获取状态标签类型
const getStatusLabelType = (status) => {
  const typeMap = {
    ONLINE: 'success',
    DEBUGGING: 'warning',
    TESTING: 'warning',
    ERROR: 'danger',
    OFFLINE: 'info',
    DISCONNECTED: 'info',
    UNAUTHORIZED: 'warning',
  };
  return typeMap[status] || 'info';
};

// 获取设备执行状态文本
const getDeviceStatusText = (status) => {
  const statusMap = {
    waiting: t('batchTest.waiting'),
    running: t('batchTest.running'),
    success: t('batchTest.success'),
    failed: t('batchTest.failed'),
    retrying: t('batchTest.retrying'),
    stopped: t('batchTest.stopped'),
  };
  return statusMap[status] || status;
};

// 获取设备执行状态标签类型
const getDeviceStatusTagType = (status) => {
  const typeMap = {
    waiting: 'info',
    running: 'warning',
    success: 'success',
    failed: 'danger',
    retrying: 'warning',
    stopped: 'info',
  };
  return typeMap[status] || 'info';
};

// 执行批量测试
const handleExecute = async () => {
  if (!canExecute.value) return;

  try {
    // 创建批量测试任务
    const response = await $http.post('/controller/batchTasks', {
      testSuiteId: selectedTestSuiteId.value,
      deviceIds: selectedDevices.value,
      accountIds: selectedAccountIds.value,
    });

    if (response.code === 2000) {
      const taskId = response.data.taskId;
      ElMessage.success(t('batchTest.executeSuccess'));
      isExecuting.value = true;
      taskCompleted.value = false;

      // 开始轮询进度
      startProgressPolling(taskId);
    } else {
      ElMessage.error(response.message || t('batchTest.executeError'));
    }
  } catch (error) {
    ElMessage.error(t('batchTest.executeError'));
  }
};

// 停止批量测试
const handleStop = async () => {
  try {
    await ElMessageBox.confirm(t('batchTest.stopConfirm'), t('batchTest.stopTitle'), {
      confirmButtonText: t('common.confirm'),
      cancelButtonText: t('common.cancel'),
      type: 'warning',
    });

    const taskId = store.state.batchTest.taskProgress.taskId;
    if (taskId) {
      await $http.post(`/controller/batchTasks/${taskId}/stop`);
      ElMessage.info(t('batchTest.stopped'));
      stopProgressPolling();
      isExecuting.value = false;
      taskCompleted.value = true;
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(t('batchTest.stopError'));
    }
  }
};

// 开始轮询进度
const startProgressPolling = (taskId) => {
  store.dispatch('batchTest/startBatchTask', {
    taskId,
    testSuite: currentTestSuiteName.value,
    deviceCount: selectedDevices.value.length,
  });

  pollingTimer.value = setInterval(async () => {
    try {
      const response = await $http.get(`/controller/batchTasks/${taskId}/progress`);
      if (response.code === 2000) {
        const data = response.data;
        taskSummary.value = data.summary || {
          total: 0,
          waiting: 0,
          running: 0,
          success: 0,
          failed: 0,
          stopped: 0,
        };
        deviceRecords.value = data.deviceRecords || [];

        // 检查是否完成
        if (data.status === 'completed' || data.status === 'failed' || data.status === 'stopped') {
          stopProgressPolling();
          isExecuting.value = false;
          taskCompleted.value = true;

          if (data.status === 'completed') {
            ElMessage.success(t('batchTest.completed'));
          } else if (data.status === 'stopped') {
            ElMessage.info(t('batchTest.stopped'));
          } else {
            ElMessage.error(t('batchTest.failed'));
          }
        }
      }
    } catch (error) {
      console.error('Polling error:', error);
    }
  }, 3000);
};

// 停止轮询进度
const stopProgressPolling = () => {
  if (pollingTimer.value) {
    clearInterval(pollingTimer.value);
    pollingTimer.value = null;
  }
  store.dispatch('batchTest/stopProgressPolling');
};

// 处理行点击
const handleRowClick = (row) => {
  if (row.status === 'success' || row.status === 'failed') {
    viewDeviceReport(row);
  }
};

// 查看设备报告
const viewDeviceReport = async (deviceRecord) => {
  deviceDialogVisible.value = true;
  dialogLoading.value = true;
  currentDevice.value = deviceRecord;
  executionSteps.value = [];

  try {
    const taskId = store.state.batchTest.taskProgress.taskId;
    const response = await getDeviceLog(taskId, deviceRecord.deviceId);

    if (response.code === 2000) {
      const logData = response.data || {};

      // 构建设备信息
      currentDevice.value = {
        ...deviceRecord,
        deviceId: logData.deviceId || deviceRecord.deviceId,
        deviceName: logData.deviceName || deviceRecord.deviceName,
        deviceType: logData.deviceType || '',
        errorMessage: logData.errorMessage || null,
        screenshots: logData.screenshots || [],
      };

      // 构建执行步骤
      if (logData.steps && Array.isArray(logData.steps)) {
        executionSteps.value = logData.steps.map((step) => ({
          description: step.description || step.name || `Step ${step.order || '?'}`,
          status: step.status,
          time: step.timestamp || step.time || '',
        }));
      }

      // 如果没有步骤但有进度信息，添加一个总结步骤
      if (executionSteps.value.length === 0) {
        executionSteps.value.push({
          description: t('batchTest.execSummary'),
          status: deviceRecord.status === 'success' ? 'success' : 'failed',
          time: new Date().toLocaleString('zh-CN'),
        });
      }
    } else {
      ElMessage.error(response.message || t('batchTest.fetchReportError'));
    }
  } catch (error) {
    console.error('Fetch device log error:', error);
    ElMessage.error(t('batchTest.fetchReportError'));

    // 即使获取日志失败，也显示基本信息
    executionSteps.value.push({
      description: t('batchTest.execSummary'),
      status: deviceRecord.status === 'success' ? 'success' : 'failed',
      time: new Date().toLocaleString('zh-CN'),
    });
  } finally {
    dialogLoading.value = false;
  }
};

// 生命周期
onMounted(() => {
  fetchDeviceList();
  fetchTestSuiteList();
  fetchAccountList();
});

onUnmounted(() => {
  stopProgressPolling();
  store.dispatch('batchTest/clearActiveTask');
});
</script>

<style lang="less" scoped>
.batch-test-tab {
  padding: 20px;

  .device-list-card,
  .test-suite-card,
  .account-pool-card,
  .progress-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;

      .header-actions {
        display: flex;
        align-items: center;
        gap: 12px;
      }
    }
  }

  .mt-4 {
    margin-top: 16px;
  }

  .action-bar {
    display: flex;
    gap: 12px;
    justify-content: flex-end;
  }

  .summary-bar {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }

  .dialog-loading {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 40px;

    p {
      margin-top: 16px;
      color: #909399;
    }
  }

  .device-report {
    .report-section {
      margin-top: 24px;

      h4 {
        margin-bottom: 16px;
        color: #303133;
        font-size: 14px;
        font-weight: 600;
      }
    }

    .error-message {
      margin: 0;
      padding: 8px;
      background: #fef0f0;
      border-radius: 4px;
      color: #f56c6c;
      font-size: 12px;
      white-space: pre-wrap;
      word-break: break-all;
    }
  }
}
</style>
