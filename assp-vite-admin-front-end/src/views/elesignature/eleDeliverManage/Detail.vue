<script lang="ts" setup>
import { Back, Edit, Plus, Search } from '@element-plus/icons-vue'
import { useAdaptHeight, useDictData, useFormValidate } from '@oppein-component-plus/hooks'
import { ActionButtons } from '@oppein/flow-component-plus'
import { OpDepartmentCascader, OpFormItemWrap, OpUcAllSelector } from '@oppein/vue-component-plus'
import { ElMessage } from 'element-plus'
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import eventBus from 'vue3-eventbus'
import { getEleFormData, instancePreview, templatePreview } from './api'
import EleFlow from './components/EleFlow.vue'
import EleTemplateDialog from './components/EleTemplateDialog.vue'
import FlowCountersign from './components/FlowCountersign.vue'
import ImportTableData from './components/ImportTableData.vue'
import RegionDialog from './components/RegionDialog.vue'
import SubmitDialog from './components/SubmitDialog.vue'
import { useEleDeliverManageForm, useEleDeliverManagePermission } from './composables'
// FIXME: 这里要跟路由配置的name一致
defineOptions({
  name: 'EleDeliverManageDetail',
})

const props = defineProps({
  type: {
    type: String,
    default: 'view',
  },
})

// FIXME: 这里根据需求补充详细的页面可编辑逻辑
const editable = computed(() => {
  //  || ['事业部负责人会签', '总经室审批'].includes(formData.wfCurNode)
  return props.type !== 'view' && !['事业部负责人会签', '总经室审批'].includes(formData.wfCurNode)
})

const router = useRouter()
const route = useRoute()
const isShowPage = ref(false)
const loading = ref(false)
const eleTemplateDialogRef = ref<any>(null)
const importTableDataRef = ref<any>(null)
const checkerKey = ref('dyfo_elec_contract')

// 自适应高度
const formCard = ref<any>(null)
const { adaptHeight } = useAdaptHeight(formCard as any, 140)
const formCardWidth = ref(0)

// 表单字段
const {
  formRef,
  formData,
  belongMarketClassifyOptions,
  typeOptions,
  categoryCodesOptions,
  handleCreate,
  getDetailData,
  isCreatEditPage,
  isOnlyCreatePage,
  isViewPage,
  isCustomerCreatePage,
  isHandlePage,
  isViewAndNodePage,
} = useEleDeliverManageForm()
const { permission, rules } = useEleDeliverManagePermission(formData)
const { validate } = useFormValidate(formRef)
const submitDialogRef = ref<any>(null)
const flowCountersignRef = ref<any>(null)
const tabsConfig = ref<any[]>(['agent_position', 'agent_market'])
const eleFormData = ref<any>({})
function handleBack() {
  router.back()
}

