import request from '@/utils/request'

// 获取预约列表
export function getReservationList(params) {
  return request({
    url: '/laboratory/laboratory/reservation/list',
    method: 'get',
    params
  })
}

// 获取预约详情
export function getReservationDetail(id) {
  return request({
    url: `/laboratory/laboratory/reservation/${id}`,
    method: 'get'
  })
}

// 新增预约
export function addReservation(data) {
  return request({
    url: '/laboratory/laboratory/reservation',
    method: 'post',
    data
  })
}

// 修改预约
export function updateReservation(data) {
  return request({
    url: '/laboratory/laboratory/reservation',
    method: 'put',
    data
  })
}

// 删除预约
export function deleteReservation(ids) {
  return request({
    url: `/laboratory/laboratory/reservation/${ids}`,
    method: 'delete'
  })
}

// 审核预约
export function approveReservation(id, status, remark) {
  return request({
    url: `/laboratory/laboratory/reservation/approve/${id}`,
    method: 'put',
    params: { status, remark }
  })
}

// 取消预约
export function cancelReservation(id) {
  return request({
    url: `/laboratory/laboratory/reservation/cancel/${id}`,
    method: 'put'
  })
}

// 签到
export function checkIn(id) {
  return request({
    url: `/laboratory/laboratory/reservation/checkin/${id}`,
    method: 'put'
  })
}

// 签退
export function checkOut(id) {
  return request({
    url: `/laboratory/laboratory/reservation/checkout/${id}`,
    method: 'put'
  })
}

// 检查预约冲突
export function checkConflict(params) {
  return request({
    url: '/laboratory/laboratory/reservation/checkConflict',
    method: 'get',
    params
  })
}

// 导出预约
export function exportReservation(params) {
  return request({
    url: '/laboratory/laboratory/reservation/export',
    method: 'post',
    params,
    responseType: 'blob'
  })
}
