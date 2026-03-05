import axios from 'axios'

// DeepSeek API配置
const DEEPSEEK_API_KEY = 'sk-f816d2567be44ab8a3d15eedc080aa18' // 请替换为你的API Key
const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions'

// 系统提示词
const SYSTEM_PROMPT = `你是一个实验室管理系统的AI助手。你的职责是帮助用户了解和使用实验室管理系统。

系统功能包括：
1. 实验室管理：查看、添加、编辑实验室信息
2. 预约管理：预约实验室、查看预约记录、审核预约
3. 设备管理：管理实验室设备、设备故障上报
4. 实验任务：创建和管理实验任务
5. 统计分析：查看实验室使用情况统计

请用友好、专业的语气回答用户问题，提供清晰的指导。`

/**
 * 与AI聊天
 * @param {Object} params - 参数
 * @param {string} params.message - 用户消息
 * @param {Array} params.history - 历史消息（可选）
 * @returns {Promise}
 */
export function chatWithAI(params) {
  const { message, history = [] } = params

  // 构建消息列表
  const messages = [
    {
      role: 'system',
      content: SYSTEM_PROMPT
    }
  ]

  // 添加历史消息（最多10条）
  const recentHistory = history.slice(-10)
  recentHistory.forEach(msg => {
    if (msg.role === 'user' || msg.role === 'assistant') {
      messages.push({
        role: msg.role,
        content: msg.content
      })
    }
  })

  // 添加当前消息
  messages.push({
    role: 'user',
    content: message
  })

  // 调用DeepSeek API
  return axios.post(
    DEEPSEEK_API_URL,
    {
      model: 'deepseek-chat',
      messages: messages,
      temperature: 0.7,
      max_tokens: 2000,
      stream: false
    },
    {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`
      },
      timeout: 30000 // 30秒超时
    }
  ).then(response => {
    // 返回统一格式
    return {
      code: 200,
      data: {
        reply: response.data.choices[0].message.content,
        usage: response.data.usage
      }
    }
  }).catch(error => {
    console.error('DeepSeek API调用失败:', error)
    
    // 如果是网络错误或API错误，返回友好提示
    if (error.response) {
      // API返回了错误
      throw new Error(`AI服务错误: ${error.response.data.error?.message || '未知错误'}`)
    } else if (error.request) {
      // 请求发送了但没有收到响应
      throw new Error('无法连接到AI服务，请检查网络连接')
    } else {
      // 其他错误
      throw new Error('AI服务暂时不可用')
    }
  })
}

/**
 * 获取AI配置状态
 * @returns {Object}
 */
export function getAIStatus() {
  return {
    configured: DEEPSEEK_API_KEY !== 'your-deepseek-api-key-here',
    apiKey: DEEPSEEK_API_KEY ? '已配置' : '未配置'
  }
}
