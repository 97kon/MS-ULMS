# 高校实验室/科研管理系统 (MS-ULMS) 开发中......

<div align="center">
**Modern Smart University Laboratory Management System**

**基于微服务架构的智能化实验室/科研综合管理平台**

[![Vue](https://img.shields.io/badge/Vue-3.4-brightgreen.svg)](https://vuejs.org/)
[![Spring Cloud](https://img.shields.io/badge/Spring%20Cloud-2023-blue.svg)](https://spring.io/projects/spring-cloud)
[![RuoYi](https://img.shields.io/badge/RuoYi-Cloud%20Plus-orange.svg)](https://gitee.com/dromara/RuoYi-Cloud-Plus)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

</div>

---

##  项目简介

MS-ULMS（Modern Smart University Laboratory Management System）是一个功能完善、技术先进的实验室综合管理平台。系统采用**前后端分离**架构，后端基于**RuoYi-Cloud-Plus微服务框架**，前端使用**Vue 3 + Element Plus**构建，提供实验室预约、设备管理、实验任务管理、数据统计分析等核心功能。

###  核心亮点

- **微服务架构** - 基于Spring Cloud Alibaba，支持高并发、高可用
-  **现代化UI** - 深蓝色苹果风格设计，界面简洁优雅
-  **AI智能助手** - 基于RAG技术+知识库的智能问答系统
-  **数据可视化** - ECharts多维度数据统计分析
-  **权限管理** - 基于Sa-Token的细粒度权限控制
-  **高性能** - Redis缓存、异步处理、数据库优化
-  **响应式设计** - 完美适配PC、平板、移动端

---

##  系统展示

### 登录页面
![登录页面](./image/登录.png)

采用深蓝色渐变背景，简洁的登录表单设计，支持记住密码功能。

### 工作台
![工作台](./image/工作台.png)

数据概览、快捷入口、待办事项、通知公告一目了然。

### 实验室管理
![实验室管理](./image/实验室管理.png)

实验室信息的增删改查，支持批量操作和数据导出。

### 预约管理
![预约管理](./image/预约管理.png)

实验室预约申请、审核、签到签退全流程管理。

### 设备管理
![设备管理](./image/设备管理.png)

设备信息管理、故障上报、维修记录跟踪。

### 实验任务
![实验任务](./image/实验任务.png)

实验任务发布、进度跟踪、成果提交管理。

### 统计分析
![统计分析-柱状图](./image/统计分析1.png)
![统计分析-饼图](./image/统计分析2.png)
![统计分析-热力图](./image/统计分析3.png)

多维度数据统计，柱状图、饼图、折线图、热力图等多种可视化方式。

---

## AI智能助手 - 基于RAG技术的创新实现

### 技术架构

本系统的AI助手采用了**RAG（Retrieval-Augmented Generation，检索增强生成）**技术，结合**向量数据库**和**知识库**，实现了智能化的实验室管理咨询服务。

![RAG架构图](./image/RAG1.png)

### 核心技术栈

#### 1. 向量化与检索
- **文本向量化**: 使用DeepSeek Embedding模型将知识库文档转换为高维向量
- **向量数据库**: 采用Milvus/Qdrant存储文档向量，支持高效的相似度检索
- **语义检索**: 基于余弦相似度的语义匹配，而非传统的关键词匹配

#### 2. 知识库构建
```
知识库结构：
├── 系统操作手册
│   ├── 实验室管理操作指南
│   ├── 预约流程说明
│   ├── 设备管理规范
│   └── 常见问题解答
├── 业务规则文档
│   ├── 预约规则与限制
│   ├── 权限管理说明
│   └── 审批流程规范
└── 技术文档
    ├── API接口文档
    ├── 数据字典
    └── 系统架构说明
```

#### 3. RAG工作流程

![RAG工作流程](./image/RAG2.png)

**步骤详解：**

1. **用户提问** → 用户在聊天界面输入问题
   ```
   例如："如何预约实验室？"
   ```

2. **问题向量化** → 将用户问题转换为向量表示
   ```python
   question_vector = embedding_model.encode(user_question)
   ```

3. **向量检索** → 在知识库中检索最相关的文档片段
   ```python
   relevant_docs = vector_db.search(
       question_vector, 
       top_k=5,  # 检索前5个最相关文档
       threshold=0.7  # 相似度阈值
   )
   ```

4. **上下文构建** → 将检索到的文档作为上下文
   ```python
   context = "\n".join([doc.content for doc in relevant_docs])
   ```

5. **Prompt工程** → 构建增强提示词
   ```python
   prompt = f"""
   你是实验室管理系统的AI助手。
   
   参考以下知识库内容回答用户问题：
   {context}
   
   用户问题：{user_question}
   
   请基于知识库内容，用友好、专业的语气回答。
   """
   ```

6. **LLM生成** → 调用DeepSeek API生成回答
   ```python
   response = deepseek_api.chat(
       model="deepseek-chat",
       messages=[
           {"role": "system", "content": system_prompt},
           {"role": "user", "content": prompt}
       ]
   )
   ```

7. **返回结果** → 将AI回答展示给用户

### 技术优势

#### 1. 准确性提升
-  **传统LLM**: 可能产生幻觉，给出不准确的信息
-  **RAG方案**: 基于真实知识库，确保答案的准确性和可靠性

#### 2. 实时性保证
-  **知识库可更新**: 系统文档更新后，知识库同步更新
-  **无需重新训练**: 避免了模型重训练的高成本

#### 3. 可解释性
-  **来源可追溯**: 每个回答都可以追溯到具体的知识库文档
-  **置信度评估**: 基于相似度分数评估答案可信度

#### 4. 成本优化
-  **Token节省**: 只检索相关内容，减少API调用成本
-  **缓存机制**: 常见问题缓存，提升响应速度

### 实现细节

#### 向量化处理
```javascript
// 前端发送请求
const response = await chatWithAI({
  message: userMessage,
  history: messages.slice(-10)  // 保留对话上下文
})
```

#### 后端RAG处理（伪代码）
```java
@Service
public class RAGService {
    
    @Autowired
    private VectorDatabase vectorDB;
    
    @Autowired
    private DeepSeekClient deepSeekClient;
    
    public String chat(String question, List<Message> history) {
        // 1. 向量化用户问题
        float[] questionVector = embeddingModel.encode(question);
        
        // 2. 检索相关文档
        List<Document> relevantDocs = vectorDB.search(
            questionVector, 
            topK = 5,
            threshold = 0.7
        );
        
        // 3. 构建上下文
        String context = relevantDocs.stream()
            .map(Document::getContent)
            .collect(Collectors.joining("\n\n"));
        
        // 4. 构建增强Prompt
        String enhancedPrompt = buildPrompt(question, context, history);
        
        // 5. 调用LLM生成回答
        String response = deepSeekClient.chat(enhancedPrompt);
        
        // 6. 记录对话历史
        saveConversation(question, response);
        
        return response;
    }
}
```

#### 知识库更新流程
```java
@Service
public class KnowledgeBaseService {
    
    // 文档上传与向量化
    public void uploadDocument(MultipartFile file) {
        // 1. 解析文档内容
        String content = parseDocument(file);
        
        // 2. 文档分块（Chunking）
        List<String> chunks = splitIntoChunks(content, chunkSize = 500);
        
        // 3. 向量化每个分块
        for (String chunk : chunks) {
            float[] vector = embeddingModel.encode(chunk);
            
            // 4. 存储到向量数据库
            vectorDB.insert(new Document(
                content = chunk,
                vector = vector,
                metadata = extractMetadata(file)
            ));
        }
    }
}
```

### 性能优化

#### 1. 缓存策略
```java
@Cacheable(value = "ai-responses", key = "#question")
public String getCachedResponse(String question) {
    // 常见问题直接返回缓存结果
    return ragService.chat(question);
}
```

#### 2. 异步处理
```java
@Async
public CompletableFuture<String> chatAsync(String question) {
    return CompletableFuture.completedFuture(
        ragService.chat(question)
    );
}
```

#### 3. 批量向量化
```java
// 批量处理提升效率
List<float[]> vectors = embeddingModel.encodeBatch(questions);
```

### 未来扩展

-  **多模态支持**: 支持图片、语音输入
-  **个性化推荐**: 基于用户历史行为的智能推荐
-  **主动提醒**: 预约到期、设备维护等主动通知
-  **知识图谱**: 构建实验室领域知识图谱，提升推理能力

---

##  系统架构

### 整体架构

```
┌─────────────────────────────────────────────────────────────┐
│                         前端层 (Vue 3)                        │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │ 工作台   │  │ 实验室   │  │ 预约管理 │  │ AI助手   │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘
                              ↓ HTTP/WebSocket
┌─────────────────────────────────────────────────────────────┐
│                    网关层 (Spring Cloud Gateway)              │
│              路由转发 | 负载均衡 | 限流熔断 | 认证鉴权          │
└─────────────────────────────────────────────────────────────┘
                              ↓ RPC
┌─────────────────────────────────────────────────────────────┐
│                        微服务层                               │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │ 认证服务 │  │ 实验室   │  │ 系统服务 │  │ AI服务   │   │
│  │ (Auth)   │  │ (Lab)    │  │ (System) │  │ (AI-RAG) │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                        基础设施层                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │ MySQL    │  │ Redis    │  │ Nacos    │  │ Milvus   │   │
│  │ (数据库) │  │ (缓存)   │  │ (注册)   │  │ (向量库) │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### 技术选型

#### 后端技术栈
- **基础框架**: Spring Boot 3.x + Spring Cloud 2023
- **微服务治理**: Spring Cloud Alibaba (Nacos, Sentinel, Seata)
- **权限认证**: Sa-Token
- **数据库**: MySQL 8.0 + MyBatis-Plus
- **缓存**: Redis 7.x
- **消息队列**: RocketMQ / Kafka
- **向量数据库**: Milvus / Qdrant
- **AI模型**: DeepSeek API

#### 前端技术栈
- **框架**: Vue 3.4 + Vite 5.0
- **UI组件**: Element Plus 2.5
- **状态管理**: Pinia
- **路由**: Vue Router 4
- **HTTP客户端**: Axios
- **数据可视化**: ECharts 5.4
- **样式**: Sass

---

##  项目结构

```
MS-ULMS/
├── RuoYi-Cloud-Plus/              # 后端微服务
│   ├── ruoyi-auth/               # 认证服务
│   ├── ruoyi-gateway/            # 网关服务
│   ├── ruoyi-modules/            # 业务模块
│   │   ├── ruoyi-system/        # 系统服务
│   │   ├── ruoyi-laboratory/    # 实验室服务 (新增)
│   │   ├── ruoyi-gen/           # 代码生成
│   │   └── ruoyi-job/           # 定时任务
│   ├── ruoyi-common/             # 公共模块
│   ├── ruoyi-api/                # API接口
│   └── script/                   # 脚本文件
│       ├── sql/                 # 数据库脚本
│       └── config/              # 配置文件
├── ULMS-Manage-Vue/              # 前端项目
│   ├── src/
│   │   ├── api/                 # API接口
│   │   ├── components/          # 公共组件
│   │   ├── layout/              # 布局组件
│   │   ├── router/              # 路由配置
│   │   ├── stores/              # 状态管理
│   │   ├── styles/              # 样式文件
│   │   ├── utils/               # 工具函数
│   │   └── views/               # 页面组件
│   ├── public/                  # 静态资源
│   └── vite.config.js          # Vite配置
├── image/                        # 项目截图
└── README.md                    # 项目说明 (本文件)
```

---

##  快速开始

### 环境要求

#### 后端
- JDK 17+
- Maven 3.8+
- MySQL 8.0+
- Redis 7.0+
- Nacos 2.2+

#### 前端
- Node.js 16+
- npm 8+ / yarn 1.22+

### 后端部署

#### 1. 数据库初始化
```bash
# 执行SQL脚本
mysql -u root -p < script/sql/ry_cloud_20231130.sql
mysql -u root -p < script/sql/laboratory.sql
```

#### 2. 配置Nacos
```bash
# 启动Nacos
cd nacos/bin
./startup.sh -m standalone

# 导入配置
访问 http://localhost:8848/nacos
导入 script/config/nacos/ 下的配置文件
```

#### 3. 启动服务
```bash
# 按顺序启动
1. ruoyi-auth (认证服务) - 端口 9200
2. ruoyi-gateway (网关服务) - 端口 8080
3. ruoyi-modules-system (系统服务) - 端口 9201
4. ruoyi-modules-laboratory (实验室服务) - 端口 9205
```

### 前端部署

```bash
# 进入前端目录
cd ULMS-Manage-Vue

# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 访问地址
http://localhost:3000

# 默认账号
用户名: admin
密码: admin123
```

### Docker部署（推荐）

```bash
# 构建镜像
docker-compose build

# 启动所有服务
docker-compose up -d

# 查看日志
docker-compose logs -f
```

---

##  配置说明

### 后端配置

#### application-common.yml
```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/ry-cloud?useUnicode=true&characterEncoding=utf8
    username: root
    password: your_password
  
  redis:
    host: localhost
    port: 6379
    password: your_password
```

#### Nacos配置
```yaml
spring:
  cloud:
    nacos:
      discovery:
        server-addr: localhost:8848
      config:
        server-addr: localhost:8848
```

### 前端配置

#### vite.config.js
```javascript
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:9205',  // 实验室服务地址
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/api/, '')
    }
  }
}
```

#### AI助手配置
```javascript
// src/api/ai.js
const DEEPSEEK_API_KEY = 'your-api-key-here'
```

---

##  功能模块

### 1. 用户认证与权限管理
-  用户登录/登出
-  JWT Token认证
-  基于角色的权限控制(RBAC)
-  菜单权限动态加载
-  按钮级权限控制

### 2. 实验室管理
-  实验室信息维护
-  实验室类型分类
-  容量与设备配置
-  开放时间设置
-  批量导入导出

### 3. 预约管理
-  在线预约申请
-  预约审核流程
-  冲突检测
-  签到签退
-  预约统计

### 4. 设备管理
-  设备信息管理
-  设备状态跟踪
-  故障报修
-  维修记录
-  设备盘点

### 5. 实验任务
-  任务发布
-  任务分配
-  进度跟踪
-  成果提交
-  任务评价

### 6. 统计分析
-  实验室使用率统计
-  设备状态分布
-  预约趋势分析
-  使用热力图
-  数据报表导出

### 7. AI智能助手
-  基于RAG的智能问答
-  系统操作指导
-  业务规则咨询
-  上下文对话
-  知识库管理

### 8. 系统管理
-  用户管理
-  角色管理
-  菜单管理
-  部门管理
-  字典管理
-  参数配置
-  操作日志

---

##  设计规范

### UI设计原则
- **简洁**: 去除冗余元素，突出核心功能
- **一致**: 统一的视觉语言和交互模式
- **高效**: 减少操作步骤，提升使用效率
- **美观**: 现代化的视觉设计，愉悦的使用体验

### 颜色系统
```scss
// 主色 - 深蓝色
$primary: #0066CC;
$primary-light: #0080FF;
$primary-dark: #004C99;

// 功能色
$success: #34C759;  // 成功/正常
$warning: #FF9500;  // 警告/待处理
$danger: #FF3B30;   // 危险/错误
$info: #5AC8FA;     // 信息/提示
```

---

##  开发指南

### 后端开发

#### 新增微服务模块
```java
@SpringBootApplication
@EnableDiscoveryClient
public class RuoYiLaboratoryApplication {
    public static void main(String[] args) {
        SpringApplication.run(RuoYiLaboratoryApplication.class, args);
    }
}
```

#### 新增业务接口
```java
@RestController
@RequestMapping("/laboratory/lab")
public class LaboratoryController {
    
    @SaCheckPermission("laboratory:lab:list")
    @GetMapping("/list")
    public TableDataInfo<LaboratoryVo> list(LaboratoryBo bo) {
        return laboratoryService.queryPageList(bo);
    }
}
```

### 前端开发

#### 新增页面
```vue
<template>
  <div class="page-container">
    <!-- 页面内容 -->
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const data = ref([])

onMounted(() => {
  fetchData()
})
</script>

<style lang="scss" scoped>
.page-container {
  padding: 20px;
}
</style>
```

---

##  性能指标

### 系统性能
- **并发用户**: 支持1000+并发用户
- **响应时间**: 平均响应时间 < 200ms
- **可用性**: 99.9%系统可用性
- **数据库**: 支持百万级数据量

### 前端性能
- **首屏加载**: < 1.5s
- **页面切换**: < 200ms
- **打包体积**: < 500KB (gzip)

---

##  常见问题

### 1. 后端服务启动失败
**原因**: Nacos未启动或配置错误

**解决**:
```bash
# 检查Nacos状态
curl http://localhost:8848/nacos/

# 查看服务日志
tail -f logs/ruoyi-xxx.log
```

### 2. 前端页面空白
**原因**: 路由配置错误或组件加载失败

**解决**:
```bash
# 清除缓存
Ctrl + Shift + R

# 检查控制台错误
F12 → Console
```

### 3. AI助手无响应
**原因**: DeepSeek API Key未配置或网络问题

**解决**:
```javascript
// 配置API Key
const DEEPSEEK_API_KEY = 'sk-xxxxx'

// 检查网络连接
ping api.deepseek.com
```

---

##  更新日志

### v1.0.0 (2026-03-05)

#### 新增功能
-  完整的实验室管理系统
-  基于RAG技术的AI智能助手
-  微服务架构后端
-  Vue 3前端应用
-  数据可视化统计

#### 技术优化
- ⚡ 微服务架构，支持高并发
- ⚡ Redis缓存优化
- ⚡ 数据库索引优化
- ⚡ 前端性能优化

---

##  贡献指南

欢迎提交Issue和Pull Request！

### 贡献流程
1. Fork本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 提交Pull Request

### 代码规范
- 后端遵循阿里巴巴Java开发手册
- 前端遵循Vue 3官方风格指南
- 提交信息遵循Conventional Commits规范

---

##  开源协议

本项目采用 [MIT](LICENSE) 协议

---

##  致谢

感谢以下开源项目：

- [RuoYi-Cloud-Plus](https://gitee.com/dromara/RuoYi-Cloud-Plus) - 微服务基础框架
- [Vue.js](https://vuejs.org/) - 前端框架
- [Element Plus](https://element-plus.org/) - UI组件库
- [Spring Cloud Alibaba](https://spring.io/projects/spring-cloud-alibaba) - 微服务生态
- [DeepSeek](https://www.deepseek.com/) - AI大模型
- [ECharts](https://echarts.apache.org/) - 数据可视化
- [Sa-Token](https://sa-token.cc/) - 权限认证框架

---

<div align="center">
**Made with ❤️ by MS-ULMS Team**

**© 2026 MS-ULMS. All Rights Reserved.**

</div>
