<template>
  <div class="dashboard">
    <div class="page-header">
      <h2>工作台</h2>
      <p>欢迎使用高校实验室管理系统</p>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="24" class="stats-row">
      <el-col :span="6" v-for="stat in stats" :key="stat.title">
        <div class="stat-card apple-card">
          <div class="stat-icon" :style="{ background: stat.color }">
            <el-icon :size="32">
              <component :is="stat.icon" />
            </el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ stat.value }}</div>
            <div class="stat-title">{{ stat.title }}</div>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 图表和列表 -->
    <el-row :gutter="24" class="content-row">
      <el-col :span="16">
        <el-card class="apple-card">
          <template #header>
            <div class="card-header">
              <span>实验室使用趋势</span>
            </div>
          </template>
          <div ref="chartRef" style="height: 300px"></div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card class="apple-card">
          <template #header>
            <div class="card-header">
              <span>最近预约</span>
            </div>
          </template>
          <div class="recent-list">
            <div v-for="item in recentReservations" :key="item.id" class="recent-item">
              <div class="item-info">
                <div class="item-title">{{ item.labName }}</div>
                <div class="item-time">{{ item.time }}</div>
              </div>
              <el-tag :type="item.statusType" size="small">
                {{ item.statusText }}
              </el-tag>
            </div>
            <el-empty v-if="recentReservations.length === 0" description="暂无预约记录" />
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'
import {
  OfficeBuilding,
  Calendar,
  Monitor,
  Document
} from '@element-plus/icons-vue'

const chartRef = ref(null)
let chartInstance = null

// 统计数据
const stats = ref([
  {
    title: '实验室总数',
    value: 0,
    icon: OfficeBuilding,
    color: 'linear-gradient(135deg, #0066CC 0%, #004C99 100%)'
  },
  {
    title: '预约总数',
    value: 0,
    icon: Calendar,
    color: 'linear-gradient(135deg, #34C759 0%, #2BA84A 100%)'
  },
  {
    title: '设备总数',
    value: 0,
    icon: Monitor,
    color: 'linear-gradient(135deg, #FF9500 0%, #E68600 100%)'
  },
  {
    title: '实验任务',
    value: 0,
    icon: Document,
    color: 'linear-gradient(135deg, #5AC8FA 0%, #4AB3E6 100%)'
  }
])

// 最近预约
const recentReservations = ref([
  {
    id: 1,
    labName: '计算机实验室A301',
    time: '2026-03-05 14:00',
    statusText: '已通过',
    statusType: 'success'
  },
  {
    id: 2,
    labName: '物理实验室B201',
    time: '2026-03-06 09:00',
    statusText: '待审核',
    statusType: 'warning'
  },
  {
    id: 3,
    labName: '化学实验室C102',
    time: '2026-03-06 15:00',
    statusText: '已通过',
    statusType: 'success'
  }
])

// 初始化图表
const initChart = () => {
  if (!chartRef.value) return

  chartInstance = echarts.init(chartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
      axisLine: {
        lineStyle: {
          color: '#D2D2D7'
        }
      },
      axisLabel: {
        color: '#86868B'
      }
    },
    yAxis: {
      type: 'value',
      axisLine: {
        lineStyle: {
          color: '#D2D2D7'
        }
      },
      axisLabel: {
        color: '#86868B'
      },
      splitLine: {
        lineStyle: {
          color: '#F5F5F7'
        }
      }
    },
    series: [
      {
        name: '预约数量',
        type: 'bar',
        data: [12, 18, 15, 22, 20, 8, 5],
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#0066CC' },
            { offset: 1, color: '#004C99' }
          ]),
          borderRadius: [8, 8, 0, 0]
        },
        barWidth: '40%'
      }
    ]
  }

  chartInstance.setOption(option)
}

// 获取统计数据
const fetchStats = async () => {
  // 模拟数据，实际应该调用API
  stats.value[0].value = 25
  stats.value[1].value = 156
  stats.value[2].value = 89
  stats.value[3].value = 42
}

onMounted(() => {
  fetchStats()
  initChart()
  
  // 响应式调整图表大小
  window.addEventListener('resize', () => {
    chartInstance?.resize()
  })
})

onUnmounted(() => {
  chartInstance?.dispose()
  window.removeEventListener('resize', () => {
    chartInstance?.resize()
  })
})
</script>

<style lang="scss" scoped>
.dashboard {
  .stats-row {
    margin-bottom: 24px;
  }

  .stat-card {
    display: flex;
    align-items: center;
    gap: 20px;
    padding: 24px;
    cursor: pointer;
    transition: all 0.3s;

    &:hover {
      transform: translateY(-4px);
    }

    .stat-icon {
      width: 64px;
      height: 64px;
      border-radius: $radius-lg;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      flex-shrink: 0;
    }

    .stat-content {
      flex: 1;

      .stat-value {
        font-size: 32px;
        font-weight: 600;
        color: $text-primary;
        margin-bottom: 4px;
      }

      .stat-title {
        font-size: 14px;
        color: $text-secondary;
      }
    }
  }

  .content-row {
    .card-header {
      font-size: 16px;
      font-weight: 600;
      color: $text-primary;
    }

    .recent-list {
      .recent-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 16px 0;
        border-bottom: 1px solid $border-color;

        &:last-child {
          border-bottom: none;
        }

        .item-info {
          flex: 1;

          .item-title {
            font-size: 14px;
            color: $text-primary;
            margin-bottom: 4px;
          }

          .item-time {
            font-size: 12px;
            color: $text-secondary;
          }
        }
      }
    }
  }
}
</style>
