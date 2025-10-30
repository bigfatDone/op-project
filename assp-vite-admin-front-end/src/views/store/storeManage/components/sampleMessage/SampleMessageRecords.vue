<script lang="ts" setup>
import { sampleDelete, sampleExport, samplePage } from '/@/views/store/storeManage/api.ts'
import { ElLoading, ElMessage, ElMessageBox } from 'element-plus'
import {
  STORE_RECTIFICATION_EXPORT,
  STORE_SAMPLE_ADD,
  STORE_SAMPLE_EDIT,
  STORE_SAMPLE_EXPORT,
} from '/@/views/store/storeManage/composables/constant.ts'
import { downloadBlob } from '/@/hooks/downloadExcel.ts'
import dayjs from 'dayjs'
import SampleMessageFormDialog from '/@/views/store/storeManage/components/sampleMessage/SampleMessageFormDialog.vue'
import { Download, Plus, Search } from '@element-plus/icons-vue'
const props = defineProps({
  list: {
    type: Array,
    default: () => [],
  },
  isComponent: {
    type: Boolean,
    default: false,
  },
})
const route = useRoute()
const pageInfo = reactive({
  pageNo: 1,
  pageSize: 20,
  total: 0,
})

const tableData = ref([])
const productionOrderContractNo = ref('')
const loading = ref(false)

const isExternal = computed(() => {
  return route.path.includes('external')
})
const isComponentValue = computed(() => {
  return route.query.isComponent == '1' || props.isComponent
})

onMounted(() => {
  if (!isComponentValue.value) {
    fetchData()
  }
})

function currentPageChange(pageNo: number) {
  pageInfo.pageNo = pageNo
  fetchData()
}
function pageSizeChange(pageSize: number) {
  pageInfo.pageSize = pageSize
  fetchData()
}
async function fetchData() {
  const { status, data } = await samplePage({
    ...pageInfo,
    shopId: route.query.shopId,
    productionOrderContractNo: productionOrderContractNo.value,
  })
  if (status) {
    const dateFormat = (date: any, t = 'YYYY-MM-DD HH:mm:ss') => dayjs(date).format(t)
    tableData.value = data.records.map((_: any) => {
      Object.entries(_).forEach(([key, value]) => {
        if (key.includes('Dt')) {
          _[`dt_${key}`] = dateFormat(value, 'YYYY/MM/DD')
        }
        if (key.includes('Date')) {
          _[`date_${key}`] = dateFormat(value)
        }
        if (key.includes('Time')) {
          _[`time_${key}`] = dateFormat(value)
        }
      })
      return _
    })
    pageInfo.total = data.total
  }
}
async function deleteRecord(row: any) {
  const confirm = await ElMessageBox.confirm('删除后不可恢复，请确认是否继续删除？', { title: '提示', type: 'warning' })
  if (confirm) {
    loading.value = true
    sampleDelete({ id: row.id })
      .then((res: any) => {
        if (res.status) {
          ElMessage.success('删除成功')
          fetchData()
        } else {
          ElMessage.error('删除失败')
        }
      })
      .finally(() => (loading.value = false))
  }
}

const sampleMessageFormDialogRef = ref()
function showForm(row: any) {
  sampleMessageFormDialogRef.value.showDialog(row)
}
function search() {
  pageInfo.pageNo = 1
  fetchData()
}
async function exportExcel() {
  const _loading = ElLoading.service({
    lock: true,
    text: '正在导出，请稍候...',
    background: 'rgba(0, 0, 0, 0.1)',
  })
  const data: Blob = await sampleExport({
    shopId: route.query.shopId,
    productionOrderContractNo: productionOrderContractNo.value,
  }).finally(() => _loading.close())
  try {
    downloadBlob(data, `样品信息_${dayjs().format('YYYY-MM-DD-HH-mm-ss')}.xlsx`)
    ElMessage.success('导出成功')
  } catch {
    ElMessage.error('导出失败！')
  }
}
</script>