async function handleSubmit(type: string) {
  loading.value = true
  const { valid, res } = await handleCreate(type, importTableDataRef.value.importParams)
  loading.value = false
  if (!valid) {
    return
  }
  if (importTableDataRef.value.importParams.pubId < 0) {
    importTableDataRef.value.importParams.pubId = res.data
  }
  // FIXME: 跳转到列表页，根据需求需要自行调整,如果是弹窗则不需要这行代码，直接关闭弹窗即可
  // router.replace({ name: 'EleDeliverManage' })
}
async function handlePublish() {
  let valid = await validate()
  if (!valid) {
    return
  }
  if (valid && formData.importTableData.length === 0) {
    ElMessage.error('发布内容不能为空')
    return
  }
  submitDialogRef.value?.openDialog()
}
function handleEleTemplateList() {
  eleTemplateDialogRef.value.openDialog(formData)
}
function handleEleTemplate(row: any) {
  formData.tempName = row.name
  formData.tempBusinessKey = row.businessKey
  formData.tempVersion = row.version
  resetImportData()
}
function resetImportData() {
  importTableDataRef.value?.resetImportData()
}
function getDefaultReceiveRange() {
  const { getDictData } = useDictData(['ROOT_MARKET_POST_TYPE'])
  getDictData().then((dictData) => {
    const defaultReceiveRange = dictData['ROOT_MARKET_POST_TYPE'].value
    const defaultReceiveRangeObj = defaultReceiveRange.find((x: any) => x.label === '系统管理员')
    formData.receiveRange = {
      classify: [],
      markets: [],
      oppein: [],
      position: [],
      skills: [],
      users: [],
    }
    formData.receiveRange.position.push({
      id: defaultReceiveRangeObj.id,
      label: defaultReceiveRangeObj.label,
      marketClassify: 'all',
      marketClassifyName: '全部',
      positionId: defaultReceiveRangeObj.id,
      positionName: defaultReceiveRangeObj.label,
      positionType: defaultReceiveRangeObj.type,
      positionValue: defaultReceiveRangeObj.value,
      type: defaultReceiveRangeObj.type,
    })
    formData.positionIds = defaultReceiveRangeObj.id
  })
}
function changeLoading(val: any) {
  loading.value = val
}
async function previewItem(row: any, type: any) {
  loading.value = true
  let ajaxFn = null
  let ajaxParams = {}
  if (type === 'template') {
    ajaxFn = templatePreview
    ajaxParams = {
      content: row.content,
      params: row.params,
      seals: row.seals,
    }
  } else {
    ajaxFn = instancePreview
    ajaxParams = {
      businessKey: formData.tempBusinessKey,
      version: formData.tempVersion,
      instanceData: row.instanceData.instanceData,
    }
  }
  const res = await ajaxFn(ajaxParams)
  loading.value = false
  if (res) {
    const blob = new Blob([res as any], { type: 'application/pdf' })
    const url = URL.createObjectURL(blob)
    window.open(url)
  }
}
function getClassifyName(data: any) {
  const classifyObj = belongMarketClassifyOptions.value.find((x: any) => x.value === data)
  formData.belongMarketClassifyName = classifyObj?.label || ''
}
function getCategory(val: any) {
  let categoryList: any[] = []
  val.forEach((item: any) => {
    categoryList.push(categoryCodesOptions.value.find((x: any) => x.value === item)?.label || '')
  })
  formData.category = categoryList
}
function updateFormCardWidth() {
  if (formCard.value) {
    formCardWidth.value = formCard.value.$el.offsetWidth || 0
  }
}
function updateImportTableData(val: any) {
  formData.importTableData = val
}
async function saveEleDeliver(saveType: any) {
  let type = saveType
  if (saveType && saveType.type === 'edit') type = 'edit'
  const { valid } = await handleCreate(type, importTableDataRef.value.importParams, saveType)
  loading.value = false
  if (!valid) {
    return
  }
}
async function countersignUsers(
  selectUsers: { account: string }[],
  selectUsers1: { account: string }[],
  needAudit: boolean,
  isFlowCountersign: boolean
) {
  let assigneesArr: string[] = []
  selectUsers.forEach((item) => {
    assigneesArr.push(item.account)
  })

  let assigneesArr1: string[] = []
  selectUsers1.forEach((item) => {
    assigneesArr1.push(item.account)
  })

  formData.needAudit = needAudit
  formData.assignees = assigneesArr.join(',')
  formData.assignees2 = assigneesArr1.join(',')
  if (isFlowCountersign) return
  loading.value = true
  const { valid } = await handleCreate('publish', importTableDataRef.value.importParams)
  loading.value = false
  if (!valid) {
    return
  }
  // FIXME: 跳转到列表页，根据需求需要自行调整,如果是弹窗则不需要这行代码，直接关闭弹窗即可
  router.replace({ name: 'EleDeliverManage' })
}
function showCountersignDialog() {
  flowCountersignRef.value.showCountersignDialog()
}
function changeDepartment(val: any) {
  console.log(val, 'val')
}
async function onBeforeAction(type: string, params: any) {
  let valid = await validate()
  if (!valid) {
    return false
  }
  if (type === '/task/apply' && params.isEleSelectUserDialog !== false) {
    const users: any = await getCounterSignUser()
    let assigneesArr: string[] = []
    let assigneesArr1: string[] = []
    if (users.selectUsers && users.selectUsers.length > 0) {
      users.selectUsers.forEach((item: any) => {
        assigneesArr.push(item.account)
      })
    }
    if (users.selectUsers1 && users.selectUsers1.length > 0) {
      users.selectUsers1.forEach((item: any) => {
        assigneesArr1.push(item.account)
      })
    }
    eleFormData.value[checkerKey.value].hq_shenheren = assigneesArr.join(',')
    if (isOnlyCreatePage.value) {
      eleFormData.value[checkerKey.value].zjs_shenheren = assigneesArr1.join(',')
    }
    const ajaxRes = await editFormData(assigneesArr)
    if (!ajaxRes) {
      return false
    }
  }
  params.formData = eleFormData.value
  params.scenario = 'DEFAULT'
}
function editFormData(user: string[]) {
  return new Promise((resolve) => {
    eventBus.on('getSaveEleDeliverRes', (val: any) => {
      resolve(val)
    })
    saveEleDeliver({ type: 'edit', user })
  })
}
function getCounterSignUser() {
  return new Promise((resolve) => {
    flowCountersignRef.value.showCountersignDialog(true)
    eventBus.on('getUsers', (val: any) => {
      resolve(val)
    })
  })
}
function oneNodeAuto(key: string) {
  let nodeAuto = false
  const disableKey = ['name', 'belongMarketClassify', 'type', 'tempName']
  if (formData.wfCurNode === '发起人申请' && disableKey.includes(key)) {
    nodeAuto = true
  }
  return nodeAuto
}
async function handleEleFormData(taskId: string) {
  const res = await getEleFormData({ id: taskId, type: 'PC' })
  eleFormData.value = res.data.data
}
function handleSuccess() {
  ElMessage.success('操作成功')
  router.back()
}
function handleRouterBack() {
  router.back()
}
function OnError(msg: string) {
  ElMessage.error(msg)
}

