<template>
  <div class="ai-chat-bot">
    <!-- 悬浮球 -->
    <transition name="bounce">
      <div
        v-show="!isChatOpen"
        class="chat-bubble"
        @click="toggleChat"
        :style="bubbleStyle"
      >
        <el-icon :size="28">
          <ChatDotRound />
        </el-icon>
        <div class="pulse-ring"></div>
      </div>
    </transition>

    <!-- 聊天窗口 -->
    <transition name="slide-fade">
      <div v-show="isChatOpen" class="chat-window">
        <!-- 头部 -->
        <div class="chat-header">
          <div class="header-left">
            <el-icon :size="20" color="white">
              <ChatDotRound />
            </el-icon>
            <span>AI助手</span>
          </div>
          <div class="header-right">
            <el-button
              link
              :icon="Minus"
              @click="minimizeChat"
              title="最小化"
            />
            <el-button
              link
              :icon="Close"
              @click="closeChat"
              title="关闭"
            />
          </div>
        </div>

        <!-- 消息列表 -->
        <div class="chat-messages" ref="messagesContainer">
          <div
            v-for="(message, index) in messages"
            :key="index"
            :class="['message', message.role]"
          >
            <div class="message-avatar">
              <el-icon :size="24">
                <component :is="message.role === 'user' ? User : Service" />
              </el-icon>
            </div>
            <div class="message-content">
              <div class="message-text" v-html="formatMessage(message.content)"></div>
              <div class="message-time">{{ message.time }}</div>
            </div>
          </div>

          <!-- 加载中 -->
          <div v-if="isLoading" class="message assistant">
            <div class="message-avatar">
              <el-icon :size="24">
                <Service />
              </el-icon>
            </div>
            <div class="message-content">
              <div class="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        </div>

        <!-- 输入框 -->
        <div class="chat-input">
          <el-input
            v-model="inputMessage"
            type="textarea"
            :rows="2"
            placeholder="输入消息... (Shift+Enter换行，Enter发送)"
            @keydown.enter.exact.prevent="sendMessage"
            :disabled="isLoading"
          />
          <el-button
            type="primary"
            :icon="Promotion"
            @click="sendMessage"
            :loading="isLoading"
            :disabled="!inputMessage.trim()"
          >
            发送
          </el-button>
        </div>

        <!-- 快捷操作 -->
        <div class="quick-actions">
          <el-button
            size="small"
            @click="sendQuickMessage('帮我解释一下实验室管理系统的功能')"
          >
            系统功能
          </el-button>
          <el-button
            size="small"
            @click="sendQuickMessage('如何预约实验室？')"
          >
            预约帮助
          </el-button>
          <el-button
            size="small"
            @click="clearMessages"
            :icon="Delete"
          >
            清空
          </el-button>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, nextTick, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  ChatDotRound,
  User,
  Service,
  Close,
  Minus,
  Promotion,
  Delete
} from '@element-plus/icons-vue'
import { chatWithAI } from '@/api/ai'

const isChatOpen = ref(false)
const isLoading = ref(false)
const inputMessage = ref('')
const messages = ref([])
const messagesContainer = ref(null)

// 悬浮球位置
const bubbleStyle = ref({
  right: '30px',
  bottom: '30px'
})

// 初始化欢迎消息
onMounted(() => {
  messages.value.push({
    role: 'assistant',
    content: '你好！我是AI助手，有什么可以帮助你的吗？',
    time: getCurrentTime()
  })
})

// 切换聊天窗口
const toggleChat = () => {
  isChatOpen.value = !isChatOpen.value
  if (isChatOpen.value) {
    nextTick(() => {
      scrollToBottom()
    })
  }
}

// 最小化
const minimizeChat = () => {
  isChatOpen.value = false
}

// 关闭
const closeChat = () => {
  isChatOpen.value = false
}

// 发送消息
const sendMessage = async () => {
  if (!inputMessage.value.trim() || isLoading.value) return

  const userMessage = inputMessage.value.trim()
  
  // 添加用户消息
  messages.value.push({
    role: 'user',
    content: userMessage,
    time: getCurrentTime()
  })

  inputMessage.value = ''
  scrollToBottom()

  // 调用AI接口
  isLoading.value = true
  try {
    const response = await chatWithAI({
      message: userMessage,
      history: messages.value.slice(-10)
    })

    // 添加AI回复
    messages.value.push({
      role: 'assistant',
      content: response.data.reply,
      time: getCurrentTime()
    })

    scrollToBottom()
  } catch (error) {
    console.error('AI聊天失败:', error)
    ElMessage.error('AI助手暂时无法回复，请稍后再试')
    
    // 添加错误提示消息
    messages.value.push({
      role: 'assistant',
      content: '抱歉，我现在遇到了一些问题，请稍后再试。',
      time: getCurrentTime()
    })
  } finally {
    isLoading.value = false
    scrollToBottom()
  }
}

// 快捷消息
const sendQuickMessage = (message) => {
  inputMessage.value = message
  sendMessage()
}

// 清空消息
const clearMessages = () => {
  messages.value = [{
    role: 'assistant',
    content: '对话已清空。有什么可以帮助你的吗？',
    time: getCurrentTime()
  }]
}

