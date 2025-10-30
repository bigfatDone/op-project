<script setup lang="tsx">
import { BellFilled, Download, Plus, Refresh, Search } from '@element-plus/icons-vue'
import type { SIGN_ENUM } from '@oppein/vue-component-plus'
import { OpAdvanceSearch, OpColumn, OpFormItemWrap, OpTable, OpTableHeaderConfig } from '@oppein/vue-component-plus'
import dayjs from 'dayjs'
import { ElMessage } from 'element-plus'
import { saveAs } from 'file-saver'
import { Base64 } from 'js-base64'
import JSZip from 'jszip'
import { getCurrentInstance, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { instanceSignUrl, instanceUrge, instanceUrgeBatch, orgInstanceSignUrl } from './api'
import CancelDialog from './components/CancelDialog.vue'
import FullViewPdf from './components/FullViewPdf.vue'
import SignProcess from './components/SignProcess.vue'
import { useEleSignManageForm, useEleSignManageTable } from './composables'
import { useUcPermissionWithAppCode } from '/@/composables/useUcPermissionWithAppCode.ts'
import { useUserStore } from '/@/store/modules/user.ts'
import handleClipboard from '/@/utils/clipboard'
// FIXME: 这里要跟路由配置的name一致
defineOptions({
  name: 'EleSignManageList',
})

const { searchConfig } = useEleSignManageForm()
useUcPermissionWithAppCode('ASSP')
const {
  header,
  data,
  tableId,
  search,
  paginationSearch,
  total,
  loading,
  pagination,
  statusSelectList,
  searchQtyObj,
  isSignFilesDetail,
  isCancelFilesDetail,
  isMyFilesDetail,
  myFlowStatusList,
  listExport,
  isMarket,
} = useEleSignManageTable()
const { userInfo } = useUserStore()
const route = useRoute()
const { proxy } = getCurrentInstance() as any

const opTableRef = ref()
const checkAllFlowStatus = ref(false)
const isIndeterminate = ref(false)
const flowStatusList = ref<string[]>([])
const nodeStatusList = ref('NOT_PROCESS')
const selectList = ref<any[]>([])
const exportError = ref({
  dialog: false,
  message: '',
})
const pdfUrl = ref('')
const fullViewPdf = ref<any>(null)
const cancelDialog = ref<any>(null)
const signProcess = ref<any>(null)
const searchOption = searchConfig.value.map((x) => x.property)

// 高级搜索
const { getAdvanceParams, AdvanceButton, resetParams, SimpleCondition, getSimpleParams } = OpAdvanceSearch(searchConfig, searchOption, {
  componentId: tableId,
})
async function handleAdvanceSearch() {
  const res = await getAdvanceParams()
  if (res.status) {
    search(res.data)
  }
}

async function handleSearch(id?: any) {
  const { data: params } = await getSimpleParams()
  if (id) {
    params.queryCriterias.push({ sign: 'LIKE' as SIGN_ENUM, property: 'insKey', value: id })
  }
  search(params, flowStatusList.value, nodeStatusList.value)
}

async function handleReset() {
  resetParams()
  handleSearch()
}

// 新增
async function handleAdd() {}

async function handleSign(row: any) {
  const signUrl = await getSignUrl(row)
  window.open(signUrl)
}
async function getSignUrl(row: any): Promise<any> {
  loading.value = true
  let ajaxFn = instanceSignUrl
  if (isMarket.value) {
    ajaxFn = orgInstanceSignUrl
  }
  const res = await ajaxFn({ id: row.id })
  loading.value = false
  if (res.status) {
    return res.data
  } else {
    ElMessage('正在生成签署链接，请稍后再试')
    throw new Error('Sign URL generation pending')
  }
}

async function handleExport() {
  listExport()
}
function handleCheckedFlowStatus(val: any) {
  const checkedQty = val.length
  checkAllFlowStatus.value = checkedQty === statusSelectList.value.length
  isIndeterminate.value = checkedQty > 0 && checkedQty < statusSelectList.value.length
}
function handleCheckAllFlowStatus(val: any) {
  const statusSelectKeyList = statusSelectList.value.map((x) => x.value)
  flowStatusList.value = val ? statusSelectKeyList : []
  isIndeterminate.value = false
}
function handleSelectionChange(val: any) {
  selectList.value = val
}
async function handleBatchDownload() {
  loading.value = true
  const canDownloadList: any[] = []
  const noCanDownloadList: any[] = []
  selectList.value.forEach((item: any, index: number) => {
    if (['SIGNED', 'CANCEL'].includes(item.flowStatus)) {
      if (item.flowDocOssKey) {
        canDownloadList.push({
          name: `${index + 1}.${item.docTitle}.pdf`,
          flowDocOssKey: item.flowDocOssKey,
          url: '',
        })
      } else {
        noCanDownloadList.push(`"${item.docTitle}"`)
      }
    }
  })
  if (canDownloadList.length === 0 && noCanDownloadList.length === 0) {
    ElMessage('请选择签署完成或已作废的文档明细')
    loading.value = false
    return
  }
  if (canDownloadList.length === 0 && noCanDownloadList.length > 0) {
    ElMessage(`${noCanDownloadList.join(';')}正在生成签署文档，请稍后下载`)
    loading.value = false
    return
  }
  let getUrlPromises: Promise<any>[] = []
  canDownloadList.forEach((item) => {
    getUrlPromises.push(proxy.$upload.downloadPath(item.flowDocOssKey, item.name, 1))
  })
  Promise.all(getUrlPromises).then((res) => {
    canDownloadList.forEach((item, index) => {
      item.url = res[index]
    })
    toBatchDownload(canDownloadList, noCanDownloadList)
  })
}
async function toBatchDownload(canDownloadList: any[], noCanDownloadList: any[]) {
  let folderName = '签署文档明细'
  if (isCancelFilesDetail.value) {
    folderName = '作废文档明细'
  } else if (isMyFilesDetail.value) {
    folderName = '我的签署文档'
  }
  folderName += `(${dayjs(Date.now()).format('YYYY-MM-DD')})`
  const zip = new JSZip()
  let folder = zip.folder(folderName)
  const downloadTasks = canDownloadList.map((item) => {
    return fetch(item.url).then((res) => {
      folder?.file(item.name, res.blob(), { binary: true })
    })
  })
  Promise.all(downloadTasks).then(() => {
    zip
      .generateAsync({
        type: 'blob',
        compression: 'DEFLATE',
        compressionOptions: {
          level: 9,
        },
      })
      .then((content) => {
        saveAs(content, folderName)
        if (noCanDownloadList.length > 0) {
          ElMessage(`${noCanDownloadList.join(';')}正在生成签署文档，请稍后下载`)
        }
        loading.value = false
      })
  })
}

interface BatchUrgResponse {
  status: boolean
  data: {
    failureList: Array<{ id: string }>
  }
}

async function batchUrgEleSign() {
  loading.value = true
  let batchUrgId: string[] = []
  selectList.value.forEach((item: any) => {
    if (item.flowStatus === 'SIGNING' && item.signerMobile && item.signerMobile.length === 11) {
      batchUrgId.push(item.id)
    }
  })
  if (batchUrgId.length === 0) {
    ElMessage('请选择“签署中”的文档明细进行催办！')
    loading.value = false
    return
  }
  const res = (await instanceUrgeBatch({ idList: batchUrgId })) as unknown as BatchUrgResponse
  if (res.status) {
    loading.value = false
    if (res.data.failureList && res.data.failureList.length > 0) {
      let idList: string[] = []
      res.data.failureList.forEach((item: any) => {
        idList.push(item.id)
      })
      exportError.value.dialog = true
      exportError.value.message = `${idList.join(';')}因频繁发送催办失败，请5分钟后重试！`
    } else {
      ElMessage.success('成功发送批量催办！')
      handleSearch()
    }
  }
}
function confirmMsg() {
  exportError.value.dialog = false
  handleSearch()
}
function getSignBtnAuth(row: any) {
  let hadAuth = false
  if (isMarket.value) {
    if (isMyFilesDetail.value && row.flowStatus === 'SIGNING' && row.signerMobile && row.signerMobile.length === 11) {
      hadAuth = true
    }
  } else {
    if (isMyFilesDetail.value && row.flowStatus === 'SIGNING' && row.signerMobile === userInfo?.account) {
      hadAuth = true
    }
  }
  return hadAuth
}
function previewPdf(row: any) {
  if (isMarket.value) {
    marketPreviewPdf(row)
  } else {
    groupPreviewPdf(row)
  }
}
async function marketPreviewPdf(row: any) {
  const signUrl = await getSignUrl(row)
  window.open(signUrl)
}
async function groupPreviewPdf(row: any) {
  if (!row.flowPreviewOssKey) {
    ElMessage('正在生成预览文件，请稍后再试')
    return
  }
  const previewUrl = await proxy.$upload.downloadPath(row.flowPreviewOssKey, `${row.docTitle}.pdf`, 1)
  pdfUrl.value = `https://fileview.oppein.com/onlinePreview?url=${window.encodeURIComponent(Base64.encode(previewUrl))}`
  fullViewPdf.value.openDialog(row)
}
function cancelSignFiles(row: any) {
  cancelDialog.value?.openDialog(row)
}
function showLoading(val: boolean) {
  loading.value = val
}
async function urgeELeSign(row: any) {
  loading.value = true
  const res = (await instanceUrge({ id: row.id })) as unknown as { status: boolean; data: any }
  loading.value = false
  if (res.status) {
    if (res.data.failureList && res.data.failureList.length > 0) {
      ElMessage('因频繁发送催办失败，请5分钟后重试！')
    } else {
      row.urgeNum += 1
      ElMessage.success('成功发送催办！')
    }
  }
}
function downloadPdf(row: any) {
  if (isMarket.value) {
    marketDownloadPdf(row)
  } else {
    groupDownloadPdf(row)
  }
}
async function marketDownloadPdf(row: any) {
  const signUrl = await getSignUrl(row)
  window.open(signUrl)
}
async function groupDownloadPdf(row: any) {
  if (!row.flowDocOssKey) {
    ElMessage('正在生成签署文档，请稍后下载')
    return
  }
  const downloadPdfUrl = await proxy.$upload.downloadPath(`${row.flowDocOssKey}`, `${row.docTitle}.pdf`, 1)
  const response = await fetch(downloadPdfUrl as any)
  const blob = await response.blob()
  saveAs(blob, `${row.docTitle}.pdf`)
}
function viewSignProcess(row: any) {
  signProcess.value?.openDialog(row)
}
async function copySignUrl(row: any) {
  const signUrl = await getSignUrl(row)
  handleClipboard(signUrl, '复制签署链接成功')
}
function btnAuth(type: string) {
  if (isSignFilesDetail.value) {
    return `${type}SignFilesDetail`
  } else if (isCancelFilesDetail.value) {
    return `${type}CancelFilesDetail`
  } else {
    return ''
  }
}

onMounted(() => {
  handleSearch(route.query.id as string)
})
</script>

<template>
  <div class="base-table">
    <el-card class="search-area" shadow="hover">
      <el-row :gutter="10">
        <simple-condition />
        <el-col :span="24">
          <template v-if="!isMyFilesDetail">
            <op-form-item-wrap label="状态" :lg="24" :md="24" prop="flowStatus" :xl="24">
              <el-checkbox v-model="checkAllFlowStatus" :indeterminate="isIndeterminate" @change="handleCheckAllFlowStatus">
                全部（{{ searchQtyObj.ALL }}）
              </el-checkbox>
              <el-checkbox-group
                v-model="flowStatusList"
                style="display: inline-block; padding-left: 60px"
                @change="handleCheckedFlowStatus"
              >
                <el-checkbox
                  v-for="flowStatus in statusSelectList"
                  :key="flowStatus.value"
                  :label="flowStatus.value"
                  :value="flowStatus.value"
                >
                  {{ flowStatus.label }}（{{ searchQtyObj[flowStatus.value] }}）
                </el-checkbox>
              </el-checkbox-group>
            </op-form-item-wrap>
          </template>
          <template v-else>
            <op-form-item-wrap :lg="24" :md="24" prop="nodeStatusList" :xl="24">
              <el-radio-group v-model="nodeStatusList">
                <el-radio
                  v-for="flowStatus in myFlowStatusList"
                  :key="flowStatus.value"
                  :label="flowStatus.value"
                  :value="flowStatus.value"
                >
                  {{ flowStatus.label }}（{{ searchQtyObj[flowStatus.value] }}）
                </el-radio>
              </el-radio-group>
            </op-form-item-wrap>
          </template>
        </el-col>
        <div class="search-button-area">
          <el-button :icon="Search" plain type="primary" @click="handleSearch">搜索</el-button>
          <advance-button class="mx-2" @click="handleAdvanceSearch" />
          <el-button :icon="Refresh" plain @click="handleReset">重置</el-button>
        </div>
      </el-row>
    </el-card>
    <el-card class="table-area" shadow="hover">
      <template #header>
        <el-row class="w-full">
          <el-col :span="6">
            <div class="ml-2 mt-2 font-600"></div>
          </el-col>
          <el-col class="text-right" :span="18">
            <el-button :icon="Plus" plain type="primary" @click="handleAdd">新增</el-button>
            <el-button v-permissions:ASSP="btnAuth('export')" :icon="Download" @click="handleExport">导出</el-button>
            <el-button
              v-if="!isMarket"
              v-permissions:ASSP="btnAuth('batchDownload')"
              :disabled="selectList.length === 0"
              :icon="Download"
              @click="handleBatchDownload"
            >
              批量下载
            </el-button>
            <el-button
              v-if="!isMyFilesDetail"
              v-permissions:ASSP="btnAuth('batchUrg')"
              :disabled="selectList.length === 0"
              :icon="BellFilled"
              @click="batchUrgEleSign"
            >
              批量催办
            </el-button>
            <op-table-header-config class="ml-3" :table-id="tableId" :table-ref="opTableRef" />
          </el-col>
        </el-row>
      </template>
      <op-table
        ref="opTableRef"
        :bottom-offset="92"
        :data="data"
        :loading="loading"
        :table-id="tableId"
        @selection-change="handleSelectionChange"
      >
        <op-column
          v-for="column in header"
          :key="column.prop"
          align="center"
          :label="column.label"
          :prop="column.prop"
          :template="column.template"
          :type="column.type"
          :width="column.width"
        />
        <op-column fixed="right" header-align="center" label="操作" width="300">
          <template #default="scope">
            <div class="my-1 bg-white">
              <el-button
                v-if="getSignBtnAuth(scope.row)"
                class="textBtn"
                plain
                size="small"
                text
                type="primary"
                @click="handleSign(scope.row)"
              >
                签署
              </el-button>
              <el-button
                v-permissions:ASSP="btnAuth('preview')"
                class="textBtn"
                plain
                size="small"
                text
                type="primary"
                @click="previewPdf(scope.row)"
              >
                预览
              </el-button>
              <el-button
                v-if="['SIGNING', 'SIGNED'].includes(scope.row.flowStatus) && isSignFilesDetail"
                v-permissions:ASSP="btnAuth('cancel')"
                class="textBtn"
                plain
                size="small"
                text
                type="primary"
                @click="cancelSignFiles(scope.row)"
              >
                作废
              </el-button>
              <el-button
                v-if="
                  ['SIGNING'].includes(scope.row.flowStatus) &&
                  scope.row.signerMobile &&
                  scope.row.signerMobile.length === 11 &&
                  !isMyFilesDetail
                "
                v-permissions:ASSP="btnAuth('urg')"
                class="textBtn"
                plain
                size="small"
                text
                type="primary"
                @click="urgeELeSign(scope.row)"
              >
                催办({{ scope.row.urgeNum }})
              </el-button>
              <el-button
                v-if="['SIGNED', 'CANCEL'].includes(scope.row.flowStatus)"
                v-permissions:ASSP="btnAuth('download')"
                class="textBtn"
                plain
                size="small"
                text
                type="primary"
                @click="downloadPdf(scope.row)"
              >
                下载
              </el-button>
              <el-button
                v-permissions:ASSP="btnAuth('signProcess')"
                class="textBtn"
                size="small"
                text
                type="primary"
                @click="viewSignProcess(scope.row)"
              >
                签署进度
              </el-button>
              <el-button
                v-if="scope.row.flowStatus === 'SIGNING' && !isMyFilesDetail"
                class="textBtn"
                size="small"
                text
                type="primary"
                @click="copySignUrl(scope.row)"
              >
                复制签署链接
              </el-button>
            </div>
          </template>
        </op-column>
      </op-table>
      <div class="flex justify-end">
        <el-pagination
          v-model:current-page="pagination.pageNo"
          v-model:page-size="pagination.pageSize"
          background
          class="mt-2"
          layout="total, prev, pager, next, sizes"
          :total="total"
          @change="paginationSearch"
        />
      </div>
    </el-card>
    <el-dialog v-model="exportError.dialog" title="提示" width="50%">
      <div v-html="exportError.message"></div>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="primary" @click="confirmMsg">确 定</el-button>
        </span>
      </template>
    </el-dialog>
    <full-view-pdf ref="fullViewPdf" :pdf-url="pdfUrl" :show-right="true" title="签署文档明细详情页" />
    <cancel-dialog ref="cancelDialog" @show-loading="showLoading" @update-list="handleSearch" />
    <sign-process ref="signProcess" />
  </div>
</template>
<style lang="scss" scoped>
.textBtn {
  padding: 0 5px !important;
}
</style>
