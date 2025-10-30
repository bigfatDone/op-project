<script lang="ts" setup>
import { OpColumn, OpTable } from '@oppein/vue-component-plus'
import { fetchEleTemplateManageRecords } from '../../eleTemplateManage/api'
import useElesignData from '/@/views/elesignature/hooks/elesignData'

const emit = defineEmits(['handleEleTemplate', 'previewItem'])
const { templateTypeList, statusList, getListName } = useElesignData()
defineExpose({ openDialog })
const eleTemplateLoading = ref<boolean>(false)
const eleTemplateDialog = ref(false)
const eleEleTemplateformParams = ref<any>({
  belongMarketClassify: '',
  type: '',
  status: 'ACTIVATED',
  lastUpdateDt: '',
  lastUpdateDtStart: '',
  lastUpdateDtEnd: '',
  keyword: '',
  pageNo: 1,
  pageSize: 20,
  orderDescs: [
    {
      col: 'last_update_dt',
      desc: true,
    },
  ],
})
const tableData = ref<any[]>([])
const total = ref(0)
const tableHeader = [
  { name: '序号', width: 60, type: 'index' },
  { name: '电子签模板ID', key: 'businessKey', width: 180 },
  {
    name: '电子签模板名称',
    key: 'name',
    width: 200,
    showTooltip: true,
  },
  { name: '所属事业部', key: 'belongMarketClassifyName', width: 160 },
  {
    name: '模板类型',
    key: 'type',
    width: 140,
    template: (h: any, props: any) => {
      const typeData = getListName(templateTypeList.value, props.row.type, 'value', 'label')
      return h('div', {}, typeData)
    },
  },
  {
    name: '状态',
    key: 'status',
    width: 120,
    template: (h: any, props: any) => {
      const statusData = getListName(statusList.value, props.row.status, 'value', 'label')
      return h('div', {}, statusData)
    },
  },
  { name: '版本号', key: 'version', width: 140 },
  {
    name: '更新时间',
    key: 'lastUpdateDt',
    width: 160,
    type: 'date',
  },
  {
    name: '更新人',
    key: 'lastUpdator',
    width: 100,
  },
  {
    name: '创建时间',
    key: 'createDt',
    width: 160,
    type: 'date',
  },
  {
    name: '创建人',
    key: 'creator',
    width: 100,
  },
]
const openDialogObj = ref<any>({})

function openDialog(data: any) {
  openDialogObj.value = data
  eleTemplateDialog.value = true
  searchList()
}
async function searchList() {
  if (!openDialogObj.value.belongMarketClassify) return
  eleTemplateLoading.value = true
  const ajaxParams = Object.assign({}, eleEleTemplateformParams.value)
  ajaxParams.belongMarketClassify = openDialogObj.value.belongMarketClassify
  ajaxParams.type = openDialogObj.value.type
  if (ajaxParams.lastUpdateDt) {
    ajaxParams.lastUpdateDtStart = ajaxParams.lastUpdateDt[0]
    ajaxParams.lastUpdateDtEnd = ajaxParams.lastUpdateDt[1] + 24 * 60 * 60 * 1000 - 1
  }
  if (!ajaxParams.lastUpdateDtStart) {
    delete ajaxParams.lastUpdateDtStart
  }
  if (!ajaxParams.lastUpdateDtEnd) {
    delete ajaxParams.lastUpdateDtEnd
  }
  delete ajaxParams.lastUpdateDt
  const res = await fetchEleTemplateManageRecords(ajaxParams)
  eleTemplateLoading.value = false
  if (res.status) {
    tableData.value = res.data.records
    total.value = res.data.total
  }
}
function previewItem(row: any, type: string) {
  emit('previewItem', row, type)
}
function handleEleTemplate(row: any) {
  eleTemplateDialog.value = false
  emit('handleEleTemplate', row)
}
</script>

<template>
  <div>
    <el-dialog v-model="eleTemplateDialog" :append-to-body="true" title="选择电子签模板" width="80%">
      <el-form ref="searchForm" class="searchForm" :inline="true" :model="eleEleTemplateformParams">
        <el-form-item label="更新时间">
          <el-date-picker
            v-model="eleEleTemplateformParams.lastUpdateDt"
            end-placeholder="结束日期"
            range-separator="至"
            start-placeholder="开始日期"
            type="daterange"
            value-format="x"
          />
        </el-form-item>
        <el-form-item>
          <el-input
            v-model="eleEleTemplateformParams.keyword"
            clearable
            placeholder="请输入电子签模板ID/电子签模板名称关键字"
            style="width: 300px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="searchList">搜索</el-button>
        </el-form-item>
      </el-form>
      <op-table :data="tableData" :loading="eleTemplateLoading" :max-height="600">
        <op-column
          v-for="column in tableHeader"
          :key="column.key"
          :label="column.name"
          :prop="column.key"
          :show-tooltip="column.showTooltip"
          :template="column.template"
          :type="column.type"
          :width="column.width"
        />
        <op-column fixed="right" label="操作" width="200">
          <template #default="scope">
            <el-button text type="primary" @click="previewItem(scope.row, 'template')">预览</el-button>
            <el-button text type="primary" @click="handleEleTemplate(scope.row)">选择</el-button>
          </template>
        </op-column>
      </op-table>
      <el-pagination
        v-model:current-page="eleEleTemplateformParams.pageNo"
        v-model:page-size="eleEleTemplateformParams.pageSize"
        class="pagination"
        layout="total, sizes, prev, pager, next, jumper"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :total="total"
        @current-change="searchList()"
        @size-change="searchList()"
      />
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="eleTemplateDialog = false">关 闭</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>
<style scoped>
.pagination {
  justify-content: flex-end;
  padding-top: 10px;
}
</style>