// 滚动到底部
const scrollToBottom = () => {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
  })
}

// 获取当前时间
const getCurrentTime = () => {
  const now = new Date()
  return `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`
}

// 格式化消息
const formatMessage = (content) => {
  return content
    .replace(/\n/g, '<br>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
}
</script>

<style lang="scss" scoped>
.ai-chat-bot {
  position: fixed;
  z-index: 9999;
}

.chat-bubble {
  position: fixed;
  right: 30px;
  bottom: 30px;
  width: 60px;
  height: 60px;
  background: linear-gradient(135deg, #0066CC 0%, #004C99 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 102, 204, 0.4);
  transition: all 0.3s;

  &:hover {
    transform: scale(1.1);
    box-shadow: 0 6px 20px rgba(0, 102, 204, 0.6);
  }

  .pulse-ring {
    position: absolute;
    width: 100%;
    height: 100%;
    border: 2px solid #0066CC;
    border-radius: 50%;
    animation: pulse 2s infinite;
  }
}

@keyframes pulse {
  0% {
    transform: scale(1);
    opacity: 1;
  }
  100% {
    transform: scale(1.5);
    opacity: 0;
  }
}

.chat-window {
  position: fixed;
  right: 30px;
  bottom: 30px;
  width: 400px;
  height: 600px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: linear-gradient(135deg, #0066CC 0%, #004C99 100%);
  color: white;

  .header-left {
    display: flex;
    align-items: center;
    gap: 10px;
    font-weight: 600;
    font-size: 16px;
  }

  .header-right {
    display: flex;
    gap: 4px;

    :deep(.el-button) {
      color: white;

      &:hover {
        background: rgba(255, 255, 255, 0.2);
      }
    }
  }
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  background: #F5F5F7;

  .message {
    display: flex;
    gap: 12px;
    margin-bottom: 20px;

    &.user {
      flex-direction: row-reverse;

      .message-content {
        align-items: flex-end;
      }

      .message-text {
        background: linear-gradient(135deg, #0066CC 0%, #004C99 100%);
        color: white;
      }

      .message-avatar {
        background: linear-gradient(135deg, #34C759 0%, #2BA84A 100%);
      }
    }

    &.assistant {
      .message-avatar {
        background: linear-gradient(135deg, #FF9500 0%, #E68600 100%);
      }
    }
  }

  .message-avatar {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    flex-shrink: 0;
  }

  .message-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .message-text {
    padding: 12px 16px;
    border-radius: 12px;
    background: white;
    color: #1D1D1F;
    line-height: 1.6;
    word-wrap: break-word;

    :deep(code) {
      background: rgba(0, 0, 0, 0.05);
      padding: 2px 6px;
      border-radius: 4px;
      font-family: 'Courier New', monospace;
    }

    :deep(strong) {
      font-weight: 600;
    }
  }

  .message-time {
    font-size: 12px;
    color: #86868B;
    padding: 0 4px;
  }

  .typing-indicator {
    display: flex;
    gap: 4px;
    padding: 12px 16px;
    background: white;
    border-radius: 12px;

    span {
      width: 8px;
      height: 8px;
      background: #86868B;
      border-radius: 50%;
      animation: typing 1.4s infinite;

      &:nth-child(2) {
        animation-delay: 0.2s;
      }

      &:nth-child(3) {
        animation-delay: 0.4s;
      }
    }
  }
}

@keyframes typing {
  0%, 60%, 100% {
    transform: translateY(0);
    opacity: 0.7;
  }
  30% {
    transform: translateY(-10px);
    opacity: 1;
  }
}

.chat-input {
  display: flex;
  gap: 12px;
  padding: 16px 20px;
  background: white;
  border-top: 1px solid #E5E5EA;

  :deep(.el-textarea__inner) {
    resize: none;
    border-radius: 8px;
  }

  .el-button {
    align-self: flex-end;
  }
}

.quick-actions {
  display: flex;
  gap: 8px;
  padding: 12px 20px;
  background: white;
  border-top: 1px solid #E5E5EA;
  flex-wrap: wrap;
}

.bounce-enter-active {
  animation: bounce-in 0.5s;
}

.bounce-leave-active {
  animation: bounce-out 0.3s;
}

@keyframes bounce-in {
  0% {
    transform: scale(0);
  }
  50% {
    transform: scale(1.2);
  }
  100% {
    transform: scale(1);
  }
}

@keyframes bounce-out {
  0% {
    transform: scale(1);
  }
  100% {
    transform: scale(0);
  }
}

.slide-fade-enter-active {
  animation: slide-fade-in 0.3s;
}

.slide-fade-leave-active {
  animation: slide-fade-out 0.3s;
}

@keyframes slide-fade-in {
  0% {
    transform: translateY(20px);
    opacity: 0;
  }
  100% {
    transform: translateY(0);
    opacity: 1;
  }
}

@keyframes slide-fade-out {
  0% {
    transform: translateY(0);
    opacity: 1;
  }
  100% {
    transform: translateY(20px);
    opacity: 0;
  }
}
</style>
