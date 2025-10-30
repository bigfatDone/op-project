<script lang="ts" setup>
import { Back, Edit, Plus } from '@element-plus/icons-vue'
import { useAdaptHeight } from '@oppein-component-plus/hooks'
import { OpColumn, OpFileUpload, OpFormItemWrap, OpRegionSelect, OpTable } from '@oppein/vue-component-plus'
import dayjs from 'dayjs'
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAddRecordDialog } from './components/AddRecordDialog'
import DataCollection from './components/DataCollection.vue'
import { useDetailDialog } from './components/DetailDialog'
import HistoryRecord from './components/HistoryRecord.vue'
import MoreOperate from './components/MoreOperate.vue'
import PlanPromiseTable from './components/PlanPromiseTable.vue'
import RelateProcess from './components/RelateProcess.vue'
import SignatureFile from './components/SignatureFile.vue'
import ThrowPromiseTable from './components/ThrowPromiseTable.vue'
import { useIntentionCustomerManageForm, useIntentionCustomerManagePermission } from './composables'
const { openDetailDialog } = useDetailDialog()
const { openAddRecordDialog } = useAddRecordDialog()
// FIXME: 这里要跟路由配置的name一致
defineOptions({
  name: 'IntentionCustomerManageDetail',
})

const props = defineProps({
  type: {
    type: String,
    default: 'view',
  },
})

// FIXME: 这里根据需求补充详细的页面可编辑逻辑
const editable = computed(() => props.type !== 'view')

const router = useRouter()
const route = useRoute()
// 自适应高度
const formCard = ref()
const { adaptHeight } = useAdaptHeight(formCard as any, 140)

const activeName = ref([
  'basic',
  'costMsg',
  'areaMsg',
  'workMsg',
  'areaAnalyse',
  'planPromise',
  'dataAttachment',
  'followRecord',
  'recommendMsg',
  'investmentPersonInfo',
])

// 拖拽功能相关的响应式数据
const isDragging = ref(false)
const dragStartPosition = ref({ x: 0, y: 0 })
const elementPosition = ref({ right: 50, bottom: 30 })
const currentPosition = ref({ x: 0, y: 0 })
const hasMoved = ref(false)

// 表单字段
const {
  formRef,
  formData,
  hasSysAgencyOptions,
  hasCustomerIntendOptions,
  hasEarnestMoneyOptions,
  sourceChannelOptions,
  shopAgentTypeOptions,
  hasMeetingOptions,
  intendedCountyCodeOptions,
  intendedBrandCategoryCodesOptions,
  channelOptions,
  positionStatus,
  investmentType,
  genderOptions,
  educationalQualificationsOptions,
  maritalStatusOptions,
  houseCountyCodeOptions,
  belongMarketClassifyOptions,
  hasDecorationCompanyOptions,
  hasCompetitiveProductAgentsOptions,
  currentCategoryOptions,
  companyModelOptions,
  legalPersonRelaOptions,
  franchiseTypeOptions,
  companyApplicationOptions,
  franchiseModeOptions,
  statusOptions,
  handleSave,
  handleCreate,
  handleWorkData,
  handleRecordData,
  getDetailData,
  changeChannel,
  optionsToLabel,
  workHeader,
  eleTableHeader,
  recordHeader,
  activeTabName,
  changeHashWithoutReloading,
  handlePreview,
  handleDelete,
  selectFile,
  recommendationTypes,
  permissionConfig,
  permissionMap,
} = useIntentionCustomerManageForm()
const { permission, rules } = useIntentionCustomerManagePermission(formData, permissionConfig, permissionMap)

function handleBack() {
  router.back()
}

async function handleSubmit() {
  let valid = false
  if (props.type === 'add') {
    valid = await handleCreate()
  } else {
    valid = await handleSave()
  }
  if (!valid) {
    return
  }
  // FIXME: 跳转到列表页，根据需求需要自行调整,如果是弹窗则不需要这行代码，直接关闭弹窗即可
  router.replace({ name: 'IntentionCustomerManageList' })
}
// 新增
async function handleWorkInfo(type: 'add' | 'edit' | 'delete', scope?: any) {
  let form
  if (type === 'add' || type === 'edit') {
    const { status, data } = await openDetailDialog(type, scope?.row)
    form = data
    if (!status) return
  }
  handleWorkData(type, form, scope?.$index)
}
// 新增
async function handleRecordAdd(type: 'add' | 'edit' | 'delete', scope?: any) {
  let form
  if (type === 'add' || type === 'edit') {
    const { status, data } = await openAddRecordDialog(type, scope?.row)
    form = data
    if (!status) return
  }
  handleRecordData(type, form, scope?.$index)
}
onMounted(async () => {
  if (route.query.id) {
    await getDetailData(route.query.id as string)
    if (route.query.activeName == 'record') setTimeout(() => changeHashWithoutReloading('followRecord'), 100)
  }
})

// 拖拽事件处理函数
function handleMouseDown(event: MouseEvent) {
  // 如果点击的是scrollBox，不启动拖拽
  const target = event.target as HTMLElement
  if (target.closest('.scrollBox')) {
    return
  }

  event.preventDefault()
  isDragging.value = true
  hasMoved.value = false
  dragStartPosition.value = {
    x: event.clientX,
    y: event.clientY,
  }
  currentPosition.value = {
    x: event.clientX,
    y: event.clientY,
  }

  document.addEventListener('mousemove', handleMouseMove)
  document.addEventListener('mouseup', handleMouseUp)
}

function handleMouseMove(event: MouseEvent) {
  if (!isDragging.value) return

  event.preventDefault()

  const deltaX = event.clientX - dragStartPosition.value.x
  const deltaY = event.clientY - dragStartPosition.value.y

  // 如果移动距离超过阈值，标记为已移动
  if (Math.abs(deltaX) > 3 || Math.abs(deltaY) > 3) {
    hasMoved.value = true
  }

  // 计算新位置，确保元素不会移出视窗
  const viewportWidth = window.innerWidth
  const viewportHeight = window.innerHeight
  const elementWidth = 80 // 大约的元素宽度
  const elementHeight = 400 // 大约的元素高度

  let newRight = elementPosition.value.right - deltaX
  let newBottom = elementPosition.value.bottom - deltaY

  // 边界检查
  newRight = Math.max(10, Math.min(newRight, viewportWidth - elementWidth - 10))
  newBottom = Math.max(10, Math.min(newBottom, viewportHeight - elementHeight - 10))

  elementPosition.value = {
    right: newRight,
    bottom: newBottom,
  }

  dragStartPosition.value = {
    x: event.clientX,
    y: event.clientY,
  }
}

function handleMouseUp() {
  isDragging.value = false
  document.removeEventListener('mousemove', handleMouseMove)
  document.removeEventListener('mouseup', handleMouseUp)
}

// 防止拖拽时触发点击事件
function handleScrollBoxClick(event: MouseEvent, action: string) {
  event.stopPropagation()
  changeHashWithoutReloading(action)
}

// 其他业务逻辑在这下面开始写，建议写成组合式函数，方便逻辑整合
</script>

