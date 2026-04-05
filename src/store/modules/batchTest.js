/**
 * 批量测试 Vuex 模块
 * 管理批量测试相关的状态
 */

const state = {
  // UI 状态
  currentTab: 'batch',

  // 选择状态
  selectedDevices: [],
  selectedTestSuite: null,
  selectedAccountPool: null,

  // 账号池
  accountPool: {
    accounts: [],
    concurrentLimit: 0,
  },

  // 任务状态
  activeTask: null,
  taskProgress: {
    taskId: null,
    status: 'idle', // idle/pending/running/completed/failed/stopped
    deviceRecords: [],
    summary: {
      total: 0,
      waiting: 0,
      running: 0,
      success: 0,
      failed: 0,
      stopped: 0,
    },
  },

  // 历史记录
  historyTasks: [],

  // 轮询定时器
  progressPolling: null,
};

const mutations = {
  // 设置当前 tab
  SET_CURRENT_TAB(state, tab) {
    state.currentTab = tab;
  },

  // 设置已选设备
  SET_SELECTED_DEVICES(state, devices) {
    state.selectedDevices = devices;
  },

  // 设置选中的测试套件
  SET_SELECTED_TEST_SUITE(state, testSuite) {
    state.selectedTestSuite = testSuite;
  },

  // 设置选中的账号池
  SET_SELECTED_ACCOUNT_POOL(state, accountPool) {
    state.selectedAccountPool = accountPool;
  },

  // 设置账号池
  SET_ACCOUNT_POOL(state, pool) {
    state.accountPool = pool;
  },

  // 设置活动任务
  SET_ACTIVE_TASK(state, task) {
    state.activeTask = task;
  },

  // 更新任务进度
  UPDATE_TASK_PROGRESS(state, progress) {
    state.taskProgress = { ...state.taskProgress, ...progress };
  },

  // 更新设备记录
  UPDATE_DEVICE_RECORDS(state, records) {
    state.taskProgress.deviceRecords = records;
  },

  // 更新任务摘要
  UPDATE_TASK_SUMMARY(state, summary) {
    state.taskProgress.summary = summary;
  },

  // 设置任务状态
  SET_TASK_STATUS(state, status) {
    state.taskProgress.status = status;
  },

  // 设置轮询定时器
  SET_PROGRESS_POLLING(state, polling) {
    state.progressPolling = polling;
  },

  // 清除活动任务
  CLEAR_ACTIVE_TASK(state) {
    state.activeTask = null;
    state.taskProgress = {
      taskId: null,
      status: 'idle',
      deviceRecords: [],
      summary: {
        total: 0,
        waiting: 0,
        running: 0,
        success: 0,
        failed: 0,
        stopped: 0,
      },
    };
  },

  // 重置模块状态
  RESET_BATCH_TEST(state) {
    state.currentTab = 'batch';
    state.selectedDevices = [];
    state.selectedTestSuite = null;
    state.selectedAccountPool = null;
    state.accountPool = {
      accounts: [],
      concurrentLimit: 0,
    };
    state.activeTask = null;
    state.taskProgress = {
      taskId: null,
      status: 'idle',
      deviceRecords: [],
      summary: {
        total: 0,
        waiting: 0,
        running: 0,
        success: 0,
        failed: 0,
        stopped: 0,
      },
    };
    if (state.progressPolling) {
      clearInterval(state.progressPolling);
      state.progressPolling = null;
    }
  },
};

const actions = {
  // 更新已选设备列表
  updateSelectedDevices({ commit }, devices) {
    commit('SET_SELECTED_DEVICES', devices);
  },

  // 选择测试套件
  selectTestSuite({ commit }, testSuite) {
    commit('SET_SELECTED_TEST_SUITE', testSuite);
  },

  // 选择账号池
  selectAccountPool({ commit }, accountPool) {
    commit('SET_SELECTED_ACCOUNT_POOL', accountPool);
  },

  // 更新账号池
  updateAccountPool({ commit }, pool) {
    commit('SET_ACCOUNT_POOL', pool);
  },

  // 开始批量测试任务
  startBatchTask({ commit, state }, { taskId, testSuite, deviceCount }) {
    commit('SET_ACTIVE_TASK', {
      taskId,
      testSuite,
      deviceCount,
      startedAt: new Date(),
    });
    commit('SET_TASK_STATUS', 'running');
  },

  // 更新任务进度
  updateProgress({ commit }, { taskId, summary, deviceRecords }) {
    commit('UPDATE_TASK_PROGRESS', { taskId });
    commit('UPDATE_TASK_SUMMARY', summary);
    commit('UPDATE_DEVICE_RECORDS', deviceRecords);
  },

  // 停止进度轮询
  stopProgressPolling({ commit, state }) {
    if (state.progressPolling) {
      clearInterval(state.progressPolling);
      commit('SET_PROGRESS_POLLING', null);
    }
  },

  // 清除活动任务
  clearActiveTask({ commit }) {
    commit('CLEAR_ACTIVE_TASK');
  },

  // 重置模块
  resetBatchTest({ commit }) {
    commit('RESET_BATCH_TEST');
  },
};

const getters = {
  // 获取已选设备数量
  selectedDevicesCount: (state) => state.selectedDevices.length,

  // 获取账号池并发数
  concurrentLimit: (state) => state.accountPool.accounts.length,

  // 获取任务执行状态
  taskStatus: (state) => state.taskProgress.status,

  // 获取任务汇总信息
  taskSummary: (state) => state.taskProgress.summary,

  // 获取设备执行记录
  deviceRecords: (state) => state.taskProgress.deviceRecords,

  // 是否正在执行任务
  isTaskRunning: (state) => state.taskProgress.status === 'running',

  // 任务是否完成
  isTaskCompleted: (state) => state.taskProgress.status === 'completed',
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters,
};
