<script lang="ts" setup>
import { Download } from '@element-plus/icons-vue'
import { OpColumn, OpTable } from '@oppein/vue-component-plus'
import dayjs from 'dayjs'
import { ElMessage, ElMessageBox } from 'element-plus'
import { saveAs } from 'file-saver'
import { computed } from 'vue'
import {
  insTemplateExport,
  instanceCount,
  instanceDelete,
  instanceExportInsData,
  instanceImport,
  instancePageFindByCriteria,
  instanceValidateImport,
  investmentValidateImport,
} from '../api'
import useElesignData from '/@/views/elesignature/hooks/elesignData'

const props = defineProps<{
  isViewPage: boolean
  formData: any
  isCustomerCreatePage: boolean
  formCardWidth: number
}>()
const emit = defineEmits(['changeLoading', 'previewItem', 'updateImportTableData'])
const importParams = ref<any>({
  sendStatusList: [],
  pubId: '',
  pageNo: 1,
  pageSize: 10,
  authFlag: false,
  isCancelFlow: 0,
  id: '',
})
defineExpose({ resetImportData, getImportList, importParams })
const { sendStatusList, getListName } = useElesignData()

const fileToUpload = ref<any>(null)
const exportError = ref({
  dialog: false,
  message: '',
  confirmBtn: false,
})
const importTotal = ref(0)
const importAllTotal = ref(0)
const importTableHeader = ref<any[]>([])
const editTableHeader = ref<any[]>([])
const importList = ref('1')
const searchQtyObj = ref<any>({
  ALL: 0,
  NOT: 0,
  SENDING: 0,
  SUCCESS: 0,
  FAILURE: 0,
})
const isIndeterminate = ref(false)
const sendAllStatus = ref(false)
const editImportDialog = ref<any>(null)
const importTableData = ref<any[]>(props.formData.importTableData)

const importBtnAuth = computed(() => {
  let hadImportBtnAuth = false
  if (
    props.formData.name &&
    props.formData.belongMarketClassify &&
    props.formData.categoryCodes &&
    props.formData.province.length > 0 &&
    props.formData.departmentIds &&
    props.formData.type &&
    props.formData.tempBusinessKey
  ) {
    hadImportBtnAuth = true
  }
  return hadImportBtnAuth
})

