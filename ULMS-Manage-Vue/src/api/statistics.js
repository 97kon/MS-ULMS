import request from '@/utils/request'

// 获取实验室使用率统计
export function getLabUsageStatistics(params) {
  return request({
    url: '/laboratory/laboratory/statistics/labUsage',
    method: 'get',
    params
  })
}

// 获取预约统计数据
export function getReservationStatistics(params) {
  return request({
    url: '/laboratory/laboratory/statistics/reservation',
    method: 'get',
    params
  })
}

// 获取实验室使用排行
export function getLabUsageRanking(params) {
  return request({
    url: '/laboratory/laboratory/statistics/ranking',
    method: 'get',
    params
  })
}

// 获取院系使用统计
export function getDeptUsageStatistics(params) {
  return request({
    url: '/laboratory/laboratory/statistics/dept',
    method: 'get',
    params
  })
}

// 获取预约类型分布
export function getReservationTypeDistribution(params) {
  return request({
    url: '/laboratory/laboratory/statistics/typeDistribution',
    method: 'get',
    params
  })
}

// 获取概览数据（用于Dashboard）
export function getOverview() {
  return request({
    url: '/laboratory/laboratory/statistics/overview',
    method: 'get'
  })
}

// 获取设备统计
export function getEquipmentStatistics() {
  return request({
    url: '/laboratory/laboratory/statistics/equipment',
    method: 'get'
  })
}

// 获取预约趋势
export function getReservationTrend(params) {
  return request({
    url: '/laboratory/laboratory/statistics/reservationTrend',
    method: 'get',
    params
  })
}