onMounted(async () => {
  if (route.query.id) {
    await getDetailData(route.query.id as string)
    isShowPage.value = true
    importTableDataRef.value?.getImportList(route.query.id)
    if (formData.wfTasksId) {
      handleEleFormData(formData.wfTasksId)
    }
  } else {
    getDefaultReceiveRange()
    isShowPage.value = true
  }
  nextTick(() => {
    updateFormCardWidth()
  })
})
onUnmounted(() => {
  eventBus.off('getUsers')
  // eventBus.off('getValidateFormRes')
  eventBus.off('getSaveEleDeliverRes')
})

// 其他业务逻辑在这下面开始写，建议写成组合式函数，方便逻辑整合
</script>

<template>
  <el-card ref="formCard" body-class="formCard" :body-style="{ height: adaptHeight }">
    <template #header>
      <el-row class="w-full flex justify-between">
        <div class="mt-2 font-bold"></div>
        <div>
          <action-buttons
            v-if="isHandlePage && formData.wfTasksId"
            class="inline-block mr-4"
            :inst-id="formData.wfInstanceId"
            :on-before-action="onBeforeAction"
            :task-id="formData.wfTasksId"
            @handle-back="handleRouterBack"
            @handle-error="OnError"
            @handle-success="handleSuccess"
          />
          <el-button v-if="isCreatEditPage" :icon="Plus" type="primary" @click="handlePublish()">提交</el-button>
          <el-button v-if="isCreatEditPage && !isCustomerCreatePage" :icon="Edit" type="primary" @click="handleSubmit('draft')">
            保存草稿
          </el-button>
          <el-button v-if="!isHandlePage || !formData.wfTasksId" :icon="Back" @click="handleBack">返回</el-button>
        </div>
      </el-row>
    </template>
    <el-scrollbar class="pr-4">
      <el-form
        ref="formRef"
        v-loading.fullscreen.lock="loading"
        class="overflow-x-hidden"
        :disabled="!editable"
        label-width="auto"
        :model="formData"
        :rules="rules"
        status-icon
        :validate-on-rule-change="editable"
      >
        <el-row :gutter="20">
          <op-form-item-wrap label="电子签发布名称" :lg="12" :md="12" :permission="permission.name" prop="name" :xl="12">
            <el-input v-model="formData.name" clearable :disabled="oneNodeAuto('name')" placeholder="请输入电子签发布名称" />
          </op-form-item-wrap>
          <op-form-item-wrap
            label="所属事业部"
            :lg="12"
            :md="12"
            :permission="permission.belongMarketClassify"
            prop="belongMarketClassify"
            :xl="12"
          >
            <el-select
              v-model="formData.belongMarketClassify"
              clearable
              :disabled="oneNodeAuto('belongMarketClassify')"
              placeholder="请选择所属事业部"
              style="width: 100%"
              @change="getClassifyName"
            >
              <el-option v-for="item of belongMarketClassifyOptions" :key="String(item.value)" :label="item.label" :value="item.value" />
            </el-select>
          </op-form-item-wrap>
          <op-form-item-wrap label="发布品类" :lg="12" :md="12" :permission="permission.categoryCodes" prop="categoryCodes" :xl="12">
            <el-select
              v-model="formData.categoryCodes"
              clearable
              multiple
              placeholder="请选择发布品类"
              style="width: 100%"
              @change="getCategory"
            >
              <el-option v-for="item of categoryCodesOptions" :key="String(item.value)" :label="item.label" :value="item.value" />
            </el-select>
          </op-form-item-wrap>
          <op-form-item-wrap label="发布省份" :lg="12" :md="12" :permission="permission.province" prop="province" :xl="12">
            <region-dialog v-if="isShowPage" v-model="formData.province" :disabled="oneNodeAuto('province')" />
          </op-form-item-wrap>
          <op-form-item-wrap label="发布部门" :lg="12" :md="12" :permission="permission.departmentIds" prop="departmentIds" :xl="12">
            <op-department-cascader
              v-model="formData.departmentIds"
              :disabled="oneNodeAuto('departmentIds')"
              :on-change="changeDepartment"
            />
          </op-form-item-wrap>
          <op-form-item-wrap label="电子签发布类型" :lg="12" :md="12" :permission="permission.type" prop="type" :xl="12">
            <el-select
              v-model="formData.type"
              clearable
              :disabled="oneNodeAuto('type')"
              placeholder="请选择电子签发布类型"
              style="width: 100%"
            >
              <el-option v-for="item of typeOptions" :key="String(item.value)" :label="item.label" :value="item.value" />
            </el-select>
          </op-form-item-wrap>
          <op-form-item-wrap label="接收范围" :lg="24" :md="24" :permission="permission.receiveRange" prop="receiveRange" :xl="24">
            <op-uc-all-selector v-model="formData.receiveRange" class="receiveRangeClass" :tabs-config="tabsConfig" />
          </op-form-item-wrap>
          <op-form-item-wrap label="电子签模板" :lg="12" :md="12" :permission="permission.tempName" prop="tempName" :xl="12">
            <el-input
              v-model="formData.tempName"
              clearable
              :disabled="oneNodeAuto('tempName')"
              placeholder="请输入电子签模板"
              :prefix-icon="Search"
              @click="handleEleTemplateList"
            />
          </op-form-item-wrap>
          <op-form-item-wrap label="所属电子签模板版本" :lg="12" :md="12" :permission="permission.tempVersion" prop="tempVersion" :xl="12">
            <el-input v-model="formData.tempVersion" />
          </op-form-item-wrap>
        </el-row>
        <el-row :gutter="20">
          <op-form-item-wrap label="发布内容" :lg="24" :md="24" :permission="permission.importTableData" prop="importTableData" :xl="24">
            <import-table-data
              ref="importTableDataRef"
              :form-card-width="formCardWidth"
              :form-data="formData"
              :is-customer-create-page="isCustomerCreatePage"
              :is-view-page="isViewAndNodePage"
              @change-loading="changeLoading"
              @preview-item="previewItem"
              @update-import-table-data="updateImportTableData"
            />
          </op-form-item-wrap>
        </el-row>
        <el-row :gutter="20">
          <op-form-item-wrap label="发布说明" :lg="24" :md="24" :permission="permission.pubDesc" prop="pubDesc" :xl="24">
            <el-input
              v-model="formData.pubDesc"
              clearable
              :maxlength="200"
              placeholder="请输入发布说明"
              :rows="5"
              show-word-limit
              type="textarea"
            />
          </op-form-item-wrap>
        </el-row>
        <el-row :gutter="20">
          <ele-flow
            :checker-key="checkerKey"
            :detail-data="formData"
            :inst-id="formData.wfInstanceId"
            :is-handle-page="isHandlePage"
            :is-only-create-page="isOnlyCreatePage"
            :is-view-page="isViewPage"
            :task-id="formData.wfTasksId"
            @save-ele-deliver="saveEleDeliver"
          />
        </el-row>
      </el-form>
    </el-scrollbar>
    <ele-template-dialog ref="eleTemplateDialogRef" @handle-ele-template="handleEleTemplate" @preview-item="previewItem" />
    <submit-dialog
      ref="submitDialogRef"
      :form-data="formData"
      @preview-item="previewItem"
      @show-countersign-dialog="showCountersignDialog"
    />
    <flow-countersign
      ref="flowCountersignRef"
      :detail-data="formData"
      :is-only-create-page-or-draft="isOnlyCreatePage"
      :loading="loading"
      @countersign-users="countersignUsers"
    />
  </el-card>
</template>
<style lang="scss" scoped>
.formCard {
  .downloadMsg {
    padding-left: 20px;
    font-size: 12px;
    color: #999;
  }
}
.receiveRangeClass :deep(.field-panel--readonly) {
  background-color: #fff !important;
}
</style>