async function downloadImportTemplate() {
  const res = await insTemplateExport({
    tempBusinessKey: props.formData.tempBusinessKey,
    tempVersion: props.formData.tempVersion,
  })
  if (res) {
    saveAs(new Blob([res as any], { type: 'application/vnd.ms-excel' }), '电子签发布导入模板.xlsx')
  }
}
function importExcel() {
  fileToUpload.value.value = ''
  fileToUpload.value.click()
}
async function fileSelected() {
  const file = fileToUpload.value.files[0]
  const array = file.name.split('.')
  const ext = array.at(-1).toLocaleLowerCase()
  if (ext != 'xlsx' && ext != 'xls') {
    ElMessage('请上传xlsx或xls文件')
    return
  }
  let formDataObj = new FormData()
  formDataObj.append('file', file)
  const currentTime = Date.now()
  if (!importParams.value.pubId) {
    importParams.value.pubId = -currentTime
  }
  formDataObj.append('pubId', importParams.value.pubId)
  formDataObj.append('belongMarketClassify', props.formData.belongMarketClassify)
  formDataObj.append('tempBusinessKey', props.formData.tempBusinessKey)
  formDataObj.append('tempVersion', props.formData.tempVersion)
  emit('changeLoading', true)
  let ajaxFn = instanceValidateImport
  if (props.isCustomerCreatePage) {
    ajaxFn = investmentValidateImport
    formDataObj.append('dealerId', props.formData.businessId)
  }
  const res: any = await ajaxFn(formDataObj)
  emit('changeLoading', false)
  exportError.value.confirmBtn = false
  switch (res.code) {
    case '100000': {
      ajaxImportList()
      break
    }
    case '120000': {
      exportError.value.dialog = true
      exportError.value.confirmBtn = true
      if (res.data) {
        exportError.value.message = res.data.join('</br>')
      } else {
        exportError.value.message = res.message
      }
      break
    }
    case '100002': {
      exportError.value.dialog = true
      exportError.value.message = res.debug.message
      break
    }
    default: {
      exportError.value.dialog = true
      if (res.data) {
        exportError.value.message = res.data.join('</br>')
      } else {
        exportError.value.message = res.message
      }
    }
  }
}
async function ajaxImportList() {
  const file = fileToUpload.value.files[0]
  let formDataObj = new FormData()
  formDataObj.append('file', file)
  formDataObj.append('pubId', importParams.value.pubId)
  formDataObj.append('belongMarketClassify', props.formData.belongMarketClassify)
  formDataObj.append('tempBusinessKey', props.formData.tempBusinessKey)
  formDataObj.append('tempVersion', props.formData.tempVersion)
  exportError.value.dialog = false
  const res = await instanceImport(formDataObj)
  if (res.status) {
    getImportList()
  } else {
    exportError.value.dialog = true
    exportError.value.confirmBtn = false
    if (res.data) {
      exportError.value.message = res.data.join('</br>')
    } else {
      exportError.value.message = res.message
    }
  }
}
function getAjaxParams() {
  const ajaxParams = Object.assign({}, importParams.value)
  return ajaxParams
}
async function getImportList(id?: any) {
  if (id) {
    importParams.value.pubId = id
  }
  const ajaxParams = getAjaxParams()
  const res: any = await instancePageFindByCriteria(ajaxParams)
  if (res.status) {
    importTotal.value = res.data.total
    if (ajaxParams.sendStatusList.length === 0 && !ajaxParams.docKey) {
      importAllTotal.value = res.data.total
    }
    if (res.data.records.length > 0) {
      const instanceData: any = JSON.parse(res.data.records[0].instanceData)
      if (importTableHeader.value.length === 0) {
        setImportTableHeader(instanceData.headStructureList)
      }
      setImportTableData(res.data.records)
    } else {
      resetImportData()
    }
    getCountObj()
  }
}
function setImportTableHeader(headList: any[]) {
  importTableHeader.value = []
  editTableHeader.value = []
  importTableHeader.value.push(
    {
      name: '序号',
      key: 'index',
      type: 'index',
    },
    {
      name: '电子签模板ID',
      key: 'eleTemplateId',
    }
  )
  headList.forEach((item) => {
    importTableHeader.value.push({
      name: item.name,
      key: item.colKey,
    })
  })
  importTableHeader.value.push(
    { name: '发送状态', key: 'sendStatus' },
    { name: '失败原因', key: 'sendFailReason' },
    { name: '具体发送时间', key: 'sendDt' },
    { name: '编号', key: 'id' }
  )
  importTableHeader.value.forEach((item) => {
    if (!['index', 'sendStatus', 'sendFailReason', 'sendDt', 'id'].includes(item.key)) {
      editTableHeader.value.push(item)
    }
  })
}
function setImportTableData(list: any[]) {
  importTableData.value = []
  list.forEach((item) => {
    const instanceData: any = JSON.parse(item.instanceData)
    const importTableObj: any = {}
    importTableObj.id = item.id
    importTableObj.eleTemplateId = props.formData.tempBusinessKey
    importTableObj.instanceData = instanceData
    for (let key in instanceData.instanceData) {
      importTableObj[key] = instanceData.instanceData[key]
    }
    importTableObj.sendStatus = getListName(sendStatusList.value, item.sendStatus, 'value', 'label')
    importTableObj.sendFailReason = item.sendFailReason
    importTableObj.sendDt = item.sendDt ? dayjs(item.sendDt).format('YYYY-MM-DD HH:mm:ss') : ''
    importTableData.value.push(importTableObj)
  })
  emit('updateImportTableData', importTableData.value)
}
function resetImportData() {
  if (!importAllTotal.value) {
    importTableHeader.value = []
    editTableHeader.value = []
  }
  importTableData.value = []
  importTotal.value = 0
}
async function getCountObj() {
  const ajaxParams = getAjaxParams()
  delete ajaxParams.docKey
  ajaxParams.sendStatusList = []
  const res: any = await instanceCount(ajaxParams)
  if (res.status) {
    searchQtyObj.value.ALL = res.data.allNum
    searchQtyObj.value.NOT = res.data.notNum
    searchQtyObj.value.SENDING = res.data.sendingNum
    searchQtyObj.value.SUCCESS = res.data.successNum
    searchQtyObj.value.FAILURE = res.data.failureNum
  }
}
function handleSendAllStatus(val: any) {
  const sendStatusKeyList = sendStatusList.value.map((item) => item.value)
  importParams.value.sendStatusList = val ? sendStatusKeyList : []
  isIndeterminate.value = false
}
function handleSendStatus(val: any) {
  const sendQty = val.length
  sendAllStatus.value = sendQty === sendStatusList.value.length
  isIndeterminate.value = sendQty > 0 && sendQty < sendStatusList.value.length
}
async function exportList() {
  let ajaxParams = getAjaxParams()
  delete ajaxParams.pageNo
  delete ajaxParams.pageSize
  emit('changeLoading', true)
  const res: any = await instanceExportInsData(ajaxParams)
  emit('changeLoading', false)
  if (res) {
    saveAs(new Blob([res as any], { type: 'application/vnd.ms-excel' }), `${props.formData.name}导出明细.xlsx`)
  }
}
function previewItem(row: any, type: string) {
  emit('previewItem', row, type)
}
function editImportItem(val: any) {
  editImportDialog.value.showEditDialog(val, editTableHeader.value)
}
async function delectImportItem(row: any) {
  const confirm = await ElMessageBox.confirm('删除后将无法恢复，请确认是否要删除？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
  if (confirm === 'confirm') {
    emit('changeLoading', true)
    const res = await instanceDelete({
      id: row.id,
    })
    emit('changeLoading', false)
    if (res.status) {
      ElMessage.success(`删除成功`)
      getImportList()
    }
  }
}
</script>
<template>
  <div>
    <div v-if="formData.tempName" class="pb-2">
      <el-button :disabled="isViewPage" :icon="Download" round @click="downloadImportTemplate">下载导入模板</el-button>
      <span class="pl-5 text-xs text-gray-400">请下载导入模板，发布内容需根据导入模板进行导入！</span>
    </div>
    <div v-if="importBtnAuth">
      <div style="display: flex; align-items: center">
        <el-button :disabled="isViewPage" icon="el-icon-plus" round style="height: 32px" @click="importExcel">导入内容</el-button>
        <div class="text-lg ml-2.5 text-red-600 font-bold leading-tight">
          <div>重要提示:导入时请确保签署人的姓名与手机号是同一人，否则无法完成签署！！！</div>
          <div>例: 姓名: 张三;手机号码: 15888888888;以上手机号码实名的是张三才能进行签署。</div>
        </div>
      </div>
      <input v-show="false" ref="fileToUpload" accept="xlsx/xls" name="file" type="file" @change="fileSelected" />
      <div class="text-xs text-gray-400">只支持上传EXCEL格式</div>
    </div>
    <el-collapse v-if="importAllTotal" v-model="importList" :style="`width: ${formCardWidth - 200}px`">
      <el-collapse-item name="1">
        <template #title>
          <span class="collapsetitle"></span>
          导入明细
        </template>
        <el-form>
          <el-form-item label="发布状态">
            <el-checkbox v-model="sendAllStatus" :indeterminate="isIndeterminate" @change="handleSendAllStatus">
              全选（{{ searchQtyObj.ALL }}）
            </el-checkbox>
            <el-checkbox-group
              v-model="importParams.sendStatusList"
              style="display: inline-block; padding-right: 60px; padding-left: 60px"
              @change="handleSendStatus"
            >
              <el-checkbox v-for="flowStatus in sendStatusList" :key="flowStatus.value" :label="flowStatus.value" :value="flowStatus.value">
                {{ flowStatus.label }}（{{ searchQtyObj[flowStatus.value] }}）
              </el-checkbox>
            </el-checkbox-group>
          </el-form-item>
          <el-form-item class="py-2">
            <el-input
              v-model="importParams.docKey"
              clearable
              placeholder="请输入编号关键词精确搜索"
              style="width: 200px; margin-right: 10px"
            />
            <el-button type="primary" @click="getImportList">搜索</el-button>
            <el-button :disabled="importTableData.length === 0" type="primary" @click="exportList">导出</el-button>
          </el-form-item>
        </el-form>
        <op-table :data="importTableData" :max-height="400">
          <op-column
            v-for="column in importTableHeader"
            :key="column.key"
            :label="column.name"
            :prop="column.key"
            :template="column.template"
            :type="column.type"
            :width="column.width"
          >
            <template #default="scope">
              <span>{{ scope.row[column.key] }}</span>
            </template>
          </op-column>
          <op-column fixed="right" label="操作" width="150">
            <template #default="scope">
              <el-button class="textBtn" text type="primary" @click="previewItem(scope.row, 'import')">预览</el-button>
              <el-button v-if="scope.row.sendStatus === '发送失败'" class="textBtn" text type="primary" @click="editImportItem(scope.row)">
                编辑
              </el-button>
              <el-button v-if="!isViewPage" class="textBtn" text type="danger" @click="delectImportItem(scope.row)">删除</el-button>
            </template>
          </op-column>
        </op-table>
        <el-pagination
          v-model:current-page="importParams.pageNo"
          v-model:page-size="importParams.pageSize"
          class="pagination pt-2"
          layout="total, sizes, prev, pager, next, jumper"
          :page-sizes="[10, 20, 50, 100, 200, 300]"
          :total="importTotal"
          @current-change="getImportList()"
          @size-change="getImportList()"
        />
      </el-collapse-item>
    </el-collapse>
    <el-dialog v-model="exportError.dialog" title="提示" width="50%">
      <div v-html="exportError.message"></div>
      <template #footer>
        <span v-if="exportError.confirmBtn" class="dialog-footer">
          <el-button type="primary" @click="ajaxImportList">确 定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>
<style lang="scss" scoped>
.textBtn {
  padding: 0 5px !important;
}
.pagination {
  justify-content: end !important;
}
.op-table {
  height: unset !important;
  :deep(.el-table__inner-wrapper) {
    height: unset !important;
  }
}
</style>
