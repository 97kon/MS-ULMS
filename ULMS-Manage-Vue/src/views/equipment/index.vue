<template>
  <div class="page-container">
    <div class="page-header">
      <h2>设备管理</h2>
      <p>管理实验室设备信息、状态和维护记录</p>
    </div>

    <!-- 搜索工具栏 -->
    <div class="toolbar">
      <div class="toolbar-left">
        <el-select
          v-model="searchForm.labId"
          placeholder="选择实验室"
          clearable
          style="width: 200px"
        >
          <el-option
            v-for="lab in labList"
            :key="lab.labId"
            :label="lab.labName"
            :value="lab.labId"
          />
        </el-select><el-input
          v-model="searchForm.equipmentName"
          placeholder="设备名称"
          clearable
          style="width: 200px"
        />
        <el-select
          v-model="searchForm.status"
          placeholder="设备状态"
          clearable
          style="width: 120px"
        >
          <el-option label="正常" value="0" />
          <el-option label="维修中" value="1" />
          <el-option label="已报废" value="2" />
        </el-select>
        <el-button type="primary" :icon="Search" @click="handleSearch">
          搜索
        </el-button>
        <el-button :icon="Refresh" @click="handleReset">
          重置
        </el-button>
      </div>
      <div class="toolbar-right">
        <el-button type="primary" :icon="Plus" @click="handleAdd">
          新增设备
        </el-button>
        <el-button type="success" :icon="Download" @click="handleExport">
          导出
        </el-button>
      </div>
    </div>

    <!-- 数据表格 -->
    <el-card class="apple-card">
      <el-table v-loading="loading" :data="tableData" style="width: 100%">
        <el-table-column prop="equipmentId" label="ID" width="80" />
        <el-table-column prop="equipmentName" label="设备名称" min-width="150" />
        <el-table-column prop="equipmentCode" label="设备编号" width="120" />
        <el-table-column prop="labName" label="所属实验室" min-width="150" />
        <el-table-column prop="model" label="型号" width="120" />
        <el-table-column prop="manufacturer" label="厂商" width="120" />
        <el-table-column prop="purchaseDate" label="购买日期" width="120" />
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
            <el-button link type="primary" @click="handleEdit(row)">
              编辑
            </el-button>
            <el-button
              v-if="row.status === '0'"
              link
              type="warning"
              @click="handleReportFault(row)"
            >
              故障上报
            </el-button>
            <el-button link type="danger" @click="handleDelete(row)">
              删除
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
        <el-form-item label="设备名称" prop="equipmentName">
          <el-input v-model="form.equipmentName" placeholder="请输入设备名称" />
        </el-form-item>
        <el-form-item label="设备编号" prop="equipmentCode">
          <el-input v-model="form.equipmentCode" placeholder="请输入设备编号" />
        </el-form-item>
        <el-form-item label="所属实验室" prop="labId">
          <el-select v-model="form.labId" placeholder="请选择实验室" style="width: 100%">
            <el-option
              v-for="lab in labList"
              :key="lab.labId"
              :label="lab.labName"
              :value="lab.labId"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="型号" prop="model">
          <el-input v-model="form.model" placeholder="请输入设备型号" />
        </el-form-item>
        <el-form-item label="厂商" prop="manufacturer">
          <el-input v-model="form.manufacturer" placeholder="请输入厂商名称" />
        </el-form-item>
        <el-form-item label="购买日期" prop="purchaseDate">
          <el-date-picker
            v-model="form.purchaseDate"
            type="date"
            placeholder="选择购买日期"
            style="width: 100%"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="设备状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio label="0">正常</el-radio>
            <el-radio label="1">维修中</el-radio>
            <el-radio label="2">已报废</el-radio>
          </el-radio-group>
        </el-form-item><el-form-item label="备注" prop="remark">
          <el-input
            v-model="form.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注信息"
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

    <!-- 故障上报对话框 -->
    <el-dialog v-model="faultVisible" title="故障上报" width="500px">
      <el-form :model="faultForm" label-width="100px">
        <el-form-item label="设备名称">
          <el-input v-model="currentEquipment.equipmentName" disabled />
        </el-form-item>
        <el-form-item label="故障描述">
          <el-input
            v-model="faultForm.description"
            type="textarea"
            :rows="4"
            placeholder="请详细描述设备故障情况"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="faultVisible = false">取消</el-button>
        <el-button type="primary" @click="handleFaultSubmit">提交</el-button>
      </template>
    </el-dialog>

    <!-- 详情对话框 -->
    <el-dialog v-model="detailVisible" title="设备详情" width="600px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="设备ID">
          {{ detailData.equipmentId }}
        </el-descriptions-item>
        <el-descriptions-item label="设备名称">
          {{ detailData.equipmentName }}
        </el-descriptions-item>
        <el-descriptions-item label="设备编号">
          {{ detailData.equipmentCode }}
        </el-descriptions-item>
        <el-descriptions-item label="所属实验室">
          {{ detailData.labName }}
        </el-descriptions-item>
        <el-descriptions-item label="型号">
          {{ detailData.model }}
        </el-descriptions-item>
        <el-descriptions-item label="厂商">
          {{ detailData.manufacturer }}
        </el-descriptions-item>
        <el-descriptions-item label="购买日期">
          {{ detailData.purchaseDate }}
        </el-descriptions-item>
        <el-descriptions-item label="设备状态"><el-tag :type="getStatusType(detailData.status)">
            {{ getStatusText(detailData.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">
          {{ detailData.createTime }}
        </el-descriptions-item>
        <el-descriptions-item label="更新时间">
          {{ detailData.updateTime }}
        </el-descriptions-item>
        <el-descriptions-item v-if="detailData.remark" label="备注" :span="2">
          {{ detailData.remark }}
        </el-descriptions-item>
      </el-descriptions></el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Download } from '@element-plus/icons-vue'
import {
  getEquipmentList,
  getEquipmentDetail,
  addEquipment,
  updateEquipment,
  deleteEquipment,
  reportFault,
  exportEquipment
} from '@/api/equipment'
import { getLabList } from '@/api/laboratory'

const loading = ref(false)
const submitLoading = ref(false)
const tableData = ref([])
const labList = ref([])
const dialogVisible = ref(false)
const faultVisible = ref(false)
const detailVisible = ref(false)
const dialogTitle = ref('')
const formRef = ref(null)
const detailData = ref({})
const currentEquipment = ref({})

// 状态映射
const statusMap = {
  '0': { text: '正常', type: 'success' },
  '1': { text: '维修中', type: 'warning' },
  '2': { text: '已报废', type: 'danger' }
}

const getStatusText = (status) => statusMap[status]?.text || '未知'
const getStatusType = (status) => statusMap[status]?.type || 'info'

// 搜索表单
const searchForm = reactive({
  labId: null,
  equipmentName: '',
  status: ''
})

// 分页
const pagination = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0
})

