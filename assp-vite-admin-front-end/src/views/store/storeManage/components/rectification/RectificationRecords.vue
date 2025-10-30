<script lang="ts" setup>
import dayjs from 'dayjs'
import { ElLoading, ElMessage, ElMessageBox } from 'element-plus'
import {
  STORE_FLOW_CONFIG_EDIT,
  STORE_RECTIFICATION_ADD,
  STORE_RECTIFICATION_CHECK,
  STORE_RECTIFICATION_EDIT,
  STORE_RECTIFICATION_EXPORT,
  STORE_RECTIFICATION_VIEW,
} from '/@/views/store/storeManage/composables/constant.ts'
import {
  decorateRecordDelete,
  decorateRecordExport,
  getShopDecorateRecordPage,
  processConfigHasAuth,
} from '/@/views/store/storeManage/api.ts'
import RectificationFormDialog from './RectificationFormDialog.vue'
import { downloadBlob } from '/@/hooks/downloadExcel.ts'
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
const pageInfo = reactive({
  pageNo: 1,
  pageSize: 20,
  total: 0,
})
const tableData = ref<any[]>([])
const dateRange = ref<any[]>([])
const isShowCheck = ref<boolean>(false)
const loading = ref<boolean>(false)
const route = useRoute()

const isExternal = computed(() => route.path.includes('external'))
const isComponentValue = computed(() => route.query.isComponent == '1' || props.isComponent)

function currentPageChange(pageNo: number) {
  pageInfo.pageNo = pageNo
  fetchData()
}

function pageSizeChange(pageSize: number) {
  pageInfo.pageSize = pageSize
  fetchData()
}
const getSpecifyDate = (date: any, startOrEnd: 'start' | 'end' = 'end') => {
  if (date && startOrEnd === 'start') {
    return dayjs(date).startOf('day').valueOf()
  }
  if (date && startOrEnd === 'end') {
    return dayjs(date).endOf('day').valueOf()
  }
  return ''
}

const getDateRangeParams = () => {
  return {
    updateStartDt: getSpecifyDate(dateRange.value && dateRange.value[0], 'start'),
    updateEndDt: getSpecifyDate(dateRange.value && dateRange.value[1], 'end'),
  }
}
async function fetchData() {
  loading.value = true
  const { status, data } = await getShopDecorateRecordPage({
    ...pageInfo,
    ...getDateRangeParams(),
    shopId: route.query.shopId,
  }).finally(() => (loading.value = false))
  if (status) {
    const formatDate = (date: any) => {
      if (!date) return ''
      return dayjs(date).format('YYYY/MM/DD')
    }
    tableData.value = data.records.map((_) => {
      //
      const _decorateAreaContent = JSON.parse(_.decorateAreaContent || '{}')
      _.decorateAreaContentVO = _decorateAreaContent
      Object.entries(_decorateAreaContent).forEach(([key, value]) => {
        _[`d_${key}`] = value
      })
      //
      const _shopTotalAreaContent = JSON.parse(_.shopTotalAreaContent || '{}')
      _.shopTotalAreaContentVO = _shopTotalAreaContent
      Object.entries(_shopTotalAreaContent).forEach(([key, value]) => {
        _[`s_${key}`] = value
      })
      // 格式化时间
      Object.entries(_).forEach(([key, value]) => {
        if (key.includes('Dt')) {
          _[`dt_${key}`] = formatDate(value)
        }
        if (key.includes('Date')) {
          _[`date_${key}`] = formatDate(value)
        }
      })
      return _
    })
    pageInfo.total = data.total
  }
}
function search() {
  pageInfo.pageNo = 1
  fetchData()
}

