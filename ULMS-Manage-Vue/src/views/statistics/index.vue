<template>
  <div class="page-container">
    <div class="page-header">
      <h2>统计分析</h2>
      <p>实验室使用情况的多维度数据分析与可视化</p>
    </div>

    <!-- 时间筛选工具栏 -->
    <div class="toolbar">
      <el-date-picker
        v-model="dateRange"
        type="daterange"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        style="width: 300px"
        @change="fetchAllData"
      />
      <el-button type="primary" :icon="Refresh" @click="fetchAllData">
        刷新数据
      </el-button>
      <el-button type="success" :icon="Download" @click="handleExport">
        导出报表
      </el-button>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="24" class="stats-row">
      <el-col :span="6" v-for="stat in overviewStats" :key="stat.title">
        <div class="stat-card apple-card">
          <div class="stat-icon" :style="{ background: stat.color }">
            <el-icon :size="28">
              <component :is="stat.icon" />
            </el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ stat.value }}</div>
            <div class="stat-title">{{ stat.title }}</div>
            <div class="stat-trend" :class="stat.trendType">
              <el-icon><component :is="stat.trendIcon" /></el-icon>
              <span>{{ stat.trend }}</span>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 图表展示 -->
    <el-row :gutter="24">
      <!-- 实验室使用率 - 柱状图 -->
      <el-col :span="12">
        <el-card class="apple-card chart-card">
          <template #header>
            <div class="card-header">
              <span>实验室使用统计</span>
              <el-tag size="small">柱状图</el-tag>
            </div>
          </template>
          <div ref="barChartRef" class="chart-container"></div>
        </el-card>
      </el-col>

      <!-- 设备状态分布 - 饼图 -->
      <el-col :span="12">
        <el-card class="apple-card chart-card">
          <template #header>
            <div class="card-header">
              <span>设备状态分布</span>
              <el-tag size="small" type="success">饼图</el-tag>
            </div>
          </template>
          <div ref="pieChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 预约趋势 - 折线图 -->
    <el-card class="apple-card chart-card" style="margin-top: 24px">
      <template #header>
        <div class="card-header">
          <span>预约趋势分析</span>
          <el-tag size="small" type="warning">折线图</el-tag>
        </div>
      </template>
      <div ref="lineChartRef" class="chart-container-large"></div>
    </el-card>

    <!-- 实验室使用热力图 -->
    <el-card class="apple-card chart-card" style="margin-top: 24px">
      <template #header>
        <div class="card-header">
          <span>实验室使用热力图</span>
          <el-tag size="small" type="danger">热力图</el-tag>
        </div>
      </template>
      <div ref="heatmapChartRef" class="chart-container-large"></div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  Refresh,
  Download,
  OfficeBuilding,
  Calendar,
  Monitor,
  TrendCharts,
  ArrowUp,
  ArrowDown
} from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import {
  getLabUsageStatistics,
  getEquipmentStatistics,
  getReservationTrend,
  getOverview
} from '@/api/statistics'

const dateRange = ref([])
const barChartRef = ref(null)
const pieChartRef = ref(null)
const lineChartRef = ref(null)
const heatmapChartRef = ref(null)

let barChart = null
let pieChart = null
let lineChart = null
let heatmapChart = null

// 概览统计数据
const overviewStats = ref([
  {
    title: '总预约次数',
    value: 0,
    icon: Calendar,
    color: 'linear-gradient(135deg, #0066CC 0%, #004C99 100%)',
    trend: '+12.5%',
    trendType: 'up',
    trendIcon: ArrowUp
  },
  {
    title: '实验室使用率',
    value: '0%',
    icon: OfficeBuilding,
    color: 'linear-gradient(135deg, #34C759 0%, #2BA84A 100%)',
    trend: '+8.3%',
    trendType: 'up',
    trendIcon: ArrowUp
  },
  {
    title: '设备完好率',
    value: '0%',
    icon: Monitor,
    color: 'linear-gradient(135deg, #FF9500 0%, #E68600 100%)',
    trend: '-2.1%',
    trendType: 'down',
    trendIcon: ArrowDown
  },
  {
    title: '平均使用时长',
    value: '0h',
    icon: TrendCharts,
    color: 'linear-gradient(135deg, #5AC8FA 0%, #4AB3E6 100%)',
    trend: '+5.7%',
    trendType: 'up',
    trendIcon: ArrowUp
  }
])

