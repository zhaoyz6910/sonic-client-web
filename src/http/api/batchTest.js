/**
 * 批量测试 API 服务
 * 提供批量测试相关的 API 调用函数
 */

import $http from '../axios';

/**
 * 获取测试套件列表
 * @returns {Promise} 测试套件列表
 */
export function getTestSuiteList() {
  return $http.get('/controller/testSuites/list');
}

/**
 * 获取账号列表
 * @param {Object} params 查询参数
 * @param {string} params.deviceType 设备类型 android/ios
 * @returns {Promise} 账号列表
 */
export function getAccountList(params) {
  return $http.get('/controller/accountBooks/list', { params });
}

/**
 * 创建批量测试任务
 * @param {Object} data 任务数据
 * @param {number} data.testSuiteId 测试套件 ID
 * @param {number[]} data.deviceIds 设备 ID 列表
 * @param {number[]} data.accountIds 账号 ID 列表
 * @param {string} data.deviceType 设备类型
 * @returns {Promise} 创建结果 { taskId, status }
 */
export function createBatchTask(data) {
  return $http.post('/controller/batchTasks', data);
}

/**
 * 获取任务进度
 * @param {string} taskId 任务 ID
 * @returns {Promise} 任务进度信息
 */
export function getTaskProgress(taskId) {
  return $http.get(`/controller/batchTasks/${taskId}/progress`);
}

/**
 * 终止批量测试任务
 * @param {string} taskId 任务 ID
 * @returns {Promise} 终止结果
 */
export function stopBatchTask(taskId) {
  return $http.post(`/controller/batchTasks/${taskId}/stop`);
}

/**
 * 获取设备执行日志
 * @param {string} taskId 任务 ID
 * @param {number} deviceId 设备 ID
 * @returns {Promise} 设备执行日志
 */
export function getDeviceLog(taskId, deviceId) {
  return $http.get(`/controller/batchTasks/${taskId}/devices/${deviceId}/log`);
}

/**
 * 获取批量测试历史任务列表
 * @param {Object} params 查询参数
 * @returns {Promise} 历史任务列表
 */
export function getHistoryTasks(params) {
  return $http.get('/controller/batchTasks/history', { params });
}

/**
 * 批量查询设备
 * @param {number[]} ids 设备 ID 列表
 * @returns {Promise} 设备列表
 */
export function findByIdIn(ids) {
  return $http.get('/controller/devices/findByIdIn', {
    params: {
      'ids[]': ids,
    },
  });
}
