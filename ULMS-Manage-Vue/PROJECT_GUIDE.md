# 高校实验室管理系统前端开发指南

## 项目概述
基于Vue3 + Element Plus + Vite的高校实验室管理系统前端，采用苹果风格设计和深蓝色主题。

## 已完成功能
✅ 项目基础架构搭建
✅ 深蓝色苹果风格主题配置
✅ 登录页面（带动画效果）
✅ 主布局框架（侧边栏+顶部导航）
✅ 路由配置
✅ 状态管理（Pinia）
✅ HTTP请求封装（Axios）

## 项目结构
```
ULMS-Manage-Vue/
├── src/
│   ├── api/              # API接口
│   ├── assets/           # 静态资源
│   ├── components/       # 公共组件
│   ├── layout/           # 布局组件
│   ├── router/           # 路由配置
│   ├── stores/           # 状态管理
│   ├── styles/           # 全局样式
│   ├── utils/            # 工具函数
│   ├── views/            # 页面组件
│   ├── App.vue           # 根组件
│   └── main.js           # 入口文件
├── public/               # 公共资源
├── index.html            # HTML模板
├── vite.config.js        # Vite配置
└── package.json          # 依赖配置
```

## 待实现功能模块

### 1. 工作台（Dashboard）
**文件**: `src/views/Dashboard.vue`
**功能**:
- 数据统计卡片（实验室总数、预约总数、设备总数、任务总数）
- 最近预约列表
- 实验室使用率图表
- 待处理事项提醒

### 2. 实验室管理
**文件**: `src/views/laboratory/index.vue`
**功能**:
- 实验室列表（表格展示）
- 新增/编辑/删除实验室
- 实验室详情查看
- 实验室搜索和筛选
- 批量导入导出

**API接口**:
```javascript
// src/api/laboratory.js
import request from '@/utils/request'

export function getLaboratoryList(params) {
  return request({
    url: '/laboratory/lab/list',
    method: 'get',
    params
  })
}

export function getLaboratoryDetail(id) {
  return request({
    url: `/laboratory/lab/${id}`,
    method: 'get'
  })
}

export function addLaboratory(data) {
  return request({
    url: '/laboratory/lab',
    method: 'post',
    data
  })
}

export function updateLaboratory(data) {
  return request({
    url: '/laboratory/lab',
    method: 'put',
    data
  })
}

export function deleteLaboratory(ids) {
  return request({
    url: `/laboratory/lab/${ids}`,
    method: 'delete'
  })
}
```

### 3. 预约管理
**文件**: `src/views/reservation/index.vue`
**功能**:
- 预约列表（支持状态筛选）
- 新增预约
- 预约审核（通过/拒绝）
- 预约取消
- 签到/签退
- 预约冲突检测
- 日历视图展示

**状态**:
- 0: 待审核
- 1: 已通过
- 2: 已拒绝
- 3: 已取消
- 4: 已完成

### 4. 设备管理
**文件**: `src/views/equipment/index.vue`
**功能**:
- 设备列表
- 新增/编辑/删除设备
- 设备状态管理（正常/维修/报废）
- 故障上报
- 按实验室查看设备
- 设备维护记录

### 5. 实验任务管理
**文件**: `src/views/experiment-task/index.vue`
**功能**:
- 任务列表
- 创建实验任务
- 关联实验室预约
- 班级批量预约
- 任务状态跟踪
- 学生参与情况

### 6. 统计分析
**文件**: `src/views/statistics/index.vue`
**功能**:
- 实验室使用统计（柱状图）
- 设备使用率统计（饼图）
- 预约趋势分析（折线图）
- 数据导出功能
- 时间范围筛选

**使用ECharts**:
```javascript
import * as echarts from 'echarts'

// 初始化图表
const chart = echarts.init(chartRef.value)
chart.setOption({
  // 配置项
})
```

## 开发步骤

### 1. 创建API接口文件
在 `src/api/` 目录下创建对应的API文件：
- `laboratory.js` - 实验室接口
- `reservation.js` - 预约接口
- `equipment.js` - 设备接口
- `experimentTask.js` - 实验任务接口
- `statistics.js` - 统计接口