<template>
  <div>
    <el-card v-if="!isComponent" shadow="never" style="display: flex; padding: 0; width: 100%; margin-bottom: 14px">
      <el-form style="width: 50%">
        <el-form-item label="工厂合同自编号" label-width="120px" style="margin-bottom: 0">
          <el-input v-model="productionOrderContractNo" clearable placeholder="请输入工厂合同自编号" size="small" />
        </el-form-item>
      </el-form>
      <div style="margin-left: auto">
        <el-button :icon="Search" size="small" type="primary" @click="search">搜索</el-button>
        <el-button v-permissions:UCENTER="STORE_SAMPLE_EXPORT" :icon="Download" size="small" type="primary" @click="exportExcel">
          导出
        </el-button>
        <el-button
          v-if="!isExternal"
          v-permissions:UCENTER="STORE_SAMPLE_ADD"
          :icon="Plus"
          size="small"
          type="primary"
          @click="showForm(null)"
        >
          添加
        </el-button>
      </div>
    </el-card>
    <el-table border :data="isComponent ? list : tableData" :height="isExternal ? 'calc(100vh - 195px)' : 'calc(100vh - 410px)'">
      <el-table-column label="序号" type="index" width="50" />
      <el-table-column label="店面编码" prop="shopNo" width="120" />
      <el-table-column label="工厂合同自编号" prop="productionOrderContractNo" width="200" />
      <el-table-column label="空间产品名" prop="spaceProductName" width="120" />
      <el-table-column label="订单主状态" prop="orderMainStatus" width="120" />
      <el-table-column label="订单类别" prop="orderCategory" width="100" />
      <el-table-column label="订单类型" prop="orderType" width="100" />
      <el-table-column label="产品类别" prop="productType" width="160" />
      <el-table-column label="产品渠道" prop="productChannel" width="160" />
      <el-table-column label="品牌" prop="brand" width="160" />
      <el-table-column label="品类" prop="category" width="160" />
      <el-table-column label="是否标准样品" prop="standardSample" width="120">
        <template #default="scope">
          {{ scope.row.standardSample === 1 ? '是' : '否' }}
        </template>
      </el-table-column>
      <el-table-column label="数量" prop="num" width="120" />
      <el-table-column label="结算价(元)" prop="settlePrice" width="120" />
      <el-table-column label="财务扣款时间" prop="time_financialDeductionTime" width="180" />
      <el-table-column label="柜身材料" prop="cabinetBodyMaterial" show-overflow-tooltip width="200" />
      <el-table-column label="门板材料" prop="doorPanelMaterial" show-overflow-tooltip width="200" />
      <el-table-column label="台面材料" prop="tableMaterial" show-overflow-tooltip width="200" />
      <el-table-column label="更新时间" prop="date_updateDate" width="180" />
      <el-table-column label="更新人" prop="updateByName" />
      <el-table-column label="创建时间" prop="date_createDate" width="180" />
      <el-table-column label="创建人" prop="createByName" />
      <template v-if="!isComponent">
        <el-table-column v-if="!isExternal" fixed="right" label="操作" width="150px">
          <template #default="scope">
            <el-button
              v-if="!isExternal"
              v-permissions:UCENTER="STORE_SAMPLE_EDIT"
              plain
              size="small"
              type="primary"
              @click="showForm(scope.row)"
            >
              编辑
            </el-button>
            <el-button plain size="small" type="danger" @click="deleteRecord(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </template>
    </el-table>
    <el-pagination
      v-if="!isComponent"
      background
      :current-page="pageInfo.pageNo"
      layout="total, sizes, prev, pager, next, jumper"
      :page-size="pageInfo.pageSize"
      style="padding-right: 120px; box-sizing: border-box"
      :total="pageInfo.total"
      @current-change="currentPageChange"
      @size-change="pageSizeChange"
    />
    <sample-message-form-dialog v-if="!isComponent" ref="sampleMessageFormDialogRef" @refresh="search" />
  </div>
</template>

<style scoped lang="scss">
:deep(.el-card__body) {
  display: flex;
  width: 100%;
  padding: 10px 14px;
  align-items: center;
}
:deep(.el-table--border th, .el-table__fixed-right-patch) {
  border-bottom-color: #d8dbe1;
}
:deep(.el-table--border th) {
  border-right-color: #d8dbe1;
}
:deep(.el-table__fixed-right-patch) {
  border-right-color: transparent;
}
</style>