const rectificationFormRef = ref<any>()
function viewRecord(row: any, type: string) {
  rectificationFormRef.value.showModal(row, type, false)
}
function checkRecordFlow(row: any, type: string) {
  rectificationFormRef.value.showModal(row, type, true, true)
}
function addRecord(row: any, type: string) {
  console.log(rectificationFormRef.value)
  rectificationFormRef.value.showModal(row, type)
}
function editRecord(row: any, type: string) {
  rectificationFormRef.value.showModal(row, type)
}
async function deleteRecord(row: any) {
  const confirm = await ElMessageBox.confirm('删除后不可恢复，请确认是否继续删除？')
  if (confirm) {
    loading.value = true
    const { status } = await decorateRecordDelete({ id: row.id }).finally(() => {
      loading.value = false
    })
    if (status) {
      search()
      ElMessage.success('删除成功')
    }
  }
}
async function exportExcel() {
  const _loading = ElLoading.service({
    lock: true,
    text: '正在导出，请稍候...',
    background: 'rgba(0, 0, 0, 0.1)',
  })
  const data: Blob = await decorateRecordExport({
    shopId: route.query.shopId,
    ...getDateRangeParams(),
  }).finally(() => {
    _loading.close()
  })
  try {
    downloadBlob(data, `整改记录_${dayjs().format('YYYY-MM-DD-HH-mm-ss')}.xlsx`)
    ElMessage.success('导出成功')
  } catch {
    ElMessage.error('导出失败！')
  }
}

onMounted(() => {
  !isComponentValue.value && fetchData()
  // 是否流程发起能力
  processConfigHasAuth({
    belongMarketClassify: route.query.marketClassify || route.query.classify,
    processType: 'shop_accept',
  }).then((response) => {
    isShowCheck.value = response.status && response.data
  })
})
</script>

