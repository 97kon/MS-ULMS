<template>
  <div class="page-container">
    <div class="page-header">
      <h2>预约管理</h2>
      <p>管理实验室预约申请、审核和使用情况</p>
    </div>

    <!-- 搜索工具栏 -->
    <div class="toolbar">
      <div class="toolbar-left">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          style="width: 300px"
        />
        <el-select
          v-model="searchForm.status"
          placeholder="状态筛选"
          clearable
          style="width: 120px"
        >
          <el-option label="待审核" value="0" />
          <el-option label="已通过" value="1" />
          <el-option label="已拒绝" value="2" />
          <el-option label="已取消" value="3" />
          <el-option label="已完成" value="4" />
        </el-select>
        <el-input
          v-model="searchForm.labName"
          placeholder="实验室名称"
          clearable
          style="width: 200px"
        />
        <el-button type="primary" :icon="Search" @click="handleSearch">
          搜索
        </el-button>
        <el-button :icon="Refresh" @click="handleReset">
          重置
        </el-button>
      </div>
      <div class="toolbar-right">
        <el-button type="primary" :icon="Plus" @click="handleAdd">
          新增预约
        </el-button>
        <el-button type="success" :icon="Download" @click="handleExport">
          导出
        </el-button>
      </div>
    </div>

    <!-- 数据表格 -->
    <el-card class="apple-card">
      <el-table v-loading="loading" :data="tableData" style="width: 100%">
        <el-table-column prop="reservationId" label="ID" width="80" />
        <el-table-column prop="labName" label="实验室" min-width="150" />
        <el-table-column prop="userName" label="预约人" width="100" />
        <el-table-column prop="startTime" label="开始时间" width="160" />
        <el-table-column prop="endTime" label="结束时间" width="160" />
        <el-table-column prop="purpose" label="用途" min-width="150" />
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="250" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleView(row)">
              查看
            </el-button>
            <el-button
              v-if="row.status === '0'"
              link
              type="success"
              @click="handleApprove(row)"
            >
              审核
            </el-button>
            <el-button
              v-if="row.status === '1'"
              link
              type="primary"
              @click="handleCheckIn(row)"
            >
              签到
            </el-button>
            <el-button
              v-if="row.status === '1'"
              link
              type="warning"
              @click="handleCheckOut(row)"
            >
              签退
            </el-button>
            <el-button
              v-if="['0', '1'].includes(row.status)"
              link
              type="danger"
              @click="handleCancel(row)"
            >
              取消
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        v-model:current-page="pagination.pageNum"
        v-model:page-size="pagination.pageSize"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="fetchData"
        @current-change="fetchData"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>

    <!-- 新增/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      @close="handleDialogClose"
    >
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="100px">
        <el-form-item label="实验室" prop="labId">
          <el-select v-model="form.labId" placeholder="请选择实验室" style="width: 100%">
            <el-option
              v-for="lab in labList"
              :key="lab.labId"
              :label="lab.labName"
              :value="lab.labId"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="预约人" prop="userName">
          <el-input v-model="form.userName" placeholder="请输入预约人姓名" />
        </el-form-item>
        <el-form-item label="开始时间" prop="startTime">
          <el-date-picker
            v-model="form.startTime"
            type="datetime"
            placeholder="选择开始时间"
            style="width: 100%"
            format="YYYY-MM-DD HH:mm:ss"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>
        <el-form-item label="结束时间" prop="endTime">
          <el-date-picker
            v-model="form.endTime"
            type="datetime"
            placeholder="选择结束时间"
            style="width: 100%"
            format="YYYY-MM-DD HH:mm:ss"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>
        <el-form-item label="用途" prop="purpose">
          <el-input
            v-model="form.purpose"
            type="textarea"
            :rows="3"
            placeholder="请输入预约用途"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">
          确定
        </el-button>
      </template>
    </el-dialog>

    <!-- 审核对话框 -->
    <el-dialog v-model="approveVisible" title="审核预约" width="500px">
      <el-form :model="approveForm" label-width="80px">
        <el-form-item label="审核结果">
          <el-radio-group v-model="approveForm.status">
            <el-radio label="1">通过</el-radio>
            <el-radio label="2">拒绝</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="审核备注">
          <el-input
            v-model="approveForm.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入审核备注"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="approveVisible = false">取消</el-button>
        <el-button type="primary" @click="handleApproveSubmit">确定</el-button>
      </template>
    </el-dialog>

    <!-- 详情对话框 -->
    <el-dialog v-model="detailVisible" title="预约详情" width="600px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="预约ID">
          {{ detailData.reservationId }}
        </el-descriptions-item>
        <el-descriptions-item label="实验室">
          {{ detailData.labName }}
        </el-descriptions-item>
        <el-descriptions-item label="预约人">
          {{ detailData.userName }}
        </el-descriptions-item>
        <el-descriptions-item label="联系方式">
          {{ detailData.userPhone }}
        </el-descriptions-item>
        <el-descriptions-item label="开始时间">
          {{ detailData.startTime }}
        </el-descriptions-item>
        <el-descriptions-item label="结束时间">
          {{ detailData.endTime }}
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(detailData.status)">
            {{ getStatusText(detailData.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">
          {{ detailData.createTime }}
        </el-descriptions-item>
        <el-descriptions-item label="用途" :span="2">
          {{ detailData.purpose }}
        </el-descriptions-item>
        <el-descriptions-item v-if="detailData.remark" label="备注" :span="2">
          {{ detailData.remark }}
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Download } from '@element-plus/icons-vue'
import {
  getReservationList,
  getReservationDetail,
  addReservation,
  approveReservation,
  cancelReservation,
  checkIn,
  checkOut,
  exportReservation
} from '@/api/reservation'
import { getLabList } from '@/api/laboratory'

const loading = ref(false)
const submitLoading = ref(false)
const tableData = ref([])
const labList = ref([])
const dialogVisible = ref(false)
const approveVisible = ref(false)
const detailVisible = ref(false)
const dialogTitle = ref('')
const formRef = ref(null)
const detailData = ref({})
const dateRange = ref([])
const currentRow = ref(null)

// 状态映射
const statusMap = {
  '0': { text: '待审核', type: 'warning' },
  '1': { text: '已通过', type: 'success' },
  '2': { text: '已拒绝', type: 'danger' },
  '3': { text: '已取消', type: 'info' },
  '4': { text: '已完成', type: 'success' }
}

const getStatusText = (status) => statusMap[status]?.text || '未知'
const getStatusType = (status) => statusMap[status]?.type || 'info'

// 搜索表单
const searchForm = reactive({
  labName: '',
  status: '',
  startTime: '',
  endTime: ''
})

// 分页
const pagination = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0
})

