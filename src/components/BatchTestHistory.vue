<template>
  <div class="batch-test-history">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>{{ t('batchTest.historyTitle') }}</span>
          <div class="header-actions">
            <el-select
              v-model="filterStatus"
              :placeholder="t('batchTest.filterStatus')"
              clearable
              style="width: 150px"
              @change="loadHistoryTasks"
            >
              <el-option label="全部" value="" />
              <el-option :label="t('batchTest.success')" value="completed" />
              <el-option :label="t('batchTest.failed')" value="failed" />
              <el-option :label="t('batchTest.stopped')" value="stopped" />
            </el-select>
            <el-button type="primary" size="small" @click="loadHistoryTasks">
              {{ t('common.refresh') }}
            </el-button>
          </div>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="historyTasks"
        style="width: 100%"
        border
        stripe
      >
        <el-table-column prop="taskId" :label="t('batchTest.taskId')" width="120" />
        <el-table-column prop="testSuiteName" :label="t('batchTest.testSuite')" />
        <el-table-column prop="deviceCount" :label="t('batchTest.deviceCount')" width="100" />
        <el-table-column prop="accountCount" :label="t('batchTest.accountCount')" width="100" />
        <el-table-column prop="status" :label="t('batchTest.status')" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="progress" :label="t('batchTest.progress')" width="150">
          <template #default="{ row }">
            <el-progress
              :percentage="getProgressPercentage(row)"
              :status="row.status === 'completed' ? 'success' : row.status === 'failed' ? 'exception' : ''"
            />
          </template>
        </el-table-column>
        <el-table-column prop="createTime" :label="t('batchTest.createTime')" width="180">
          <template #default="{ row }">
            {{ formatTime(row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="endTime" :label="t('batchTest.endTime')" width="180">
          <template #default="{ row }">
            {{ row.endTime ? formatTime(row.endTime) : '-' }}
          </template>
        </el-table-column>
        <el-table-column :label="t('batchTest.operations')" width="150" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              @click="viewTaskDetail(row)"
            >
              {{ t('batchTest.viewDetail') }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <pageable
        :current-page="currentPage"
        :page-size="pageSize"
        :total="total"
        :is-page-set="true"
        @change="loadHistoryTasks"
      />
    </el-card>

    <!-- 任务详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      :title="t('batchTest.taskDetail')"
      width="900px"
      :close-on-click-modal="false"
    >
      <div v-loading="detailLoading" class="dialog-loading" style="min-height: 200px">
        <p>{{ t('batchTest.loading') }}</p>
      </div>
      <div v-if="!detailLoading" class="task-detail">
        <!-- 任务基本信息 -->
        <el-descriptions :title="t('batchTest.taskInfo')" :column="3" border>
          <el-descriptions-item :label="t('batchTest.taskId')">{{ currentTask?.taskId }}</el-descriptions-item>
          <el-descriptions-item :label="t('batchTest.testSuite')">{{ currentTask?.testSuiteName }}</el-descriptions-item>
          <el-descriptions-item :label="t('batchTest.status')">
            <el-tag :type="getStatusTagType(currentTask?.status)" size="small">
              {{ getStatusText(currentTask?.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item :label="t('batchTest.deviceCount')">{{ currentTask?.deviceCount }}</el-descriptions-item>
          <el-descriptions-item :label="t('batchTest.accountCount')">{{ currentTask?.accountCount }}</el-descriptions-item>
          <el-descriptions-item :label="t('batchTest.createTime')">{{ formatTime(currentTask?.createTime) }}</el-descriptions-item>
        </el-descriptions>

        <!-- 执行汇总 -->
        <div class="summary-section">
          <h4>{{ t('batchTest.execSummary') }}</h4>
          <el-row :gutter="16">
            <el-col :span="4">
              <el-tag type="info" size="large">{{ t('batchTest.total') }}: {{ currentTask?.summary?.total || 0 }}</el-tag>
            </el-col>
            <el-col :span="4">
              <el-tag type="success" size="large">{{ t('batchTest.success') }}: {{ currentTask?.summary?.success || 0 }}</el-tag>
            </el-col>
            <el-col :span="4">
              <el-tag type="danger" size="large">{{ t('batchTest.failed') }}: {{ currentTask?.summary?.failed || 0 }}</el-tag>
            </el-col>
            <el-col :span="4">
              <el-tag type="warning" size="large">{{ t('batchTest.running') }}: {{ currentTask?.summary?.running || 0 }}</el-tag>
            </el-col>
            <el-col :span="4">
              <el-tag type="info" size="large">{{ t('batchTest.waiting') }}: {{ currentTask?.summary?.waiting || 0 }}</el-tag>
            </el-col>
            <el-col :span="4">
              <el-tag type="info" size="large">{{ t('batchTest.stopped') }}: {{ currentTask?.summary?.stopped || 0 }}</el-tag>
            </el-col>
          </el-row>
        </div>

        <!-- 设备执行记录 -->
        <div class="device-records-section">
          <h4>{{ t('batchTest.deviceRecords') }}</h4>
          <el-table :data="deviceRecords" border stripe>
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
            <el-table-column :label="t('batchTest.operations')" width="100">
              <template #default="{ row }">
                <el-button
                  v-if="row.status === 'success' || row.status === 'failed'"
                  type="primary"
                  size="small"
                  @click="viewDeviceReport(row)"
                >
                  {{ t('batchTest.viewReport') }}
                </el-button>
                <span v-else>-</span>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>

      <template #footer>
        <el-button @click="detailDialogVisible = false">
          {{ t('common.close') }}
        </el-button>
      </template>
    </el-dialog>

    <!-- 设备详情对话框（复用 BatchTestTab 的逻辑） -->
    <el-dialog
      v-model="deviceDialogVisible"
      :title="t('batchTest.deviceReportTitle')"
      width="800px"
      :close-on-click-modal="false"
    >
      <div v-loading="deviceDialogLoading" class="dialog-loading" style="min-height: 200px">
        <p>{{ t('batchTest.loadingReport') }}</p>
      </div>
      <div v-if="!deviceDialogLoading" class="device-report">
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

        <el-alert
          v-if="currentDevice?.errorMessage"
          :title="t('batchTest.errorInfo')"
          type="error"
          :closable="false"
          show-icon
        >
          <pre class="error-message">{{ currentDevice.errorMessage }}</pre>
        </el-alert>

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
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { ElMessage } from 'element-plus';
import Pageable from '@/components/Pageable.vue';
import { getHistoryTasks, getTaskProgress, getDeviceLog } from '@/http/api/batchTest';

const { t } = useI18n();

// 历史任务列表
const historyTasks = ref([]);
const loading = ref(false);
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);
const filterStatus = ref('');

// 任务详情
const detailDialogVisible = ref(false);
const detailLoading = ref(false);
const currentTask = ref(null);
const deviceRecords = ref([]);

// 设备详情
const deviceDialogVisible = ref(false);
const deviceDialogLoading = ref(false);
const currentDevice = ref(null);
const executionSteps = ref([]);

// 获取历史任务
const loadHistoryTasks = async (page, size) => {
  loading.value = true;
  try {
    const params = {
      pageNum: page || currentPage.value,
      pageSize: size || pageSize.value,
    };
    if (filterStatus.value) {
      params.status = filterStatus.value;
    }

    const response = await getHistoryTasks(params);
    if (response.code === 2000) {
      historyTasks.value = response.data?.content || [];
      total.value = response.data?.totalElements || 0;
    } else {
      ElMessage.error(response.message || t('batchTest.fetchHistoryError'));
    }
  } catch (error) {
    console.error('Fetch history tasks error:', error);
    ElMessage.error(t('batchTest.fetchHistoryError'));
  } finally {
    loading.value = false;
  }
};

// 查看任务详情
const viewTaskDetail = async (task) => {
  detailDialogVisible.value = true;
  detailLoading.value = true;
  currentTask.value = task;
  deviceRecords.value = [];

  try {
    const response = await getTaskProgress(task.taskId);
    if (response.code === 2000) {
      const data = response.data || {};
      currentTask.value = {
        ...task,
        summary: data.summary || {},
      };
      deviceRecords.value = data.deviceRecords || [];
    } else {
      ElMessage.error(response.message || t('batchTest.fetchDetailError'));
    }
  } catch (error) {
    console.error('Fetch task detail error:', error);
    ElMessage.error(t('batchTest.fetchDetailError'));
  } finally {
    detailLoading.value = false;
  }
};

// 查看设备报告
const viewDeviceReport = async (deviceRecord) => {
  deviceDialogVisible.value = true;
  deviceDialogLoading.value = true;
  currentDevice.value = deviceRecord;
  executionSteps.value = [];

  try {
    const response = await getDeviceLog(deviceRecord.taskId || currentTask.value.taskId, deviceRecord.deviceId);
    if (response.code === 2000) {
      const logData = response.data || {};
      currentDevice.value = {
        ...deviceRecord,
        deviceId: logData.deviceId || deviceRecord.deviceId,
        deviceName: logData.deviceName || deviceRecord.deviceName,
        deviceType: logData.deviceType || '',
        errorMessage: logData.errorMessage || null,
        screenshots: logData.screenshots || [],
      };

      if (logData.steps && Array.isArray(logData.steps)) {
        executionSteps.value = logData.steps.map((step) => ({
          description: step.description || step.name || `Step ${step.order || '?'}`,
          status: step.status,
          time: step.timestamp || step.time || '',
        }));
      }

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

    executionSteps.value.push({
      description: t('batchTest.execSummary'),
      status: deviceRecord.status === 'success' ? 'success' : 'failed',
      time: new Date().toLocaleString('zh-CN'),
    });
  } finally {
    deviceDialogLoading.value = false;
  }
};

// 获取状态标签类型
const getStatusTagType = (status) => {
  const typeMap = {
    completed: 'success',
    failed: 'danger',
    stopped: 'info',
    running: 'warning',
    waiting: 'info',
  };
  return typeMap[status] || 'info';
};

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    completed: t('batchTest.success'),
    failed: t('batchTest.failed'),
    stopped: t('batchTest.stopped'),
    running: t('batchTest.running'),
    waiting: t('batchTest.waiting'),
  };
  return statusMap[status] || status;
};

// 获取设备状态标签类型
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

// 获取设备状态文本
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

// 计算进度百分比
const getProgressPercentage = (row) => {
  if (row.status === 'completed' || row.status === 'success') return 100;
  if (row.status === 'failed') return 100;
  if (row.status === 'stopped') return row.progress || 0;
  return row.progress || 0;
};

// 格式化时间
const formatTime = (timestamp) => {
  if (!timestamp) return '-';
  return new Date(timestamp).toLocaleString('zh-CN');
};

onMounted(() => {
  loadHistoryTasks();
});
</script>

<style lang="less" scoped>
.batch-test-history {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .header-actions {
      display: flex;
      gap: 12px;
    }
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

  .task-detail {
    .summary-section,
    .device-records-section {
      margin-top: 24px;

      h4 {
        margin-bottom: 16px;
        color: #303133;
        font-size: 14px;
        font-weight: 600;
      }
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