<template>
  <el-card ref="formCard" body-class="formCard" :body-style="{ height: adaptHeight }">
    <template #header>
      <el-row class="w-full">
        <el-col :span="14">
          <el-tabs v-model="activeTabName">
            <el-tab-pane label="招商信息" name="Investment" />
            <template v-if="type != 'add'">
              <el-tab-pane label="资料收集" name="collect" />
              <el-tab-pane label="相关流程" name="process" />
              <el-tab-pane label="签署文件" name="signature" />
              <el-tab-pane label="操作记录" name="record" />
            </template>
          </el-tabs>
        </el-col>
        <el-col class="text-right" :span="10">
          <el-button v-if="type === 'add'" :icon="Plus" type="primary" @click="handleSubmit">提交</el-button>
          <more-operate v-if="route.params.type == 'edit'" class="mr-3" :hide-edit="true" :scope-row="formData" />
          <el-button v-if="route.params.type != 'view' && activeTabName == 'Investment'" :icon="Edit" type="primary" @click="handleSubmit">
            保存
          </el-button>
          <el-button :icon="Back" @click="handleBack">返回</el-button>
        </el-col>
      </el-row>
    </template>
    <el-scrollbar class="pr-4">
      <el-form
        v-show="activeTabName === 'Investment'"
        ref="formRef"
        class="overflow-x-hidden"
        :disabled="!editable"
        label-width="auto"
        :model="formData"
        :rules="rules"
        status-icon
        :validate-on-rule-change="editable"
      >
        <el-collapse v-model="activeName" class="mb-3">
          <el-collapse-item id="basic" :name="'basic'" :title="`基本信息`">
            <el-row :gutter="20">
              <op-form-item-wrap label="是否体系内经销商" :lg="12" :permission="permission.hasSysAgency" prop="hasSysAgency" :xl="12">
                <el-radio-group v-model="formData.hasSysAgency">
                  <el-radio :label="true">是</el-radio>
                  <el-radio :label="false">否</el-radio>
                </el-radio-group>
              </op-form-item-wrap>
              <op-form-item-wrap label="客户意向" :lg="12" :permission="permission.hasCustomerIntend" prop="hasCustomerIntend" :xl="12">
                <el-radio-group v-model="formData.hasCustomerIntend">
                  <el-radio :label="true">有意向</el-radio>
                  <el-radio :label="false">无意向</el-radio>
                </el-radio-group>
              </op-form-item-wrap>
              <op-form-item-wrap label="来源渠道" :lg="12" :permission="permission.sourceChannel" prop="sourceChannel" :xl="12">
                <el-select v-model="formData.sourceChannel" clearable placeholder="请选择来源渠道" style="width: 100%">
                  <el-option v-for="item in sourceChannelOptions" :label="item.label" :value="item.value" />
                </el-select>
              </op-form-item-wrap>
              <op-form-item-wrap label="有无见面" :lg="12" :permission="permission.hasMeeting" prop="hasMeeting" :xl="12">
                <el-radio-group v-model="formData.hasMeeting">
                  <el-radio :label="true">是</el-radio>
                  <el-radio :label="false">否</el-radio>
                </el-radio-group>
              </op-form-item-wrap>
              <op-form-item-wrap label="欲投资城市" :lg="12" :permission="permission.intendedCountyCode" prop="intendedCountyCode" :xl="12">
                <op-region-select
                  v-model:city-name="formData.intendedCity"
                  v-model:city-val="formData.intendedCityCode"
                  v-model:district-name="formData.intendedCounty"
                  v-model:district-val="formData.intendedCountyCode"
                  v-model:province-name="formData.intendedProvince"
                  v-model:province-val="formData.intendedProvinceCode"
                  :level="3"
                />
              </op-form-item-wrap>
              <op-form-item-wrap
                label="欲投资品牌-品类"
                :lg="12"
                :permission="permission.intendedBrandCategoryCodes"
                prop="intendedBrandCategoryCodes"
                :xl="12"
              >
                <el-select
                  v-model="formData.intendedBrandCategoryCodes"
                  clearable
                  filterable
                  multiple
                  placeholder="请先选择招商渠道！"
                  style="width: 100%"
                >
                  <el-option v-for="item in intendedBrandCategoryCodesOptions" :label="item.label" :value="item.value" />
                </el-select>
              </op-form-item-wrap>
              <op-form-item-wrap label="客户姓名" :lg="12" :permission="permission.customerName" prop="customerName" :xl="12">
                <el-input v-model="formData.customerName" clearable placeholder="请输入客户姓名" />
              </op-form-item-wrap>
              <op-form-item-wrap label="客户手机号码" :lg="12" :permission="permission.customerMobile" prop="customerMobile" :xl="12">
                <el-input v-model="formData.customerMobile" clearable placeholder="请输入客户手机号码" />
              </op-form-item-wrap>
              <op-form-item-wrap label="招商渠道" :lg="12" :permission="permission.channel" prop="channel" :xl="12">
                <el-select v-model="formData.channel" clearable placeholder="请选择招商渠道" style="width: 100%">
                  <el-option v-for="item in channelOptions" :label="item.label" :value="item.value" />
                </el-select>
              </op-form-item-wrap>
              <op-form-item-wrap label="性别" :lg="12" :permission="permission.gender" prop="gender" :xl="12">
                <el-select v-model="formData.gender" clearable placeholder="请选择性别" style="width: 100%">
                  <el-option v-for="item in genderOptions" :label="item.label" :value="item.value" />
                </el-select>
              </op-form-item-wrap>
              <op-form-item-wrap
                label="学历"
                :lg="12"
                :permission="permission.educationalQualifications"
                prop="educationalQualifications"
                :xl="12"
              >
                <el-select v-model="formData.educationalQualifications" clearable placeholder="请选择学历" style="width: 100%">
                  <el-option v-for="item in educationalQualificationsOptions" :label="item.label" :value="item.value" />
                </el-select>
              </op-form-item-wrap>
              <op-form-item-wrap label="婚姻状况" :lg="12" :permission="permission.maritalStatus" prop="maritalStatus" :xl="12">
                <el-select v-model="formData.maritalStatus" clearable placeholder="请选择婚姻状况" style="width: 100%">
                  <el-option v-for="item in maritalStatusOptions" :label="item.label" :value="item.value" />
                </el-select>
              </op-form-item-wrap>
              <op-form-item-wrap
                label="结婚证"
                :lg="12"
                :permission="permission.marriageCertificateUrl"
                prop="marriageCertificateUrl"
                :xl="12"
              >
                <div class="tips">只能上传JPG、PNG、jpg格式文件，限制1个</div>
                <op-file-upload
                  v-model:uploadListStr="formData.marriageCertificateUrl"
                  accept="pdf,jpg,png"
                  app-code="ASSP"
                  business-type="apply"
                  :is-upload="editable"
                  :max-length="1"
                  multi-part
                  multiple
                  size="small"
                  sub-app-code="ASSPPC001"
                  sys-plat-form="ASSP"
                />
              </op-form-item-wrap>
              <op-form-item-wrap label="配偶身份证" :lg="12" :permission="permission.spouseIdCardUrl" prop="spouseIdCardUrl" :xl="12">
                <div class="tips">只能上传JPG、PNG、jpg格式文件，限制1个</div>
                <op-file-upload
                  v-model:uploadListStr="formData.spouseIdCardUrl"
                  accept="pdf,jpg,png"
                  app-code="ASSP"
                  business-type="apply"
                  :is-upload="editable"
                  :max-length="1"
                  multi-part
                  multiple
                  size="small"
                  sub-app-code="ASSPPC001"
                  sys-plat-form="ASSP"
                />
              </op-form-item-wrap>
              <op-form-item-wrap label="民族" :lg="12" :permission="permission.ethnic" prop="ethnic" :xl="12">
                <el-input v-model="formData.ethnic" clearable placeholder="请输入民族" />
              </op-form-item-wrap>
              <op-form-item-wrap label="出生日期" :lg="12" :permission="permission.birthDate" prop="birthDate" :xl="12">
                <el-date-picker
                  v-model="formData.birthDate"
                  clearable
                  format="YYYY-MM-DD"
                  placeholder="选择日期"
                  style="width: 94%"
                  type="date"
                  value-format="YYYY-MM-DD HH:m:s"
                />
              </op-form-item-wrap>
              <op-form-item-wrap label="年龄" :lg="12" :permission="permission.age" prop="age" :xl="12">
                <el-input v-model="formData.age" clearable placeholder="请输入年龄" />
              </op-form-item-wrap>
              <op-form-item-wrap label="身份证号码" :lg="12" :permission="permission.idCard" prop="idCard" :xl="12">
                <el-input v-model="formData.idCard" clearable placeholder="请输入身份证号码" />
              </op-form-item-wrap>
              <op-form-item-wrap label="邮箱" :lg="12" :permission="permission.email" prop="email" :xl="12">
                <el-input v-model="formData.email" clearable placeholder="请输入邮箱" />
              </op-form-item-wrap>
              <op-form-item-wrap label="户籍所在城市" :lg="12" :permission="permission.houseCountyCode" prop="houseCountyCode" :xl="12">
                <op-region-select
                  v-model:city-name="formData.houseCity"
                  v-model:city-val="formData.houseCityCode"
                  v-model:district-name="formData.houseCounty"
                  v-model:district-val="formData.houseCountyCode"
                  v-model:province-name="formData.houseProvince"
                  v-model:province-val="formData.houseProvinceCode"
                  :level="3"
                />
              </op-form-item-wrap>
              <op-form-item-wrap label="详细地址" :lg="12" :permission="permission.address" prop="address" :xl="12">
                <el-input v-model="formData.address" clearable placeholder="请输入详细地址" />
              </op-form-item-wrap>
            </el-row>
          </el-collapse-item>
          <el-collapse-item id="costMsg" :name="'costMsg'" :title="`费用信息`">
            <el-row :gutter="20">
              <op-form-item-wrap
                label="应缴履约保证金金额(元)"
                :lg="12"
                :permission="permission.performanceBondAmount"
                prop="performanceBondAmount"
                :xl="12"
              >
                <el-input-number v-model="formData.performanceBondAmount" :max="99999999" :min="0.01" :precision="2" />
              </op-form-item-wrap>
              <op-form-item-wrap label="是否已交保证金" :lg="12" :permission="permission.hasEarnestMoney" prop="hasEarnestMoney" :xl="12">
                <el-radio-group v-model="formData.hasEarnestMoney">
                  <el-radio :label="true">是</el-radio>
                  <el-radio :label="false">否</el-radio>
                </el-radio-group>
              </op-form-item-wrap>
              <op-form-item-wrap
                v-if="formData.hasEarnestMoney"
                label="实缴履约保证金金额(元)"
                :lg="12"
                :permission="permission.intentDepositAmount"
                prop="intentDepositAmount"
                :xl="12"
              >
                <el-input-number v-model="formData.intentDepositAmount" :max="99999999" :min="0.01" :precision="2" />
              </op-form-item-wrap>
              <op-form-item-wrap
                v-if="formData.hasEarnestMoney"
                label="保证金金额收据"
                :lg="12"
                :permission="permission.intentDepositAttment"
                prop="intentDepositAttment"
                :xl="12"
              >
                <div class="tips">只能上传JPG、PNG、jpg格式文件，限制20个</div>
                <op-file-upload
                  v-model:uploadListStr="formData.intentDepositAttment"
                  accept="pdf,jpg,png"
                  business-type="apply"
                  :max-length="20"
                />
              </op-form-item-wrap>
              <op-form-item-wrap label="退款金额(元)" :lg="12" :permission="permission.refundAmount" prop="refundAmount" :xl="12">
                <el-input-number v-model="formData.refundAmount" :max="99999999" :min="0.01" :precision="2" />
                <div class="keyTips">已开退款金额：{{ formData.totalRefundAmount }}元</div>
              </op-form-item-wrap>
              <op-form-item-wrap label="退款支付凭证" :lg="12" :permission="permission.refundVoucherUrl" prop="refundVoucherUrl" :xl="12">
                <div class="tips">只能上传JPG、PNG、jpg格式文件，限制20个</div>
                <op-file-upload
                  v-model:uploadListStr="formData.refundVoucherUrl"
                  accept="pdf,jpg,png"
                  business-type="apply"
                  :max-length="5"
                />
              </op-form-item-wrap>
              <op-form-item-wrap label="退款说明" :lg="12" :permission="permission.tkRemark" prop="tkRemark" :xl="12">
                <el-input
                  v-model="formData.tkRemark"
                  :autosize="{ minRows: 2, maxRows: 5 }"
                  maxlength="1000"
                  placeholder="请输入内容"
                  type="textarea"
                />
              </op-form-item-wrap>
            </el-row>
          </el-collapse-item>

          <el-collapse-item id="areaMsg" :name="'areaMsg'" :title="`招商区域信息`">
            <el-row v-if="type === 'add'" :gutter="20">
              <op-form-item-wrap
                label="所属事业部"
                :lg="12"
                :permission="permission.belongMarketClassify"
                prop="belongMarketClassify"
                :xl="12"
              >
                <el-select v-model="formData.belongMarketClassify" clearable filterable placeholder="请选择" style="width: 100%">
                  <el-option v-for="item in belongMarketClassifyOptions" :label="item.label" :value="item.value" />
                </el-select>
              </op-form-item-wrap>
              <op-form-item-wrap label="招商渠道" :lg="12" :permission="permission.channel" prop="channel" :xl="12">
                <el-select v-model="formData.channel" clearable filterable placeholder="请选择" style="width: 100%" @change="changeChannel">
                  <el-option v-for="item in channelOptions" :label="item.label" :value="item.value" />
                </el-select>
              </op-form-item-wrap>
              <op-form-item-wrap label="合作商类型" :lg="12" :permission="permission.partnerType" prop="partnerType" :xl="12">
                <el-select v-model="formData.partnerType" clearable filterable placeholder="请选择" style="width: 100%">
                  <el-option v-for="item in shopAgentTypeOptions" :label="item.label" :value="item.value" />
                </el-select>
              </op-form-item-wrap>
            </el-row>
            <el-row v-else-if="formData.regionInfo" :gutter="20">
              <op-form-item-wrap label="所属事业部:" :lg="12" prop="formData.regionInfo.belongMarketClassifyName" :xl="12">
                <div>{{ formData.regionInfo.belongMarketClassifyName }}</div>
              </op-form-item-wrap>
              <op-form-item-wrap label="招商渠道:" :lg="12" prop="formData.regionInfo.channelOptions" :xl="12">
                <div>{{ optionsToLabel(formData.regionInfo.channel, channelOptions) }}</div>
              </op-form-item-wrap>
              <op-form-item-wrap label="合作商类型" :lg="12" :permission="permission.partnerType" prop="partnerType" :xl="12">
                <el-select v-model="formData.partnerType" clearable filterable placeholder="请选择" style="width: 100%">
                  <el-option v-for="item in shopAgentTypeOptions" :label="item.label" :value="item.value" />
                </el-select>
              </op-form-item-wrap>
              <op-form-item-wrap label="欲加盟区域名称:" :lg="12" prop="formData.regionInfo.name" :xl="12">
                <div>{{ formData.regionInfo.name }}</div>
              </op-form-item-wrap>
              <op-form-item-wrap label="招商类型:" :lg="12" prop="formData.regionInfo.type" :xl="12">
                <div>{{ optionsToLabel(formData.regionInfo.type, investmentType) }}</div>
              </op-form-item-wrap>
              <op-form-item-wrap label="品牌-品类:" :lg="12" prop="formData.regionInfo.brandCategoryName" :xl="12">
                <div>{{ formData.regionInfo.brandCategoryName }}</div>
              </op-form-item-wrap>
              <op-form-item-wrap label="欲加盟城市:" :lg="12" prop="formData.regionInfo.province" :xl="12">
                <div>
                  {{ formData.regionInfo.province + formData.regionInfo.city + formData.regionInfo.county }}
                </div>
              </op-form-item-wrap>
              <op-form-item-wrap label="招商座机:" :lg="12" prop="formData.regionInfo.telephone" :xl="12">
                <div>{{ formData.regionInfo.telephone }}</div>
              </op-form-item-wrap>
              <op-form-item-wrap label="所属线别:" :lg="12" prop="formData.belongLineName" :xl="12">
                <div>{{ formData.belongLineName }}</div>
              </op-form-item-wrap>
              <op-form-item-wrap label="招商开始日期:" :lg="12" prop="formData.regionInfo.startDt" :xl="12">
                <div>{{ formData.regionInfo.startDt && dayjs(formData.regionInfo.startDt).format('YYYY-MM-DD HH:m:s') }}</div>
              </op-form-item-wrap>
              <op-form-item-wrap label="招商结束日期:" :lg="12" prop="formData.regionInfo.endDt" :xl="12">
                <div>{{ formData.regionInfo.endDt && dayjs(formData.regionInfo.endDt).format('YYYY-MM-DD HH:m:s') }}</div>
              </op-form-item-wrap>
              <op-form-item-wrap label="经营区域:" :lg="12" prop="formData.businessAreaName" :xl="12">
                <div>{{ formData.businessAreaName }}</div>
              </op-form-item-wrap>
              <op-form-item-wrap label="实际加盟区域名称:" :lg="12" prop="formData.actualJoinAreaName" :xl="12">
                <div>{{ formData.actualJoinAreaName }}</div>
              </op-form-item-wrap>
              <op-form-item-wrap label="市场级别:" :lg="12" prop="formData.marketLevel" :xl="12">
                <div>{{ formData.marketLevel }}</div>
              </op-form-item-wrap>
              <op-form-item-wrap label="事业线区域编码:" :lg="12" prop="formData.businessLineAreaCode" :xl="12">
                <div>{{ formData.businessLineAreaCode }}</div>
              </op-form-item-wrap>
            </el-row>
          </el-collapse-item>
          <el-collapse-item id="workMsg" :name="'workMsg'" :title="`工作/经商信息`">
            <el-row :gutter="20">
              <op-form-item-wrap
                label="是否装企公司"
                :lg="12"
                :permission="permission.hasDecorationCompany"
                prop="hasDecorationCompany"
                :xl="12"
              >
                <el-radio-group v-model="formData.hasDecorationCompany">
                  <el-radio :label="true">是</el-radio>
                  <el-radio :label="false">否</el-radio>
                </el-radio-group>
              </op-form-item-wrap>
              <op-form-item-wrap
                label="是否竞品经销商"
                :lg="12"
                :permission="permission.hasCompetitiveProductAgents"
                prop="hasCompetitiveProductAgents"
                :xl="12"
              >
                <el-radio-group v-model="formData.hasCompetitiveProductAgents">
                  <el-radio :label="true">是</el-radio>
                  <el-radio :label="false">否</el-radio>
                </el-radio-group>
              </op-form-item-wrap>
              <op-form-item-wrap label="当前经营品牌" :lg="12" :permission="permission.currentBrand" prop="currentBrand" :xl="12">
                <el-input v-model="formData.currentBrand" clearable maxlength="50" placeholder="请输入内容" />
              </op-form-item-wrap>
              <op-form-item-wrap label="当前经营品类" :lg="12" :permission="permission.currentCategory" prop="currentCategory" :xl="12">
                <el-select v-model="formData.currentCategory" clearable filterable placeholder="请选择" style="width: 100%">
                  <el-option v-for="item in currentCategoryOptions" :label="item.label" :value="item.value" />
                </el-select>
              </op-form-item-wrap>
              <op-form-item-wrap
                label="定制合作品牌"
                :lg="12"
                :permission="permission.customCooperateBrand"
                prop="customCooperateBrand"
                :xl="12"
              >
                <el-input v-model="formData.customCooperateBrand" clearable maxlength="50" placeholder="请输入内容" />
              </op-form-item-wrap>
              <op-form-item-wrap label="合作价格(元)" :lg="12" :permission="permission.cooperatePrice" prop="cooperatePrice" :xl="12">
                <el-input-number v-model="formData.cooperatePrice" :max="99999999" :precision="2" />
              </op-form-item-wrap>
              <op-form-item-wrap
                label="当前经营店面面积(㎡)"
                :lg="12"
                :permission="permission.currentShopArea"
                prop="currentShopArea"
                :xl="12"
              >
                <el-input-number v-model="formData.currentShopArea" :max="99999999" :precision="2" />
              </op-form-item-wrap>
              <op-form-item-wrap
                label="当前经营项目年度销售业绩(㎡)"
                :lg="12"
                :permission="permission.currentTurnover"
                prop="currentTurnover"
                :xl="12"
              >
                <el-input-number v-model="formData.currentTurnover" :max="99999999" :precision="2" />
              </op-form-item-wrap>
              <op-form-item-wrap label="团队情况" :lg="12" :permission="permission.teamSituation" prop="teamSituation" :xl="12">
                <el-input v-model="formData.teamSituation" clearable maxlength="300" placeholder="请输入内容" />
              </op-form-item-wrap>
              <op-form-item-wrap label="备注" :lg="12" :permission="permission.remark" prop="remark" :xl="12">
                <el-input v-model="formData.remark" clearable maxlength="300" placeholder="请输入内容" />
              </op-form-item-wrap>
              <op-form-item-wrap label="公司名称" :lg="12" :permission="permission.companyName" prop="companyName" :xl="12">
                <el-input v-model="formData.companyName" clearable maxlength="100" placeholder="请输入内容" />
              </op-form-item-wrap>
              <op-form-item-wrap label="公司地址" :lg="12" :permission="permission.companyAddress" prop="companyAddress" :xl="12">
                <el-input v-model="formData.companyAddress" clearable maxlength="100" placeholder="请输入内容" />
              </op-form-item-wrap>
              <op-form-item-wrap label="公司经营模式" :lg="12" :permission="permission.companyModel" prop="companyModel" :xl="12">
                <el-select v-model="formData.companyModel" clearable filterable placeholder="请选择" style="width: 100%">
                  <el-option v-for="item in companyModelOptions" :label="item.label" :value="item.value" />
                </el-select>
              </op-form-item-wrap>
              <op-form-item-wrap label="法人姓名" :lg="12" :permission="permission.legalPersonName" prop="legalPersonName" :xl="12">
                <el-input v-model="formData.legalPersonName" clearable maxlength="50" placeholder="请输入内容" />
              </op-form-item-wrap>
              <op-form-item-wrap label="与法人关系" :lg="12" :permission="permission.legalPersonRela" prop="legalPersonRela" :xl="12">
                <el-select v-model="formData.legalPersonRela" clearable filterable placeholder="请选择" style="width: 100%">
                  <el-option v-for="item in legalPersonRelaOptions" :label="item.label" :value="item.value" />
                </el-select>
              </op-form-item-wrap>
              <op-form-item-wrap label="本人股权占比(%)" :lg="12" :permission="permission.stockRightRatio" prop="stockRightRatio" :xl="12">
                <el-input-number
                  v-model="formData.stockRightRatio"
                  :disabled="formData.legalPersonRela === '本人'"
                  :max="100"
                  :min="0"
                  :precision="2"
                />
              </op-form-item-wrap>
              <op-form-item-wrap label="经商年限" :lg="12" :permission="permission.businessAge" prop="businessAge" :xl="12">
                <el-input-number v-model="formData.businessAge" :max="100" :min="0.1" :precision="1" />
              </op-form-item-wrap>
              <op-form-item-wrap label="员工数量" :lg="12" :permission="permission.employeeNum" prop="employeeNum" :xl="12">
                <el-input-number v-model="formData.employeeNum" :max="999999" :min="0" :precision="0" />
              </op-form-item-wrap>
              <op-form-item-wrap label="门店数量" :lg="12" :permission="permission.shopNum" prop="shopNum" :xl="12">
                <el-input-number v-model="formData.shopNum" :max="999999" :min="0" :precision="0" />
              </op-form-item-wrap>
              <op-form-item-wrap label="门店总面积(m²)" :lg="12" :permission="permission.shopAreaSum" prop="shopAreaSum" :xl="12">
                <el-input-number v-model="formData.shopAreaSum" :max="99999999" :min="0" :precision="2" />
              </op-form-item-wrap>
              <op-form-item-wrap label="门店地址" :lg="12" :permission="permission.shopAddress" prop="shopAddress" :xl="12">
                <el-input
                  v-model="formData.shopAddress"
                  :autosize="{ minRows: 2, maxRows: 5 }"
                  maxlength="200"
                  placeholder="请输入内容"
                  type="textarea"
                />
              </op-form-item-wrap>
              <op-form-item-wrap label="门店租赁情况" :lg="12" :permission="permission.shopRentSituation" prop="shopRentSituation" :xl="12">
                <el-input
                  v-model="formData.shopRentSituation"
                  :autosize="{ minRows: 2, maxRows: 5 }"
                  maxlength="500"
                  placeholder="请输入内容"
                  type="textarea"
                />
              </op-form-item-wrap>
              <el-col :lg="24" :xl="24">
                <div class="mb-3">
                  历年工作/经商信息
                  <el-button
                    :disabled="!editable"
                    :icon="Plus"
                    size="small"
                    style="margin-left: 20px"
                    type="primary"
                    @click="handleWorkInfo('add')"
                  >
                    新增
                  </el-button>
                </div>
                <op-table :data="formData.workBusinessHis" :max-height="200" style="width: 100%">
                  <op-column
                    v-for="column in workHeader"
                    :key="column.prop"
                    align="center"
                    :fixed="column.fixed"
                    :label="column.label"
                    :nested="column.nested"
                    :prop="column.prop"
                    :show-tooltip="column.showTooltip"
                    :template="column.template"
                    :tooltip-template="column.tooltipTemplate"
                    :type="column.type"
                    :width="column.width"
                  />
                  <op-column align="center" fixed="right" label="操作" width="150">
                    <template #default="scope">
                      <el-button size="small" type="text" @click="handleWorkInfo('edit', scope)">编辑</el-button>
                      <el-button size="small" type="text" @click="handleWorkInfo('delete', scope)">删除</el-button>
                    </template>
                  </op-column>
                </op-table>
              </el-col>
            </el-row>
          </el-collapse-item>
          <el-collapse-item id="areaAnalyse" :name="'areaAnalyse'" :title="`加盟区域经营分析`">
            <el-row :gutter="20">
              <op-form-item-wrap
                label="上年度转让门店业绩"
                :lg="12"
                :permission="permission.previousYearTransferredSales"
                prop="previousYearTransferredSales"
                :xl="12"
              >
                <el-input
                  v-model="formData.previousYearTransferredSales"
                  :autosize="{ minRows: 2, maxRows: 5 }"
                  maxlength="500"
                  placeholder="请输入内容"
                  type="textarea"
                />
              </op-form-item-wrap>
              <op-form-item-wrap
                label="截止转让时当年度业绩"
                :lg="12"
                :permission="permission.currentYearSalesAtTransfer"
                prop="currentYearSalesAtTransfer"
                :xl="12"
              >
                <el-input
                  v-model="formData.currentYearSalesAtTransfer"
                  :autosize="{ minRows: 2, maxRows: 5 }"
                  maxlength="500"
                  placeholder="请输入内容"
                  type="textarea"
                />
              </op-form-item-wrap>
              <op-form-item-wrap
                label="当地市场分析"
                :lg="12"
                :permission="permission.localMarketAnalysis"
                prop="localMarketAnalysis"
                :xl="12"
              >
                <el-input
                  v-model="formData.localMarketAnalysis"
                  :autosize="{ minRows: 2, maxRows: 5 }"
                  maxlength="1000"
                  placeholder="请输入内容"
                  type="textarea"
                />
              </op-form-item-wrap>
              <op-form-item-wrap
                label="上一年度GDP情况描述"
                :lg="12"
                :permission="permission.previousYearGdpDesc"
                prop="previousYearGdpDesc"
                :xl="12"
              >
                <template #label>
                  上一年度GDP情况描述
                  <el-tooltip content="请输入加盟区域经济、人口、交房、卖场情况!" placement="top">
                    <i class="el-icon-question" />
                  </el-tooltip>
                </template>
                <el-input
                  v-model="formData.previousYearGdpDesc"
                  :autosize="{ minRows: 2, maxRows: 5 }"
                  maxlength="1000"
                  placeholder="请输入内容"
                  type="textarea"
                />
              </op-form-item-wrap>
              <op-form-item-wrap
                label="上一年度人口数量"
                :lg="12"
                :permission="permission.previousYearPopulation"
                prop="previousYearPopulation"
                :xl="12"
              >
                <el-input-number v-model="formData.previousYearPopulation" :max="99999999" :min="0" :precision="0" />
              </op-form-item-wrap>
              <op-form-item-wrap label="交房情况描述" :lg="12" :permission="permission.houseDeliveryDesc" prop="houseDeliveryDesc" :xl="12">
                <el-input
                  v-model="formData.houseDeliveryDesc"
                  :autosize="{ minRows: 2, maxRows: 5 }"
                  maxlength="1000"
                  placeholder="请输入内容"
                  type="textarea"
                />
              </op-form-item-wrap>
              <op-form-item-wrap label="卖场情况描述" :lg="12" :permission="permission.shoppingMallDesc" prop="shoppingMallDesc" :xl="12">
                <el-input
                  v-model="formData.shoppingMallDesc"
                  :autosize="{ minRows: 2, maxRows: 5 }"
                  maxlength="1000"
                  placeholder="请输入内容"
                  type="textarea"
                />
              </op-form-item-wrap>
              <op-form-item-wrap
                label="大商业绩情况"
                :lg="12"
                :permission="permission.largeBusinessPerformance"
                prop="largeBusinessPerformance"
                :xl="12"
              >
                <el-input
                  v-model="formData.largeBusinessPerformance"
                  :autosize="{ minRows: 2, maxRows: 5 }"
                  maxlength="500"
                  placeholder="请输入内容"
                  type="textarea"
                />
              </op-form-item-wrap>
              <op-form-item-wrap
                label="竞品布局及业绩情况"
                :lg="12"
                :permission="permission.competitorLayoutAndSales"
                prop="competitorLayoutAndSales"
                :xl="12"
              >
                <el-input
                  v-model="formData.competitorLayoutAndSales"
                  :autosize="{ minRows: 2, maxRows: 5 }"
                  maxlength="500"
                  placeholder="请输入内容"
                  type="textarea"
                />
              </op-form-item-wrap>
              <op-form-item-wrap
                label="当地装修公司情况"
                :lg="12"
                :permission="permission.localDecorationCompanies"
                prop="localDecorationCompanies"
                :xl="12"
              >
                <el-input
                  v-model="formData.localDecorationCompanies"
                  :autosize="{ minRows: 2, maxRows: 5 }"
                  maxlength="500"
                  placeholder="请输入内容"
                  type="textarea"
                />
              </op-form-item-wrap>
              <op-form-item-wrap
                label="装修公司名称"
                :lg="12"
                :permission="permission.decorationCompanyName"
                prop="decorationCompanyName"
                :xl="12"
              >
                <el-input
                  v-model="formData.decorationCompanyName"
                  :autosize="{ minRows: 2, maxRows: 5 }"
                  maxlength="500"
                  placeholder="请输入内容"
                  type="textarea"
                />
              </op-form-item-wrap>
              <op-form-item-wrap label="当地排名" :lg="12" :permission="permission.localRanking" prop="localRanking" :xl="12">
                <el-input-number v-model="formData.localRanking" :max="99999999" :min="0" :precision="0" />
              </op-form-item-wrap>
              <op-form-item-wrap label="完工户数" :lg="12" :permission="permission.completedHouseholds" prop="completedHouseholds" :xl="12">
                <el-input-number v-model="formData.completedHouseholds" :max="99999999" :min="0" :precision="0" />
              </op-form-item-wrap>
              <op-form-item-wrap label="店面面积(m²)" :lg="12" :permission="permission.storeArea" prop="storeArea" :xl="12">
                <el-input-number v-model="formData.storeArea" :max="999999.99" :min="1" :precision="2" />
              </op-form-item-wrap>
              <op-form-item-wrap
                label="均单值（万元）"
                :lg="12"
                :permission="permission.averageOrderValue"
                prop="averageOrderValue"
                :xl="12"
              >
                <el-input-number v-model="formData.averageOrderValue" :max="99999999" />
              </op-form-item-wrap>
              <op-form-item-wrap label="加盟类型" :lg="12" :permission="permission.franchiseType" prop="franchiseType" :xl="12">
                <el-select v-model="formData.franchiseType" clearable placeholder="请选择加盟类型" style="width: 100%">
                  <el-option v-for="item in franchiseTypeOptions" :label="item.label" :value="item.value" />
                </el-select>
              </op-form-item-wrap>
            </el-row>
          </el-collapse-item>
          <el-collapse-item id="planPromise" :name="'planPromise'" :title="`加盟经营计划与承诺`">
            <el-row :gutter="20">
              <op-form-item-wrap
                label="是否公司名义申请"
                :lg="12"
                :permission="permission.companyApplication"
                prop="companyApplication"
                :xl="12"
              >
                <el-radio-group v-model="formData.companyApplication">
                  <el-radio :label="true">是</el-radio>
                  <el-radio :label="false">否</el-radio>
                </el-radio-group>
              </op-form-item-wrap>
              <op-form-item-wrap
                label="申请公司名称"
                :lg="12"
                :permission="permission.applicationCompanyName"
                prop="applicationCompanyName"
                :xl="12"
              >
                <el-input v-model="formData.applicationCompanyName" clearable maxlength="100" placeholder="请输入内容" />
              </op-form-item-wrap>
              <op-form-item-wrap
                label="公司成立时间"
                :lg="12"
                :permission="permission.applicationCompanyEstablishmentDate"
                prop="applicationCompanyEstablishmentDate"
                :xl="12"
              >
                <el-date-picker
                  v-model="formData.applicationCompanyEstablishmentDate"
                  format="YYYY-MM-DD"
                  placeholder="选择日期"
                  type="date"
                  value-format="YYYY-MM-DD HH:m:s"
                />
              </op-form-item-wrap>
              <op-form-item-wrap
                label="申请公司地址"
                :lg="12"
                :permission="permission.applicationCompanyAddress"
                prop="applicationCompanyAddress"
                :xl="12"
              >
                <el-input v-model="formData.applicationCompanyAddress" clearable maxlength="100" placeholder="请输入内容" />
              </op-form-item-wrap>
              <op-form-item-wrap label="加盟经营模式" :lg="12" :permission="permission.franchiseMode" prop="franchiseMode" :xl="12">
                <el-select v-model="formData.franchiseMode" clearable filterable placeholder="请选择" style="width: 100%">
                  <el-option v-for="item in franchiseModeOptions" :label="item.label" :value="item.value" />
                </el-select>
              </op-form-item-wrap>
              <op-form-item-wrap
                label="合作人数"
                :lg="12"
                :permission="permission.cooperationPeopleCount"
                prop="cooperationPeopleCount"
                :xl="12"
              >
                <el-input-number v-model="formData.cooperationPeopleCount" :max="10" :min="1" :precision="0" />
              </op-form-item-wrap>
              <op-form-item-wrap
                label="本人持股比例(%)"
                :lg="12"
                :permission="permission.personalShareRatio"
                prop="personalShareRatio"
                :xl="12"
              >
                <el-input-number
                  v-model="formData.stockRightRatio"
                  :disabled="formData.legalPersonRela === '本人'"
                  :max="100"
                  :min="0"
                  :precision="2"
                />
              </op-form-item-wrap>
              <op-form-item-wrap label="计划投入资金(万元)" :lg="12" prop="plannedInvestment" :xl="12">
                <el-input-number v-model="formData.plannedInvestment" :max="9999999.9" :min="1" :precision="1" />
              </op-form-item-wrap>
              <op-form-item-wrap label="年度销售计划(万元)" :lg="12" prop="annualSalesPlan" :xl="12">
                <el-input-number v-model="formData.annualSalesPlan" :max="9999999.9" :min="1" :precision="1" />
              </op-form-item-wrap>
              <op-form-item-wrap label="自愿放弃竞品合作终止日期" :lg="12" prop="voluntaryCompetitorTerminationDate" :xl="12">
                <el-date-picker
                  v-model="formData.voluntaryCompetitorTerminationDate"
                  format="YYYY-MM-DD"
                  placeholder="选择日期"
                  type="date"
                  value-format="YYYY-MM-DD HH:m:s"
                />
              </op-form-item-wrap>
              <op-form-item-wrap label="合作成功日期" :lg="12" prop="cooperationSuccessDate" :xl="12">
                <el-date-picker
                  v-model="formData.cooperationSuccessDate"
                  format="YYYY-MM-DD"
                  placeholder="选择日期"
                  type="date"
                  value-format="YYYY-MM-DD HH:m:s"
                />
              </op-form-item-wrap>
              <el-col :lg="24" :xl="24">
                <plan-promise-table v-model="formData.potentialStoreLayoutList" :permission-map="permissionMap" />
              </el-col>
              <el-col :lg="24" :xl="24">
                <throw-promise-table
                  v-model="formData.potentialAdvertisingList"
                  :get-disabled="!editable"
                  :permission-map="permissionMap"
                />
              </el-col>
            </el-row>
          </el-collapse-item>
          <el-collapse-item id="dataAttachment" :name="'dataAttachment'" :title="`加盟相关资料附件`">
            <el-row :gutter="20">
              <op-form-item-wrap label="身份证正面" :lg="12" :permission="permission.idCardFront" prop="idCardFront" :xl="12">
                <div class="tips">只能上传JPG、PNG、jpg格式文件文件,限制1个</div>
                <op-file-upload
                  v-model:uploadListStr="formData.idCardFront"
                  accept="jpg,png"
                  app-code="ASSP"
                  business-type="apply"
                  :is-upload="editable"
                  :max-length="1"
                  multi-part
                  multiple
                  size="small"
                  sub-app-code="ASSPPC001"
                  sys-plat-form="ASSP"
                />
              </op-form-item-wrap>
              <op-form-item-wrap label="身份证反面" :lg="12" :permission="permission.idCardBack" prop="idCardBack" :xl="12">
                <div class="tips">只能上传JPG、PNG、jpg格式文件文件,限制1个</div>
                <op-file-upload
                  v-model:uploadListStr="formData.idCardBack"
                  accept="jpg,png"
                  app-code="ASSP"
                  business-type="apply"
                  :is-upload="editable"
                  :max-length="1"
                  multi-part
                  multiple
                  size="small"
                  sub-app-code="ASSPPC001"
                  sys-plat-form="ASSP"
                />
              </op-form-item-wrap>
              <op-form-item-wrap
                label="相关学历附件"
                :lg="12"
                :permission="permission.educationCertificate"
                prop="educationCertificate"
                :xl="12"
              >
                <div class="tips">只能上传JPG、PNG、jpg、PDF、WORD、zip、txt、rar、xls、doc、docx格式文件文件,限制10个</div>
                <op-file-upload
                  v-model:uploadListStr="formData.educationCertificate"
                  accept="jpg,png,pdf,doc,docx,zip,txt,rar,xls,doc,docx"
                  app-code="ASSP"
                  business-type="apply"
                  :is-upload="editable"
                  :max-length="10"
                  multi-part
                  multiple
                  size="small"
                  sub-app-code="ASSPPC001"
                  sys-plat-form="ASSP"
                />
              </op-form-item-wrap>
              <op-form-item-wrap
                label="个人资产证明附件"
                :lg="12"
                :permission="permission.personalAssetProof"
                prop="personalAssetProof"
                :xl="12"
              >
                <div class="tips">只能上传JPG、PNG、jpg、PDF、WORD、zip、txt、rar、xls、doc、docx格式文件文件,限制10个</div>
                <op-file-upload
                  v-model:uploadListStr="formData.personalAssetProof"
                  accept="jpg,png,pdf,doc,docx,zip,txt,rar,xls,doc,docx"
                  app-code="ASSP"
                  business-type="apply"
                  :is-upload="editable"
                  :max-length="10"
                  multi-part
                  multiple
                  size="small"
                  sub-app-code="ASSPPC001"
                  sys-plat-form="ASSP"
                />
              </op-form-item-wrap>
              <op-form-item-wrap label="信用报告附件" :lg="12" :permission="permission.creditReport" prop="creditReport" :xl="12">
                <div class="tips">只能上传JPG、PNG、jpg、PDF、WORD、zip、txt、rar、xls、doc、docx格式文件文件,限制10个</div>
                <op-file-upload
                  v-model:uploadListStr="formData.creditReport"
                  accept="jpg,png,pdf,doc,docx,zip,txt,rar,xls,doc,docx"
                  app-code="ASSP"
                  business-type="apply"
                  :is-upload="editable"
                  :max-length="10"
                  multi-part
                  multiple
                  size="small"
                  sub-app-code="ASSPPC001"
                  sys-plat-form="ASSP"
                />
              </op-form-item-wrap>
              <op-form-item-wrap label="税务记录附件" :lg="12" :permission="permission.taxRecords" prop="taxRecords" :xl="12">
                <div class="tips">只能上传JPG、PNG、jpg、PDF、WORD、zip、txt、rar、xls、doc、docx格式文件文件,限制10个</div>
                <op-file-upload
                  v-model:uploadListStr="formData.taxRecords"
                  accept="jpg,png,pdf,doc,docx,zip,txt,rar,xls,doc,docx"
                  app-code="ASSP"
                  business-type="apply"
                  :is-upload="editable"
                  :max-length="10"
                  multi-part
                  multiple
                  size="small"
                  sub-app-code="ASSPPC001"
                  sys-plat-form="ASSP"
                />
              </op-form-item-wrap>
              <op-form-item-wrap
                label="店铺租赁合同/产权证明（如有）"
                :lg="12"
                :permission="permission.leaseContractOrPropertyProof"
                prop="leaseContractOrPropertyProof"
                :xl="12"
              >
                <div class="tips">只能上传JPG、PNG、jpg、PDF、WORD、zip、txt、rar、xls、doc、docx格式文件文件,限制10个</div>
                <op-file-upload
                  v-model:uploadListStr="formData.leaseContractOrPropertyProof"
                  accept="jpg,png,pdf,doc,docx,zip,txt,rar,xls,doc,docx"
                  app-code="ASSP"
                  business-type="apply"
                  :is-upload="editable"
                  :max-length="10"
                  multi-part
                  multiple
                  size="small"
                  sub-app-code="ASSPPC001"
                  sys-plat-form="ASSP"
                />
              </op-form-item-wrap>
              <op-form-item-wrap
                label="营业执照附件（如有）"
                :lg="12"
                :permission="permission.businessLicense"
                prop="businessLicense"
                :xl="12"
              >
                <div class="tips">只能上传JPG、PNG、jpg、PDF、WORD、zip、txt、rar、xls、doc、docx格式文件文件,限制10个</div>
                <op-file-upload
                  v-model:uploadListStr="formData.businessLicense"
                  accept="jpg,png,pdf,doc,docx,zip,txt,rar,xls,doc,docx"
                  app-code="ASSP"
                  business-type="apply"
                  :is-upload="editable"
                  :max-length="10"
                  multi-part
                  multiple
                  size="small"
                  sub-app-code="ASSPPC001"
                  sys-plat-form="ASSP"
                />
              </op-form-item-wrap>
              <op-form-item-wrap
                label="加盟类签订协议"
                :lg="12"
                :permission="permission.franchiseeFairnessCommitment"
                prop="franchiseeFairnessCommitment"
                :xl="12"
              >
                <el-button
                  :disabled="!editable || type === 'add'"
                  size="small"
                  style="margin-bottom: 8px"
                  type="primary"
                  @click="selectFile('franchiseeFairnessCommitment')"
                >
                  选择
                </el-button>
                <op-table :data="formData.franchiseeFairnessCommitment" :max-height="300" style="width: 90%">
                  <op-column
                    v-for="column in eleTableHeader"
                    :key="column.prop"
                    :fixed="column.fixed"
                    :label="column.label"
                    :nested="column.nested"
                    :prop="column.prop"
                    :show-tooltip="column.showTooltip"
                    :template="column.template"
                    :tooltip-template="column.tooltipTemplate"
                    :type="column.type"
                    :width="column.width"
                  />
                </op-table>
              </op-form-item-wrap>
              <op-form-item-wrap
                label="其他支持材料（内部提供）"
                :lg="12"
                :permission="permission.otherSupportMaterialsInternal"
                prop="otherSupportMaterialsInternal"
                :xl="12"
              >
                <div class="tips">只能上传JPG、PNG、jpg、PDF、WORD、zip、txt、rar、xls、doc、docx格式文件文件,限制10个</div>
                <op-file-upload
                  v-model:uploadListStr="formData.otherSupportMaterialsInternal"
                  accept="jpg,png,pdf,doc,docx,zip,txt,rar,xls,doc,docx"
                  app-code="ASSP"
                  business-type="apply"
                  :is-upload="editable"
                  :max-length="10"
                  multi-part
                  multiple
                  size="small"
                  sub-app-code="ASSPPC001"
                  sys-plat-form="ASSP"
                />
              </op-form-item-wrap>
              <op-form-item-wrap label="转让类签订协议" :lg="12" :permission="permission.exitAgreementUrl" prop="exitAgreementUrl" :xl="12">
                <el-button
                  :disabled="!editable || type === 'add'"
                  size="small"
                  style="margin-bottom: 8px"
                  type="primary"
                  @click="selectFile('exitAgreementUrl')"
                >
                  选择
                </el-button>
                <op-table :data="formData.exitAgreementUrl" :max-height="300" style="width: 90%">
                  <op-column
                    v-for="column in eleTableHeader"
                    :key="column.prop"
                    :fixed="column.fixed"
                    :label="column.label"
                    :nested="column.nested"
                    :prop="column.prop"
                    :show-tooltip="column.showTooltip"
                    :template="column.template"
                    :tooltip-template="column.tooltipTemplate"
                    :type="column.type"
                    :width="column.width"
                  />
                  <op-column fixed="right" label="操作" width="160">
                    <template #default="scope">
                      <el-button size="small" type="text" @click="handlePreview(scope.row)">预览</el-button>
                      <el-button
                        :disabled="!editable || type === 'add'"
                        size="small"
                        type="text"
                        @click="handleDelete(scope.row, scope.$index, 'exitAgreementUrl')"
                      >
                        删除
                      </el-button>
                    </template>
                  </op-column>
                </op-table>
              </op-form-item-wrap>
              <op-form-item-wrap
                label="其他支持材料（客户提供）"
                :lg="12"
                :permission="permission.otherSupportMaterialsCustomer"
                prop="otherSupportMaterialsCustomer"
                :xl="12"
              >
                <div class="tips">只能上传JPG、PNG、jpg、PDF、WORD、zip、txt、rar、xls、doc、docx格式文件文件,限制10个</div>
                <op-file-upload
                  v-model:uploadListStr="formData.otherSupportMaterialsCustomer"
                  accept="jpg,png,pdf,doc,docx,zip,txt,rar,xls,doc,docx"
                  app-code="ASSP"
                  business-type="apply"
                  :is-upload="editable"
                  :max-length="10"
                  multi-part
                  multiple
                  size="small"
                  sub-app-code="ASSPPC001"
                  sys-plat-form="ASSP"
                />
              </op-form-item-wrap>
            </el-row>
          </el-collapse-item>

          <el-collapse-item id="followRecord" :name="'followRecord'" :title="`跟进记录`">
            <el-row :gutter="20">
              <op-form-item-wrap label="跟进状态" :lg="12" :permission="permission.status" prop="status" :xl="12">
                <el-radio-group v-model="formData.status">
                  <el-radio v-for="item in statusOptions" :label="item.value">{{ item.label }}</el-radio>
                </el-radio-group>
              </op-form-item-wrap>
              <el-col :span="22" style="margin-top: 10px">
                <op-table :data="formData.followRecordInfoList" :max-height="200" style="margin-left: 150px; width: 90%">
                  <op-column
                    v-for="column in recordHeader"
                    :key="column.prop"
                    :fixed="column.fixed"
                    :label="column.label"
                    :nested="column.nested"
                    :prop="column.prop"
                    :show-tooltip="column.showTooltip"
                    :template="column.template"
                    :tooltip-template="column.tooltipTemplate"
                    :type="column.type"
                    :width="column.width"
                  />
                </op-table>
                <el-button
                  :disabled="!editable"
                  :icon="Plus"
                  size="small"
                  style="margin-left: 150px; margin-top: 15px"
                  type="primary"
                  @click="handleRecordAdd('add')"
                >
                  新增
                </el-button>
              </el-col>
            </el-row>
          </el-collapse-item>

          <el-collapse-item id="recommendMsg" :name="'recommendMsg'" :title="`推荐人信息`">
            <el-row :gutter="20">
              <op-form-item-wrap
                label="是否为推荐加盟"
                :lg="12"
                :permission="permission.recommendedFranchise"
                prop="recommendedFranchise"
                :xl="12"
              >
                <el-radio-group v-model="formData.recommendedFranchise">
                  <el-radio label="是">是</el-radio>
                  <el-radio label="否">否</el-radio>
                </el-radio-group>
              </op-form-item-wrap>
              <op-form-item-wrap label="推荐类型" :lg="12" :permission="permission.recommendationType" prop="recommendationType" :xl="12">
                <el-select v-model="formData.recommendationType" clearable filterable placeholder="请选择" style="width: 100%">
                  <el-option v-for="item in recommendationTypes" :label="item.label" :value="item.value" />
                </el-select>
              </op-form-item-wrap>
              <op-form-item-wrap label="推荐人姓名" :lg="12" :permission="permission.recommenderName" prop="recommenderName" :xl="12">
                <op-user-selector
                  v-model="formData.recommenderName"
                  checked-status-key="account"
                  :config="{
                    account: 'formData.recommenderNo',
                    mobile: 'formData.recommenderPhone',
                  }"
                  :disabled="!editable"
                  single
                  style="cursor: pointer"
                />
              </op-form-item-wrap>
              <op-form-item-wrap label="推荐人工号" :lg="12" :permission="permission.recommenderNo" prop="recommenderNo" :xl="12">
                <span style="display: block; white-space: pre-wrap; word-break: break-word">{{ formData.recommenderNo }}</span>
              </op-form-item-wrap>
              <op-form-item-wrap label="推荐人电话" :lg="12" :permission="permission.recommenderPhone" prop="recommenderPhone" :xl="12">
                <span style="display: block; white-space: pre-wrap; word-break: break-word">{{ formData.recommenderPhone }}</span>
              </op-form-item-wrap>
              <op-form-item-wrap
                label="是否核算招商提成"
                :lg="12"
                :permission="permission.calculateCommission"
                prop="calculateCommission"
                :xl="12"
              >
                <el-radio-group v-model="formData.calculateCommission">
                  <el-radio label="是">是</el-radio>
                  <el-radio label="否">否</el-radio>
                </el-radio-group>
              </op-form-item-wrap>
              <op-form-item-wrap label="首套下样时间" :lg="12" :permission="permission.gloveSampleTime" prop="gloveSampleTime" :xl="12">
                <el-date-picker
                  v-model="formData.gloveSampleTime"
                  format="YYYY-MM-DD HH:m:s"
                  placeholder="选择日期时间"
                  type="datetime"
                  value-format="timestamp"
                />
              </op-form-item-wrap>
            </el-row>
          </el-collapse-item>

          <el-collapse-item
            v-if="route.params.type != 'add' && formData.assignCO"
            id="investmentPersonInfo"
            :name="'investmentPersonInfo'"
            :title="`招商专员信息`"
          >
            <el-row :gutter="20">
              <op-form-item-wrap label="招商专员姓名" :lg="12" prop="" :xl="12">
                <div>{{ formData.assignCO.staffName }}</div>
              </op-form-item-wrap>
              <op-form-item-wrap label="招商专员工号" :lg="12" prop="" :xl="12">
                <div>{{ formData.assignCO.staffNo }}</div>
              </op-form-item-wrap>
              <op-form-item-wrap label="招商专员手机号码" :lg="12" prop="" :xl="12">
                <div>{{ formData.assignCO.staffMobile }}</div>
              </op-form-item-wrap>
              <op-form-item-wrap label="职位状态" :lg="12" prop="" :xl="12">
                <div>{{ optionsToLabel(formData.assignCO.staffStatus, positionStatus) }}</div>
              </op-form-item-wrap>
              <op-form-item-wrap label="所属部门" :lg="12" prop="" :xl="12">
                <div>{{ formData.assignCO.staffDepartment }}</div>
              </op-form-item-wrap>
            </el-row>
          </el-collapse-item>
        </el-collapse>
      </el-form>
      <div v-if="activeTabName == 'collect'">
        <data-collection ref="dataCollection" />
      </div>
      <div v-if="activeTabName == 'process'">
        <relate-process ref="relateProcess" :current-progress="formData.currentProgress" />
      </div>
      <div v-if="activeTabName == 'signature'">
        <signature-file ref="signatureFile" :current-progress="formData.currentProgress" />
      </div>
      <div v-if="route.params.type != 'add' && activeTabName == 'record'">
        <history-record />
      </div>
      <div
        v-if="activeTabName == 'Investment'"
        ref="fixBtn"
        class="fixBtn"
        :class="{ dragging: isDragging }"
        :style="{
          right: elementPosition.right + 'px',
          bottom: elementPosition.bottom + 'px',
        }"
        @mousedown="handleMouseDown"
      >
        <div class="scrollBox" @click="handleScrollBoxClick($event, 'basic')">
          <img alt="" src="/@/assets/customer/1.png" />
          <div>基本资料</div>
        </div>
        <div class="scrollBox" @click="handleScrollBoxClick($event, 'costMsg')">
          <img alt="" src="/@/assets/customer/fyxx.png" />
          <div>费用信息</div>
        </div>
        <div class="scrollBox" @click="handleScrollBoxClick($event, 'areaMsg')">
          <img alt="" src="/@/assets/customer/2.png" />
          <div>招商区域</div>
        </div>
        <div class="scrollBox" @click="handleScrollBoxClick($event, 'workMsg')">
          <img alt="" src="/@/assets/customer/3.png" />
          <div>工作信息</div>
        </div>
        <div class="scrollBox" @click="handleScrollBoxClick($event, 'areaAnalyse')">
          <img alt="" src="/@/assets/customer/4.png" />
          <div>加盟分析</div>
        </div>
        <div class="scrollBox" @click="handleScrollBoxClick($event, 'planPromise')">
          <img alt="" src="/@/assets/customer/5.png" />
          <div>加盟计划</div>
        </div>
        <div class="scrollBox" @click="handleScrollBoxClick($event, 'dataAttachment')">
          <img alt="" src="/@/assets/customer/6.png" />
          <div>加盟资料</div>
        </div>
        <div class="scrollBox" @click="handleScrollBoxClick($event, 'followRecord')">
          <img alt="" src="/@/assets/customer/gjjl.png" />
          <div>跟进记录</div>
        </div>
        <div class="scrollBox" @click="handleScrollBoxClick($event, 'recommendMsg')">
          <img alt="" src="/@/assets/customer/tjrxx.png" />
          <div>推荐人信息</div>
        </div>
        <div class="scrollBox" @click="handleScrollBoxClick($event, 'investmentPersonInfo')">
          <img alt="" src="/@/assets/customer/7.png" />
          <div>招商专员</div>
        </div>
      </div>
    </el-scrollbar>
  </el-card>