### 2. 创建页面组件
在 `src/views/` 目录下创建对应的页面组件，参考以下模板：

```vue
<template>
  <div class="page-container">
    <div class="page-header">
      <h2>页面标题</h2>
      <p>页面描述</p>
    </div>

    <div class="toolbar">
      <div>
        <el-input
          v-model="searchForm.keyword"
          placeholder="搜索..."
          clearable
          style="width: 300px"
        />
        <el-button type="primary" @click="handleSearch">
          搜索
        </el-button>
      </div>
      <div>
        <el-button type="primary" @click="handleAdd">
          新增
        </el-button>
      </div>
    </div>

    <el-card class="apple-card">
      <el-table :data="tableData" style="width: 100%">
        <!-- 表格列 -->
      </el-table>

      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.size"
        :total="pagination.total"
        @current-change="handlePageChange"
      />
    </el-card>

    <!-- 对话框 -->
    <el-dialog v-model="dialogVisible" title="标题">
      <el-form :model="form" :rules="rules">
        <!-- 表单项 -->
      </el-form>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

// 数据定义
const tableData = ref([])
const dialogVisible = ref(false)
const searchForm = reactive({})
const form = reactive({})
const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

// 方法定义
const fetchData = async () => {
  // 获取数据
}

const handleAdd = () => {
  dialogVisible.value = true
}

const handleSearch = () => {
  fetchData()
}

onMounted(() => {
  fetchData()
})
</script>

<style lang="scss" scoped>
// 样式
</style>
```

### 3. 样式规范
- 使用SCSS变量（已在 `variables.scss` 中定义）
- 卡片使用 `.apple-card` 类
- 按钮使用 `.apple-button` 类
- 状态标签使用 `.status-tag` 类

### 4. 图表配置（ECharts）
```javascript
// 柱状图配置
const barOption = {
  title: { text: '实验室使用统计' },
  tooltip: {},
  xAxis: { type: 'category', data: [] },
  yAxis: { type: 'value' },
  series: [{
    type: 'bar',
    data: [],
    itemStyle: {
      color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
        { offset: 0, color: '#0066CC' },
        { offset: 1, color: '#004C99' }
      ])
    }
  }]
}

// 饼图配置
const pieOption = {
  title: { text: '设备使用分布' },
  tooltip: {},
  series: [{
    type: 'pie',
    radius: '60%',
    data: [],
    emphasis: {
      itemStyle: {
        shadowBlur: 10,
        shadowOffsetX: 0,
        shadowColor: 'rgba(0, 0, 0, 0.5)'
      }
    }
  }]
}
```

## 启动项目

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

## 注意事项

1. **API代理配置**: 已在 `vite.config.js` 中配置代理到 `http://localhost:8080`
2. **Token管理**: 已在请求拦截器中自动添加
3. **路由守卫**: 已配置登录验证
4. **响应拦截**: 已统一处理错误信息

## 设计规范

### 颜色
- 主色: #0066CC（深蓝色）
- 成功: #34C759（绿色）
- 警告: #FF9500（橙色）
- 危险: #FF3B30（红色）
- 信息: #5AC8FA（浅蓝色）

### 圆角
- 小: 8px
- 中: 12px
- 大: 16px
- 超大: 20px

### 阴影
- 小: 0 2px 8px rgba(0, 0, 0, 0.04)
- 中: 0 4px 16px rgba(0, 0, 0, 0.08)
- 大: 0 8px 32px rgba(0, 0, 0, 0.12)

## 后续开发建议

1. 先完成Dashboard工作台，熟悉项目结构
2. 按照任务书功能顺序依次实现各模块
3. 每个模块完成后进行测试
4. 最后完成统计分析模块（需要前面模块的数据）
5. 优化用户体验和界面细节

## 技术支持

如有问题，请参考：
- Vue3文档: https://cn.vuejs.org/
- Element Plus文档: https://element-plus.org/zh-CN/
- ECharts文档: https://echarts.apache.org/zh/index.html
- Vite文档: https://cn.vitejs.dev/