// 表单数据
const form = reactive({
  reservationId: null,
  labId: null,
  userName: '',
  startTime: '',
  endTime: '',
  purpose: ''
})

// 审核表单
const approveForm = reactive({
  status: '1',
  remark: ''
})

// 表单验证规则
const formRules = {
  labId: [{ required: true, message: '请选择实验室', trigger: 'change' }],
  userName: [{ required: true, message: '请输入预约人', trigger: 'blur' }],
  startTime: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
  endTime: [{ required: true, message: '请选择结束时间', trigger: 'change' }],
  purpose: [{ required: true, message: '请输入预约用途', trigger: 'blur' }]
}

// 获取数据
const fetchData = async () => {
  loading.value = true
  try {
    if (dateRange.value && dateRange.value.length === 2) {
      searchForm.startTime = dateRange.value[0]
      searchForm.endTime = dateRange.value[1]
    }
    const params = {
      pageNum: pagination.pageNum,
      pageSize: pagination.pageSize,
      ...searchForm
    }
    const res = await getReservationList(params)
    tableData.value = res.rows || []
    pagination.total = res.total || 0
  } catch (error) {
    console.error('获取数据失败:', error)
  } finally {
    loading.value = false
  }
}

// 获取实验室列表
const fetchLabList = async () => {
  try {
    const res = await getLabList({ pageNum: 1, pageSize: 100 })
    labList.value = res.rows || []
  } catch (error) {
    console.error('获取实验室列表失败:', error)
  }
}

// 搜索
const handleSearch = () => {
  pagination.pageNum = 1
  fetchData()
}

// 重置
const handleReset = () => {
  dateRange.value = []
  Object.assign(searchForm, {
    labName: '',
    status: '',
    startTime: '',
    endTime: ''
  })
  handleSearch()
}

// 新增
const handleAdd = () => {
  dialogTitle.value = '新增预约'
  dialogVisible.value = true
}

// 查看
const handleView = async (row) => {
  try {
    const res = await getReservationDetail(row.reservationId)
    detailData.value = res.data
    detailVisible.value = true
  } catch (error) {
    console.error('获取详情失败:', error)
  }
}

// 审核
const handleApprove = (row) => {
  currentRow.value = row
  approveForm.status = '1'
  approveForm.remark = ''
  approveVisible.value = true
}

// 提交审核
const handleApproveSubmit = async () => {
  try {
    await approveReservation(
      currentRow.value.reservationId,
      approveForm.status,
      approveForm.remark
    )
    ElMessage.success('审核成功')
    approveVisible.value = false
    fetchData()
  } catch (error) {
    console.error('审核失败:', error)
  }
}

// 取消预约
const handleCancel = (row) => {
  ElMessageBox.confirm('确定要取消该预约吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  })
    .then(async () => {
      try {
        await cancelReservation(row.reservationId)
        ElMessage.success('取消成功')
        fetchData()
      } catch (error) {
        console.error('取消失败:', error)
      }
    })
    .catch(() => {})
}

// 签到
const handleCheckIn = async (row) => {
  try {
    await checkIn(row.reservationId)
    ElMessage.success('签到成功')
    fetchData()
  } catch (error) {
    console.error('签到失败:', error)
  }
}

// 签退
const handleCheckOut = async (row) => {
  try {
    await checkOut(row.reservationId)
    ElMessage.success('签退成功')
    fetchData()
  } catch (error) {
    console.error('签退失败:', error)
  }
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitLoading.value = true
      try {
        await addReservation(form)
        ElMessage.success('预约成功')
        dialogVisible.value = false
        fetchData()
      } catch (error) {
        console.error('提交失败:', error)
      } finally {
        submitLoading.value = false
      }
    }
  })
}

// 关闭对话框
const handleDialogClose = () => {
  formRef.value?.resetFields()
  Object.assign(form, {
    reservationId: null,
    labId: null,
    userName: '',
    startTime: '',
    endTime: '',
    purpose: ''
  })
}

// 导出
const handleExport = async () => {
  try {
    const res = await exportReservation(searchForm)
    const blob = new Blob([res], { type: 'application/vnd.ms-excel' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `预约列表_${new Date().getTime()}.xlsx`
    link.click()
    window.URL.revokeObjectURL(url)
    ElMessage.success('导出成功')
  } catch (error) {
    console.error('导出失败:', error)
  }
}

onMounted(() => {
  fetchData()
  fetchLabList()
})
</script>

<style lang="scss" scoped>
.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding: 16px;
  background: $card-bg;
  border-radius: $radius-md;
  box-shadow: $shadow-sm;

  .toolbar-left,
  .toolbar-right {
    display: flex;
    gap: 12px;
    align-items: center;
  }
}
</style>