</template>
<style lang="scss" scoped>
.content {
  padding: 15px;
  padding-top: 60px;
}
.tips {
  color: #8e8c8c;
  font-size: 12px;
  padding-top: 1px;
  width: 100%;
}
.keyTips {
  color: red;
  font-size: 12px;
}
.bar {
  padding: 0 15px;
  position: absolute;
  width: calc(100% - 260px);
  right: 20px;
  height: 52px;
  background-color: white;
  z-index: 999;
  margin-top: -7px;
  &_status {
    padding: 15px 0px 15px 0px;
    font-size: 14px;
  }
  &_nav {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
}
.btn {
  z-index: 999;
}
.title {
  font-size: 15px;
  font-weight: bold;
}
.table-title {
  font-size: 14px;
  font-weight: bold;
  margin-bottom: 10px;
  margin-left: 42px;
}
.fixBtn {
  position: fixed;
  box-shadow: 0px 0px 10px rgb(0 0 0 / 35%);
  border-radius: 99px;
  background-color: #fff;
  padding: 0.5rem 0.4rem 0.25rem 0.4rem;
  text-align: center;
  z-index: 100;
  cursor: move;
  user-select: none;
  transition: all 0.2s ease;

  &:hover {
    box-shadow: 0px 0px 15px rgb(0 0 0 / 45%);
    transform: scale(1.02);
  }

  &.dragging {
    cursor: grabbing;
    transform: scale(1.05);
    box-shadow: 0px 0px 20px rgb(0 0 0 / 55%);
    transition: none;
  }
  .scrollBox {
    border-bottom: 1px solid #eee;
    padding: 0.375rem 0;
    font-size: 0.7rem;
    cursor: pointer;
    pointer-events: auto;
    position: relative;
    z-index: 101;
    img {
      width: 1.25rem;
      pointer-events: none;
    }
    div {
      pointer-events: none;
    }
  }

  &.dragging .scrollBox {
    pointer-events: none;
  }
  .toTopBtn {
    font-size: 30px;
  }
}
</style>
