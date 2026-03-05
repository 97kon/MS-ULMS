import request from '@/utils/request'

/**
 * 用户登录
 * @param {Object} data 登录信息
 * @param {string} data.username 用户名
 * @param {string} data.password 密码
 * @param {string} data.clientId 客户端ID
 * @param {string} data.grantType 授权类型
 * @param {string} data.tenantId 租户ID
 * @param {string} data.code 验证码（可选）
 * @param {string} data.uuid 验证码唯一标识（可选）
 */
export function login(data) {
  return request({
    url: '/auth/login',
    method: 'post',
    data
  })
}

/**
 * 用户登出
 */
export function logout() {
  return request({
    url: '/auth/logout',
    method: 'post'
  })
}

/**
 * 获取租户列表
 */
export function getTenantList() {
  return request({
    url: '/auth/tenant/list',
    method: 'get'
  })
}

/**
 * 获取验证码（如果需要）
 */
export function getCaptcha() {
  return request({
    url: '/auth/captcha',
    method: 'get'
  })
}
