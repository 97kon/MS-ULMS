import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { title: '登录' }
  },
  {
    path: '/',
    component: () => import('@/layout/index.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/Dashboard.vue'),
        meta: { title: '工作台', icon: 'DataLine' }
      },
      {
        path: 'laboratory',
        name: 'Laboratory',
        component: () => import('@/views/laboratory/index.vue'),
        meta: { title: '实验室管理', icon: 'OfficeBuilding' }
      },
      {
        path: 'reservation',
        name: 'Reservation',
        component: () => import('@/views/reservation/index.vue'),
        meta: { title: '预约管理', icon: 'Calendar' }
      },
      {
        path: 'equipment',
        name: 'Equipment',
        component: () => import('@/views/equipment/index.vue'),
        meta: { title: '设备管理', icon: 'Monitor' }
      },
      {
        path: 'experiment-task',
        name: 'ExperimentTask',
        component: () => import('@/views/experiment-task/index.vue'),
        meta: { title: '实验任务', icon: 'Document' }
      },
      {
        path: 'statistics',
        name: 'Statistics',
        component: () => import('@/views/statistics/index.vue'),
        meta: { title: '统计分析', icon: 'DataAnalysis' }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, from) => {
  const token = localStorage.getItem('token')
  
  if (to.path === '/login') {
    return true
  } else {
    if (token) {
      return true
    } else {
      return '/login'
    }
  }
})

export default router
