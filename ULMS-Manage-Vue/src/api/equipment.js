import request from '@/utils/request'

// 获取设备列表
export function getEquipmentList(params) {
  return request({
    url: '/laboratory/laboratory/equipment/list',
    method: 'get',
    params
  })
}

// 获取设备详情
export function getEquipmentDetail(id) {
  return request({
    url: `/laboratory/laboratory/equipment/${id}`,
    method: 'get'
  })
}

// 新增设备
export function addEquipment(data) {
  return request({
    url: '/laboratory/laboratory/equipment',
    method: 'post',
    data
  })
}

// 修改设备
export function updateEquipment(data) {
  return request({
    url: '/laboratory/laboratory/equipment',
    method: 'put',
    data
  })
}

// 删除设备
export function deleteEquipment(ids) {
  return request({
    url: `/laboratory/laboratory/equipment/${ids}`,
    method: 'delete'
  })
}

// 设备故障上报
export function reportFault(id, faultDescription) {
  return request({
    url: `/laboratory/laboratory/equipment/reportFault/${id}`,
    method: 'put',
    params: { faultDescription }
  })
}

// 根据实验室ID获取设备
export function getEquipmentByLabId(labId) {
  return request({
    url: `/laboratory/laboratory/equipment/lab/${labId}`,
    method: 'get'
  })
}

// 导出设备
export function exportEquipment(params) {
  return request({
    url: '/laboratory/laboratory/equipment/export',
    method: 'post',
    params,
    responseType: 'blob'
  })
}
