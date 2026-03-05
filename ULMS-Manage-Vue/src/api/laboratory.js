import request from '@/utils/request'

// 获取实验室列表
export function getLabList(params) {
  return request({
    url: '/laboratory/laboratory/lab/list',
    method: 'get',
    params
  })
}

// 获取实验室详情
export function getLabDetail(id) {
  return request({
    url: `/laboratory/laboratory/lab/${id}`,
    method: 'get'
  })
}

// 新增实验室
export function addLab(data) {
  return request({
    url: '/laboratory/laboratory/lab',
    method: 'post',
    data
  })
}

// 修改实验室
export function updateLab(data) {
  return request({
    url: '/laboratory/laboratory/lab',
    method: 'put',
    data
  })
}

// 删除实验室
export function deleteLab(ids) {
  return request({
    url: `/laboratory/laboratory/lab/${ids}`,
    method: 'delete'
  })
}

// 导出实验室
export function exportLaboratory(params) {
  return request({
    url: '/laboratory/laboratory/lab/export',
    method: 'post',
    params,
    responseType: 'blob'
  })
}