// 初始化柱状图
const initBarChart = (data) => {
  if (!barChartRef.value) return

  barChart = echarts.init(barChartRef.value)

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      },
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#0066CC',
      borderWidth: 1,
      textStyle: {
        color: '#333'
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
      data: data.map((item) => item.labName || item.name),
      axisLabel: {
        rotate: 30,
        color: '#86868B'
      },
      axisLine: {
        lineStyle: {
          color: '#D2D2D7'
        }
      }
    },
    yAxis: {
      type: 'value',
      name: '使用次数',
      axisLabel: {
        color: '#86868B'
      },
      axisLine: {
        lineStyle: {
          color: '#D2D2D7'
        }
      },
      splitLine: {
        lineStyle: {
          color: '#F5F5F7'
        }
      }
    },
    series: [
      {
        name: '使用次数',
        type: 'bar',
        data: data.map((item) => item.count || item.value),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#0066CC' },
            { offset: 1, color: '#004C99' }
          ]),
          borderRadius: [8, 8, 0, 0]
        },
        barWidth: '50%',
        emphasis: {
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#0080FF' },
              { offset: 1, color: '#0066CC' }
            ])
          }
        }
      }
    ]
  }

  barChart.setOption(option)
}

// 初始化饼图
const initPieChart = (data) => {
  if (!pieChartRef.value) return

  pieChart = echarts.init(pieChartRef.value)

  const colors = ['#34C759', '#FF9500', '#FF3B30']

  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#0066CC',
      borderWidth: 1,
      textStyle: {
        color: '#333'
      }
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      textStyle: {
        color: '#1D1D1F'
      }
    },
    series: [
      {
        name: '设备状态',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: true,
          formatter: '{b}: {d}%',
          color: '#1D1D1F'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 16,
            fontWeight: 'bold'
          },
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        },
        data: data.map((item, index) => ({
          value: item.value || item.count,
          name: item.name || item.status,
          itemStyle: {
            color: colors[index % colors.length]
          }
        }))
      }
    ]
  }

  pieChart.setOption(option)
}

// 初始化折线图
const initLineChart = (data) => {
  if (!lineChartRef.value) return

  lineChart = echarts.init(lineChartRef.value)

  const option = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#0066CC',
      borderWidth: 1,
      textStyle: {
        color: '#333'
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
      boundaryGap: false,
      data: data.map((item) => item.date || item.time),
      axisLabel: {
        color: '#86868B'
      },
      axisLine: {
        lineStyle: {
          color: '#D2D2D7'
        }
      }
    },
    yAxis: {
      type: 'value',
      name: '预约数量',
      axisLabel: {
        color: '#86868B'
      },
      axisLine: {
        lineStyle: {
          color: '#D2D2D7'
        }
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
        type: 'line',
        data: data.map((item) => item.count || item.value),
        smooth: true,
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(0, 102, 204, 0.3)' },
            { offset: 1, color: 'rgba(0, 102, 204, 0.05)' }
          ])
        },
        lineStyle: {
          color: '#0066CC',
          width: 3
        },
        itemStyle: {
          color: '#0066CC',
          borderWidth: 2,
          borderColor: '#fff'
        },
        emphasis: {
          itemStyle: {
            color: '#0080FF',
            borderWidth: 3
          }
        }
      }
    ]
  }

  lineChart.setOption(option)
}

