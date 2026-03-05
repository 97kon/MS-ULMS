import request from '@/utils/request'

// 获取实验任务列表
export function getTaskList(params) {
  return request({
    url: '/laboratory/laboratory/task/list',
    method: 'get',
    params
  })
}

// 获取实验任务详情
export function getTaskDetail(id) {
  return request({
    url: `/laboratory/laboratory/task/${id}`,
    method: 'get'
  })
}

// 新增实验任务
export function addTask(data) {
  return request({
    url: '/laboratory/laboratory/task',
    method: 'post',
    data
  })
}

// 修改实验任务
export function updateTask(data) {
  return request({
    url: '/laboratory/laboratory/task',
    method: 'put',
    data
  })
}

// 删除实验任务
export function deleteTask(ids) {
  return request({
    url: `/laboratory/laboratory/task/${ids}`,
    method: 'delete'
  })
}

// 导出实验任务
export function exportTask(params) {
  return request({
    url: '/laboratory/laboratory/task/export',
    method: 'post',
    params,
    responseType: 'blob'
  })
}

// 发布任务
export function publishTask(id) {
  return request({
    url: `/laboratory/laboratory/task/publish/${id}`,
    method: 'put'
  })
}

// 取消任务
export function cancelTask(id) {
  return request({
    url: `/laboratory/laboratory/task/cancel/${id}`,
    method: 'put'
  })
}

// 完成任务
export function completeTask(id) {
  return request({
    url: `/laboratory/laboratory/task/complete/${id}`,
    method: 'put'
  })
}