// 表单数据
const form = reactive({
  equipmentId: null,
  equipmentName: '',
  equipmentCode: '',
  labId: null,
  model: '',
  manufacturer: '',
  purchaseDate: '',
  status: '0',
  remark: ''
})

// 故障表单
const faultForm = reactive({
  description: ''
})

// 表单验证规则
const formRules = {
  equipmentName: [{ required: true, message: '请输入设备名称', trigger: 'blur' }],
  equipmentCode: [{ required: true, message: '请输入设备编号', trigger: 'blur' }],
  labId: [{ required: true, message: '请选择实验室', trigger: 'change' }],
  model: [{ required: true, message: '请输入设备型号', trigger: 'blur' }],
  manufacturer: [{ required: true, message: '请输入厂商名称', trigger: 'blur' }],
  purchaseDate: [{ required: true, message: '请选择购买日期', trigger: 'change' }]
}

// 获取数据
const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      pageNum: pagination.pageNum,
      pageSize: pagination.pageSize,
      ...searchForm
    }
    const res = await getEquipmentList(params)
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
  Object.assign(searchForm, {
    labId: null,
    equipmentName: '',
    status: ''
  })
  handleSearch()
}

// 新增
const handleAdd = () => {
  dialogTitle.value = '新增设备'
  dialogVisible.value = true
}

// 查看
const handleView = async (row) => {
  try {
    const res = await getEquipmentDetail(row.equipmentId)
    detailData.value = res.data
    detailVisible.value = true
  } catch (error) {
    console.error('获取详情失败:', error)
  }
}

// 编辑
const handleEdit = async (row) => {
  dialogTitle.value = '编辑设备'
  try {
    const res = await getEquipmentDetail(row.equipmentId)
    Object.assign(form, res.data)
    dialogVisible.value = true
  } catch (error) {
    console.error('获取详情失败:', error)
  }
}

// 故障上报
const handleReportFault = (row) => {
  currentEquipment.value = row
  faultForm.description = ''
  faultVisible.value = true
}

// 提交故障上报
const handleFaultSubmit = async () => {
  if (!faultForm.description) {
    ElMessage.warning('请输入故障描述')
    return
  }
  try {
    await reportFault(currentEquipment.value.equipmentId, faultForm.description)
    ElMessage.success('故障上报成功')
    faultVisible.value = false
    fetchData()
  } catch (error) {
    console.error('故障上报失败:', error)
  }
}

// 删除
const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除该设备吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
      try {
        await deleteEquipment(row.equipmentId)
        ElMessage.success('删除成功')
        fetchData()
      } catch (error) {
        console.error('删除失败:', error)
      }
    })
    .catch(() => {})
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitLoading.value = true
      try {
        if (form.equipmentId) {
          await updateEquipment(form)
          ElMessage.success('修改成功')
        } else {
          await addEquipment(form)
          ElMessage.success('新增成功')
        }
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
    equipmentId: null,
    equipmentName: '',
    equipmentCode: '',
    labId: null,
    model: '',
    manufacturer: '',
    purchaseDate: '',
    status: '0',
    remark: ''
  })
}

// 导出
const handleExport = async () => {
  try {
    const res = await exportEquipment(searchForm)
    const blob = new Blob([res], { type: 'application/vnd.ms-excel' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `设备列表_${new Date().getTime()}.xlsx`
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