// 初始化热力图
const initHeatmapChart = () => {
  if (!heatmapChartRef.value) return

  heatmapChart = echarts.init(heatmapChartRef.value)

  // 模拟热力图数据
  const hours = Array.from({ length: 24 }, (_, i) => `${i}:00`)
  const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
  const data = []

  for (let i = 0; i < days.length; i++) {
    for (let j = 0; j < hours.length; j++) {
      data.push([j, i, Math.floor(Math.random() * 50)])
    }
  }

  const option = {
    tooltip: {
      position: 'top',
      formatter: (params) => {
        return `${days[params.value[1]]} ${hours[params.value[0]]}<br/>使用次数: ${params.value[2]}`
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
      data: hours,
      splitArea: {
        show: true
      },
      axisLabel: {
        color: '#86868B'
      }
    },
    yAxis: {
      type: 'category',
      data: days,
      splitArea: {
        show: true
      },
      axisLabel: {
        color: '#86868B'
      }
    },
    visualMap: {
      min: 0,
      max: 50,
      calculable: true,
      orient: 'horizontal',
      left: 'center',
      bottom: '0%',
      inRange: {
        color: ['#E8F4FF', '#0066CC']
      },
      textStyle: {
        color: '#1D1D1F'
      }
    },
    series: [
      {
        name: '使用次数',
        type: 'heatmap',
        data: data,
        label: {
          show: false
        },
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  }

  heatmapChart.setOption(option)
}

// 获取所有数据
const fetchAllData = async () => {
  try {
    const params = dateRange.value
      ? {
          startDate: dateRange.value[0],
          endDate: dateRange.value[1]
        }
      : {}

    // 并行请求所有数据
    const [labUsage, equipmentStats, reservationTrend, overview] = await Promise.all([
      getLabUsageStatistics(params),
      getEquipmentStatistics(params),
      getReservationTrend(params),
      getOverview()
    ])

    // 更新概览数据
    if (overview.data) {
      overviewStats.value[0].value = overview.data.totalReservations || 0
      overviewStats.value[1].value = `${overview.data.labUsageRate || 0}%`
      overviewStats.value[2].value = `${overview.data.equipmentHealthRate || 0}%`
      overviewStats.value[3].value = `${overview.data.avgDuration || 0}h`
    }

    // 初始化图表
    initBarChart(labUsage.data || getMockBarData())
    initPieChart(equipmentStats.data || getMockPieData())
    initLineChart(reservationTrend.data || getMockLineData())
    initHeatmapChart()
  } catch (error) {
    console.error('获取统计数据失败:', error)
    // 使用模拟数据
    initBarChart(getMockBarData())
    initPieChart(getMockPieData())
    initLineChart(getMockLineData())
    initHeatmapChart()
  }
}

// 模拟数据
const getMockBarData = () => [
  { labName: '计算机实验室A', count: 45 },
  { labName: '物理实验室B', count: 38 },
  { labName: '化学实验室C', count: 32 },
  { labName: '生物实验室D', count: 28 },
  { labName: '电子实验室E', count: 25 }
]

const getMockPieData = () => [
  { name: '正常', value: 120 },
  { name: '维修中', value: 15 },
  { name: '已报废', value: 5 }
]

const getMockLineData = () => {
  const dates = []
  const today = new Date()
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)
    dates.push({
      date: `${date.getMonth() + 1}/${date.getDate()}`,
      count: Math.floor(Math.random() * 30) + 10
    })
  }
  return dates
}

// 导出报表
const handleExport = () => {
  ElMessage.success('报表导出功能开发中')
}

// 响应式调整
const handleResize = () => {
  barChart?.resize()
  pieChart?.resize()
  lineChart?.resize()
  heatmapChart?.resize()
}

onMounted(() => {
  fetchAllData()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  barChart?.dispose()
  pieChart?.dispose()
  lineChart?.dispose()
  heatmapChart?.dispose()
  window.removeEventListener('resize', handleResize)
})
</script>

<style lang="scss" scoped>
.toolbar {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
  padding: 16px;
  background: $card-bg;
  border-radius: $radius-md;
  box-shadow: $shadow-sm;
}

.stats-row {
  margin-bottom: 24px;

  .stat-card {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 20px;
    cursor: pointer;
    transition: all 0.3s;

    &:hover {
      transform: translateY(-4px);
      box-shadow: $shadow-lg;
    }

    .stat-icon {
      width: 56px;
      height: 56px;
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
        font-size: 28px;
        font-weight: 600;
        color: $text-primary;
        margin-bottom: 4px;
      }

      .stat-title {
        font-size: 13px;
        color: $text-secondary;
        margin-bottom: 8px;
      }

      .stat-trend {
        display: flex;
        align-items: center;
        gap: 4px;
        font-size: 12px;
        font-weight: 500;

        &.up {
          color: $success-color;
        }

        &.down {
          color: $danger-color;
        }
      }
    }
  }
}

.chart-card {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 16px;
    font-weight: 600;
    color: $text-primary;
  }

  .chart-container {
    height: 400px;
    width: 100%;
  }

  .chart-container-large {
    height: 450px;
    width: 100%;
  }
}
</style>