<template>
  <div>
    <el-card v-if="!isComponent" shadow="never" style="display: flex; padding: 0; width: 100%; margin-bottom: 14px">
      <el-form label-width="90px">
        <el-form-item label="整改时间" size="small" style="margin-bottom: 0">
          <el-date-picker
            v-model="dateRange"
            :default-time="[new Date(), new Date()]"
            end-placeholder="结束日期"
            range-separator="至"
            start-placeholder="开始日期"
            type="daterange"
            value-format="yyyy-MM-dd"
          />
        </el-form-item>
      </el-form>
      <div style="margin-left: auto">
        <el-button :icon="Search" size="small" type="primary" @click="search">搜索</el-button>
        <el-button v-permissions:UCENTER="STORE_RECTIFICATION_EXPORT" :icon="Download" size="small" type="primary" @click="exportExcel">
          导出
        </el-button>
        <el-button
          v-if="!isExternal"
          v-permissions:UCENTER="STORE_RECTIFICATION_ADD"
          :icon="Plus"
          size="small"
          type="primary"
          @click="addRecord(null, STORE_RECTIFICATION_ADD)"
        >
          添加
        </el-button>
      </div>
    </el-card>
    <el-table
      v-loading="loading"
      border
      :data="isComponent ? list : tableData"
      :height="isExternal ? 'calc(100vh - 190px)' : 'calc(100vh - 400px)'"
    >
      <el-table-column label="序号" type="index" width="60" />
      <el-table-column label="店面编码" prop="shopNo" width="120" />
      <el-table-column label="展示设计项目编号" prop="code" width="160" />
      <el-table-column label="整改记录" prop="decorateAreaContent" width="100">
        <el-table-column label="整改类型" prop="decorateTypeName" width="120" />
        <el-table-column label="资料实际提交时间" prop="dt_dataCommitDt" width="140" />
        <el-table-column label="应验收时间" prop="dt_shouldCheckAndAcceptDt" width="120" />
        <el-table-column label="首次验收时间" prop="dt_firstCheckAndAcceptDt" width="130" />
        <el-table-column label="首次验收结果" min-width="240" prop="firstCheckAndAcceptResult" show-overflow-tooltip />
        <el-table-column label="首验不合格整改期限" prop="dt_firstUnqualifiedDecorateDeadlineDt" width="150" />
        <el-table-column label="二次验收时间" prop="dt_secondCheckAndAcceptDt" width="120" />
        <el-table-column label="二次验收结果" min-width="240" prop="secondCheckAndAcceptResult" show-overflow-tooltip />
        <el-table-column label="最终验收合格时间" prop="dt_lastCheckAndAcceptDt" width="140" />
        <el-table-column label="最终验收结果" min-width="240" prop="lastCheckAndAcceptResult" show-overflow-tooltip />
        <el-table-column label="实际整改面积(m²)" prop="actualDecorateArea" width="140" />
        <el-table-column label="店面整体面积(m²)" prop="shopOverallArea" width="140" />
        <el-table-column label="首套下样时间" prop="dt_initialSampleOrderDt" width="140" />
        <el-table-column label="最后一套下样时间" prop="dt_lastSampleOrderDt" width="140" />
        <el-table-column label="换样率（%）" prop="changeSampleOrderRate" width="120" />
        <el-table-column label="下样达标率（%）" prop="sampleOrderStandardRate" width="140" />
        <el-table-column label="非标率（%）" prop="noStandardRate" width="120" />
        <el-table-column label="要求下样间隔天数（天）" prop="requestSampleOrderIntervalDays" width="180" />
        <el-table-column label="实际下样间隔天数（天）" prop="actualSampleOrderIntervalDays" width="180" />
        <el-table-column label="下样总套数（套）" prop="sampleOrderTotalNum" width="140" />
      </el-table-column>
      <el-table-column label="整改面积">
        <el-table-column label="橱柜面积(m²)" prop="d_cupboardArea" width="140" />
        <el-table-column label="衣柜面积(m²)" prop="d_wardrobeArea" width="140" />
        <el-table-column label="装甲门面积(m²)" prop="d_armoredDoorArea" width="140" />
        <el-table-column label="木门面积(m²)" prop="d_doorsArea" width="120" />
        <el-table-column label="木门数量" prop="d_woodenDoorNum" width="100" />
        <el-table-column label="金属门窗面积(m²)" prop="d_metalDoorsWindowsArea" width="160" />
        <el-table-column label="氟碳板阳台面积(m²)" prop="d_futanbanBalconyArea" width="180" />
        <el-table-column label="卫浴总面积(m²)" prop="d_bathroomArea" width="180" />
        <el-table-column label="电器百货产品类别" prop="d_cupboardProductTypeName" width="180" />
        <el-table-column label="电器百货专区米数(m²)" prop="d_cupboardUseMeter" width="180" />
        <el-table-column label="电器百货专区面积(m²)" prop="d_cupboardUseArea" width="180" />
        <el-table-column label="家配/软装专区面积(m²)" prop="d_wallDectUseArea" width="180" />
        <el-table-column label="优材专区面积(m²)" prop="d_materialUseArea" width="180" />
        <el-table-column label="定制区面积(m²)" prop="d_customizedArea" width="160" />
        <el-table-column label="非定制区面积(m²)" prop="d_noCustomizedArea" width="160" />
        <el-table-column label="门头面积(m²)" prop="d_doorHeadArea" width="140" />
        <el-table-column label="入户门专区面积(m²)" prop="d_enterDoorsUseArea" width="180" />
        <el-table-column label="工法样板间面积(m²)" prop="d_sampleRoomArea" width="160" />
        <el-table-column label="辅助功能区面积(m²)" prop="d_auxiliaryFunctionArea" width="160" />
        <el-table-column label="设计/洽谈区面积(m²)" prop="d_designArea" width="160" />
        <el-table-column label="文化区面积(m²)" prop="d_cultureArea" width="120" />
        <el-table-column label="会销/前台区面积(m²)" prop="d_receptionArea" width="160" />
        <el-table-column label="公共面积(m²)" prop="d_publicArea" width="120" />
        <el-table-column label="联通楼梯面积(m²)" prop="d_stairArea" width="160" />
      </el-table-column>
      <el-table-column label="店面总面积" prop="shopTotalAreaContent">
        <el-table-column label="橱柜面积(m²)" prop="s_cupboardArea" width="120" />
        <el-table-column label="衣柜面积(m²)" prop="s_wardrobeArea" width="120" />
        <el-table-column label="装甲门面积(m²)" prop="s_armoredDoorArea" width="180" />
        <el-table-column label="木门面积(m²)" prop="s_doorsArea" width="140" />
        <el-table-column label="木门数量" prop="s_woodenDoorNum" width="140" />
        <el-table-column label="金属门窗面积(m²)" prop="s_metalDoorsWindowsArea" width="180" />
        <el-table-column label="氟碳板阳台面积(m²)" prop="s_futanbanBalconyArea" width="180" />
        <el-table-column label="卫浴总面积(m²)" prop="s_bathroomArea" width="160" />
        <el-table-column label="电器百货产品类别" prop="s_cupboardProductTypeName" width="180" />
        <el-table-column label="电器百货专区米数(m²)" prop="s_cupboardUseMeter" width="180" />
        <el-table-column label="电器百货专区面积(m²)" prop="s_cupboardUseArea" width="180" />
        <el-table-column label="家配/软装专区面积(m²)" prop="s_wallDectUseArea" width="180" />
        <el-table-column label="优材专区面积(m²)" prop="s_materialUseArea" width="160" />
        <el-table-column label="定制区面积(m²)" prop="s_customizedArea" width="180" />
        <el-table-column label="非定制区面积(m²)" prop="s_noCustomizedArea" width="160" />
        <el-table-column label="门头面积(m²)" prop="s_doorHeadArea" width="180" />
        <el-table-column label="入户门专区面积(m²)" prop="s_enterDoorsUseArea" width="180" />
        <el-table-column label="工法样板间面积(m²)" prop="s_sampleRoomArea" width="160" />
        <el-table-column label="辅助功能区面积(m²)" prop="s_auxiliaryFunctionArea" width="160" />
        <el-table-column label="设计/洽谈区面积(m²)" prop="s_designArea" width="160" />
        <el-table-column label="文化区面积(m²)" prop="s_cultureArea" width="120" />
        <el-table-column label="会销/前台区面积(m²)" prop="s_receptionArea" width="160" />
        <el-table-column label="公共面积(m²)" prop="s_publicArea" width="120" />
        <el-table-column label="联通楼梯面积(m²)" prop="s_stairArea" width="160" />
      </el-table-column>
      <el-table-column label="更新时间" prop="date_updateDate" width="180" />
      <el-table-column label="更新人" prop="updateByName" />
      <el-table-column label="创建时间" prop="date_createDate" width="180" />
      <el-table-column label="创建人" prop="createByName" />
      <el-table-column fixed="right" label="操作" :width="isComponent ? 80 : '270px'">
        <template #default="scope">
          <template v-if="isComponent">
            <el-button
              v-permissions:UCENTER="STORE_RECTIFICATION_VIEW"
              plain
              size="small"
              type="primary"
              @click="viewRecord(scope.row, STORE_RECTIFICATION_VIEW)"
            >
              查看
            </el-button>
          </template>
          <template v-else>
            <el-button
              v-permissions:UCENTER="STORE_RECTIFICATION_EDIT"
              plain
              size="small"
              type="primary"
              @click="editRecord(scope.row, STORE_RECTIFICATION_EDIT)"
            >
              编辑
            </el-button>
            <el-button
              v-if="isExternal"
              v-permissions:UCENTER="STORE_RECTIFICATION_VIEW"
              plain
              size="small"
              type="info"
              @click="viewRecord(scope.row, STORE_RECTIFICATION_VIEW)"
            >
              查看
            </el-button>
            <template v-if="!isExternal">
              <el-button
                v-if="!isExternal && isShowCheck"
                v-permissions:UCENTER="STORE_RECTIFICATION_CHECK"
                plain
                size="small"
                type="warning"
                @click="checkRecordFlow(scope.row, STORE_RECTIFICATION_CHECK)"
              >
                验收
              </el-button>
              <el-button plain size="small" type="danger" @click="deleteRecord(scope.row)">删除</el-button>
            </template>
          </template>
        </template>
      </el-table-column>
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
    <rectification-form-dialog v-if="!isComponent" ref="rectificationFormRef" @refresh="search" />
  </div>
</template>

<style scoped lang="scss">
:deep(.el-card__body) {
  display: flex;
  width: 100%;
  padding: 10px 14px;
}
//:deep(.el-table--border th, .el-table__fixed-right-patch) {
//  border-bottom-color: #d8dbe1;
//}
//:deep(.el-table--border th) {
//  border-right-color: #d8dbe1;
//}
//:deep(.el-table__fixed-right-patch) {
//  border-right-color: transparent;
//}
</style>
